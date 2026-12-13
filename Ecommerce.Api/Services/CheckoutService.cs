using Ecommerce.Api.Dtos;
using Ecommerce.Api.Entities;
using Ecommerce.Api.Repositories;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Services;

public interface ICheckoutService
{
    Task<ResumenCompraDto> CalcularAsync(string usuarioId, CheckoutDto dto);
    Task<int> ConfirmarAsync(string usuarioId, CheckoutDto dto);
}

public class CheckoutService : ICheckoutService
{
    private readonly ICarritoRepository _carritos;
    private readonly IDireccionRepository _direcciones;
    private readonly ICuponRepository _cupones;
    private readonly IPedidoRepository _pedidos;
    private readonly IMovimientoStockRepository _movimientos;

    public CheckoutService(ICarritoRepository carritos, IDireccionRepository direcciones,
        ICuponRepository cupones, IPedidoRepository pedidos, IMovimientoStockRepository movimientos)
    {
        _carritos = carritos;
        _direcciones = direcciones;
        _cupones = cupones;
        _pedidos = pedidos;
        _movimientos = movimientos;
    }

    // Costo y días de entrega de cada método de envío
    public static decimal CostoEnvio(MetodoEnvio metodo) => metodo switch
    {
        MetodoEnvio.RetiroEnLocal => 0,
        MetodoEnvio.Estandar => 250,
        MetodoEnvio.Express => 450,
        _ => throw new ReglaNegocioException("Método de envío no válido.")
    };

    private static int DiasEntrega(MetodoEnvio metodo) => metodo switch
    {
        MetodoEnvio.RetiroEnLocal => 1,
        MetodoEnvio.Express => 2,
        _ => 5
    };

    // Pasos 1 a 3: valida el carrito y el stock, aplica el cupón y calcula los montos.
    public async Task<ResumenCompraDto> CalcularAsync(string usuarioId, CheckoutDto dto)
    {
        var (_, _, resumen) = await PrepararAsync(usuarioId, dto);
        return resumen;
    }

    // Pasos 4 y 5: todo dentro de una transacción.
    public async Task<int> ConfirmarAsync(string usuarioId, CheckoutDto dto)
    {
        await using var transaccion = await _pedidos.IniciarTransaccionAsync();

        // Se vuelve a validar todo adentro de la transacción (el stock pudo cambiar).
        var (carrito, cupon, resumen) = await PrepararAsync(usuarioId, dto);

        var direccion = await _direcciones.ObtenerDeUsuarioAsync(dto.DireccionId, usuarioId)
            ?? throw new ReglaNegocioException("Elegí una dirección de envío válida.");

        // Pago simulado: con tarjeta queda pagado; con transferencia queda pendiente
        // hasta que el administrador confirme el pago.
        var pedido = new Pedido
        {
            UsuarioId = usuarioId,
            Fecha = DateTime.Now,
            Estado = dto.MetodoPago == MetodoPago.TarjetaSimulada ? EstadoPedido.Pagado : EstadoPedido.Pendiente,
            MetodoPago = dto.MetodoPago,
            Subtotal = resumen.Subtotal,
            Descuento = resumen.Descuento,
            CostoEnvio = resumen.CostoEnvio,
            Total = resumen.Total,
            // Copia de la dirección
            EnvioCalle = direccion.Calle,
            EnvioNumero = direccion.Numero,
            EnvioCiudad = direccion.Ciudad,
            EnvioDepartamento = direccion.Departamento,
            EnvioCodigoPostal = direccion.CodigoPostal,
            Envio = new Envio
            {
                Metodo = dto.MetodoEnvio,
                Costo = resumen.CostoEnvio,
                FechaEstimada = DateTime.Today.AddDays(DiasEntrega(dto.MetodoEnvio))
            }
        };

        foreach (var item in carrito.Items.ToList())   // copia: se van eliminando items
        {
            var producto = item.Producto!;

            // Precio del momento de la compra
            pedido.Items.Add(new ItemPedido
            {
                ProductoId = producto.Id,
                NombreProducto = producto.Nombre,
                PrecioUnitario = producto.Precio,
                Cantidad = item.Cantidad
            });

            // Descuento de stock + movimiento de venta
            producto.Stock -= item.Cantidad;
            await _movimientos.AgregarAsync(new MovimientoStock
            {
                ProductoId = producto.Id,
                Tipo = TipoMovimiento.Venta,
                Cantidad = -item.Cantidad,
                StockResultante = producto.Stock,
                Fecha = DateTime.Now,
                Pedido = pedido
            });

            _carritos.EliminarItem(item);   // vaciar el carrito
        }

        if (cupon != null)
        {
            cupon.UsosActuales++;
            pedido.UsoCupon = new UsoCupon { CuponId = cupon.Id, UsuarioId = usuarioId, Fecha = DateTime.Now };
        }

        await _pedidos.AgregarAsync(pedido);

        try
        {
            // Si otro pedido modificó alguno de estos productos (o el cupón) desde que
            // los leímos, el RowVersion no coincide y SaveChanges lanza la excepción.
            await _pedidos.GuardarAsync();
            await transaccion.CommitAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            // Al salir sin Commit la transacción se revierte: no queda nada a medias.
            throw new ReglaNegocioException(
                "Otro cliente acaba de comprar alguno de estos productos. Revisá tu carrito e intentá de nuevo.");
        }

        return pedido.Id;
    }

    private async Task<(Carrito Carrito, Cupon? Cupon, ResumenCompraDto Resumen)> PrepararAsync(string usuarioId, CheckoutDto dto)
    {
        // 1. Carrito no vacío, productos activos y cantidades válidas
        var carrito = await _carritos.ObtenerDeUsuarioAsync(usuarioId);
        if (carrito == null || carrito.Items.Count == 0)
            throw new ReglaNegocioException("El carrito está vacío.");

        foreach (var item in carrito.Items)
        {
            var producto = item.Producto!;
            if (!producto.Activo)
                throw new ReglaNegocioException($"\"{producto.Nombre}\" ya no está disponible. Quitalo del carrito.");
            if (item.Cantidad <= 0)
                throw new ReglaNegocioException($"La cantidad de \"{producto.Nombre}\" no es válida.");

            // 2. Stock suficiente
            if (item.Cantidad > producto.Stock)
                throw new ReglaNegocioException($"No hay stock suficiente de \"{producto.Nombre}\" (quedan {producto.Stock}).");
        }

        // 3. Montos y cupón
        var subtotal = carrito.Items.Sum(i => i.Producto!.Precio * i.Cantidad);
        var costoEnvio = CostoEnvio(dto.MetodoEnvio);

        Cupon? cupon = null;
        decimal descuento = 0;
        if (!string.IsNullOrWhiteSpace(dto.CodigoCupon))
        {
            cupon = await _cupones.ObtenerPorCodigoAsync(dto.CodigoCupon.Trim().ToUpper())
                ?? throw new ReglaNegocioException("El cupón no existe.");
            descuento = CalcularDescuento(cupon, subtotal);
        }

        var resumen = new ResumenCompraDto
        {
            Subtotal = subtotal,
            Descuento = descuento,
            CostoEnvio = costoEnvio,
            Total = subtotal - descuento + costoEnvio,
            CodigoCupon = cupon?.Codigo
        };
        return (carrito, cupon, resumen);
    }

    private static decimal CalcularDescuento(Cupon cupon, decimal subtotal)
    {
        if (!cupon.Activo)
            throw new ReglaNegocioException("El cupón no está activo.");
        if (cupon.FechaVencimiento.Date < DateTime.Today)
            throw new ReglaNegocioException("El cupón está vencido.");
        if (cupon.UsosActuales >= cupon.UsosMaximos)
            throw new ReglaNegocioException("El cupón ya no tiene usos disponibles.");
        if (subtotal < cupon.MontoMinimo)
            throw new ReglaNegocioException($"El cupón requiere una compra mínima de $ {cupon.MontoMinimo:N2}.");

        var descuento = cupon.Tipo == TipoDescuento.Porcentaje
            ? Math.Round(subtotal * cupon.Valor / 100, 2)
            : cupon.Valor;
        return Math.Min(descuento, subtotal);   // nunca más que el subtotal
    }
}
