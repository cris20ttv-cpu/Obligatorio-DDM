using Ecommerce.Api.Dtos;
using Ecommerce.Api.Entities;
using Ecommerce.Api.Repositories;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Services;

public interface IStockService
{
    Task<List<MovimientoDto>> ListarAsync(int productoId);
    Task RegistrarAsync(int productoId, NuevoMovimientoDto dto);
}

public class StockService : IStockService
{
    private readonly IProductoRepository _productos;
    private readonly IMovimientoStockRepository _movimientos;

    public StockService(IProductoRepository productos, IMovimientoStockRepository movimientos)
    {
        _productos = productos;
        _movimientos = movimientos;
    }

    public async Task<List<MovimientoDto>> ListarAsync(int productoId)
    {
        if (await _productos.ObtenerAsync(productoId) == null)
            throw new NoEncontradoException("El producto no existe.");

        return (await _movimientos.ListarDeProductoAsync(productoId)).Select(m => new MovimientoDto
        {
            Id = m.Id,
            Tipo = m.Tipo,
            Cantidad = m.Cantidad,
            StockResultante = m.StockResultante,
            Fecha = m.Fecha,
            Motivo = m.Motivo,
            PedidoId = m.PedidoId
        }).ToList();
    }

    // El administrador solo registra ingresos y ajustes; ventas y devoluciones
    // las genera el sistema al comprar y al cancelar.
    public async Task RegistrarAsync(int productoId, NuevoMovimientoDto dto)
    {
        var producto = await _productos.ObtenerAsync(productoId)
            ?? throw new NoEncontradoException("El producto no existe.");

        if (dto.Tipo == TipoMovimiento.Ingreso && dto.Cantidad <= 0)
            throw new ReglaNegocioException("Un ingreso debe tener una cantidad mayor a 0.");
        if (dto.Tipo == TipoMovimiento.Ajuste)
        {
            if (dto.Cantidad == 0)
                throw new ReglaNegocioException("Un ajuste no puede ser de 0 unidades.");
            if (string.IsNullOrWhiteSpace(dto.Motivo))
                throw new ReglaNegocioException("Indicá el motivo del ajuste.");
        }
        if (dto.Tipo != TipoMovimiento.Ingreso && dto.Tipo != TipoMovimiento.Ajuste)
            throw new ReglaNegocioException("Solo se pueden registrar ingresos o ajustes.");
        if (producto.Stock + dto.Cantidad < 0)
            throw new ReglaNegocioException($"El stock no puede quedar negativo (stock actual: {producto.Stock}).");

        producto.Stock += dto.Cantidad;
        await _movimientos.AgregarAsync(new MovimientoStock
        {
            ProductoId = producto.Id,
            Tipo = dto.Tipo,
            Cantidad = dto.Cantidad,
            StockResultante = producto.Stock,
            Fecha = DateTime.Now,
            Motivo = dto.Motivo?.Trim()
        });

        try
        {
            await _productos.GuardarAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            throw new ReglaNegocioException("El stock cambió mientras lo editabas (hubo una venta). Intentá de nuevo.");
        }
    }
}
