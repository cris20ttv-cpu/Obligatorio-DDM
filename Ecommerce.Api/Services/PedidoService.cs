using Ecommerce.Api.Dtos;
using Ecommerce.Api.Entities;
using Ecommerce.Api.Repositories;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Services;

public interface IPedidoService
{
    Task<PaginaDto<PedidoResumenDto>> ListarAsync(string? usuarioId, FiltroPedidosDto filtro);
    Task<PedidoDto> ObtenerAsync(int id, string usuarioId, bool esAdmin);
    Task CancelarAsync(int id, string usuarioId, bool esAdmin);
    Task CambiarEstadoAsync(int id, CambiarEstadoDto dto);
    Task EditarEnvioAsync(int id, EnvioEditarDto dto);
}

public class PedidoService : IPedidoService
{
    private readonly IPedidoRepository _pedidos;
    private readonly IProductoRepository _productos;
    private readonly IMovimientoStockRepository _movimientos;

    public PedidoService(IPedidoRepository pedidos, IProductoRepository productos, IMovimientoStockRepository movimientos)
    {
        _pedidos = pedidos;
        _productos = productos;
        _movimientos = movimientos;
    }

    // usuarioId null = todos los pedidos (administrador)
    public async Task<PaginaDto<PedidoResumenDto>> ListarAsync(string? usuarioId, FiltroPedidosDto filtro)
    {
        var (items, total) = await _pedidos.ListarAsync(usuarioId, filtro.Estado, filtro.Pagina, filtro.TamanioPagina);
        return new PaginaDto<PedidoResumenDto>
        {
            Items = items.Select(p => Mapeos.AResumen(p)).ToList(),
            Total = total,
            Pagina = filtro.Pagina,
            TamanioPagina = filtro.TamanioPagina
        };
    }

    public async Task<PedidoDto> ObtenerAsync(int id, string usuarioId, bool esAdmin) =>
        Mapeos.ADto(await BuscarAsync(id, usuarioId, esAdmin));

    public async Task CancelarAsync(int id, string usuarioId, bool esAdmin)
    {
        var pedido = await BuscarAsync(id, usuarioId, esAdmin);
        if (pedido.Estado != EstadoPedido.Pendiente && pedido.Estado != EstadoPedido.Pagado)
            throw new ReglaNegocioException("Solo se puede cancelar un pedido pendiente o pagado.");

        await using var transaccion = await _pedidos.IniciarTransaccionAsync();

        pedido.Estado = EstadoPedido.Cancelado;

        // Se restituye el stock y queda registrado como devolución
        var productos = await _productos.ObtenerVariosAsync(pedido.Items.Select(i => i.ProductoId));
        foreach (var item in pedido.Items)
        {
            var producto = productos.First(p => p.Id == item.ProductoId);
            producto.Stock += item.Cantidad;
            await _movimientos.AgregarAsync(new MovimientoStock
            {
                ProductoId = producto.Id,
                Tipo = TipoMovimiento.Devolucion,
                Cantidad = item.Cantidad,
                StockResultante = producto.Stock,
                Fecha = DateTime.Now,
                PedidoId = pedido.Id,
                Motivo = "Cancelación del pedido"
            });
        }

        // El cupón se libera para poder usarse de nuevo (el registro queda como historial)
        if (pedido.UsoCupon != null && !pedido.UsoCupon.Liberado)
        {
            pedido.UsoCupon.Liberado = true;
            pedido.UsoCupon.Cupon!.UsosActuales--;
        }

        try
        {
            await _pedidos.GuardarAsync();
            await transaccion.CommitAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            throw new ReglaNegocioException("El stock cambió mientras se cancelaba. Intentá de nuevo.");
        }
    }

    // Solo el administrador. Los estados avanzan en orden y no se retrocede.
    public async Task CambiarEstadoAsync(int id, CambiarEstadoDto dto)
    {
        if (dto.NuevoEstado == EstadoPedido.Cancelado)
        {
            await CancelarAsync(id, "", esAdmin: true);
            return;
        }

        var pedido = await BuscarAsync(id, "", esAdmin: true);
        var siguiente = pedido.Estado switch
        {
            EstadoPedido.Pendiente => EstadoPedido.Pagado,
            EstadoPedido.Pagado => EstadoPedido.Enviado,
            EstadoPedido.Enviado => EstadoPedido.Entregado,
            _ => (EstadoPedido?)null   // Entregado y Cancelado no cambian más
        };

        if (siguiente != dto.NuevoEstado)
            throw new ReglaNegocioException($"Un pedido {pedido.Estado} no puede pasar a {dto.NuevoEstado}.");

        if (dto.NuevoEstado == EstadoPedido.Enviado && pedido.Envio!.Metodo != MetodoEnvio.RetiroEnLocal)
        {
            if (string.IsNullOrWhiteSpace(dto.NumeroSeguimiento))
                throw new ReglaNegocioException("Para marcarlo como enviado ingresá el número de seguimiento.");
            pedido.Envio.NumeroSeguimiento = dto.NumeroSeguimiento.Trim();
        }

        pedido.Estado = dto.NuevoEstado;
        await _pedidos.GuardarAsync();
    }

    // El administrador registra el número de seguimiento y la fecha estimada
    public async Task EditarEnvioAsync(int id, EnvioEditarDto dto)
    {
        var pedido = await BuscarAsync(id, "", esAdmin: true);
        if (pedido.Estado is EstadoPedido.Entregado or EstadoPedido.Cancelado)
            throw new ReglaNegocioException("No se puede modificar el envío de un pedido entregado o cancelado.");
        if (dto.FechaEstimada.Date < pedido.Fecha.Date)
            throw new ReglaNegocioException("La fecha estimada no puede ser anterior a la fecha del pedido.");

        pedido.Envio!.NumeroSeguimiento = string.IsNullOrWhiteSpace(dto.NumeroSeguimiento) ? null : dto.NumeroSeguimiento.Trim();
        pedido.Envio.FechaEstimada = dto.FechaEstimada.Date;
        await _pedidos.GuardarAsync();
    }

    // Un cliente solo ve sus pedidos; para él un pedido ajeno "no existe".
    private async Task<Pedido> BuscarAsync(int id, string usuarioId, bool esAdmin)
    {
        var pedido = await _pedidos.ObtenerAsync(id);
        if (pedido == null || (!esAdmin && pedido.UsuarioId != usuarioId))
            throw new NoEncontradoException("El pedido no existe.");
        return pedido;
    }
}
