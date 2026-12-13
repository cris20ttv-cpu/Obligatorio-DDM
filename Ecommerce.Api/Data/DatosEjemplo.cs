using Ecommerce.Api.Entities;
using Ecommerce.Api.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Data;

// Pedidos de ejemplo en distintos estados y meses, para que el historial, los
// movimientos de stock y el panel de estadísticas tengan datos desde el inicio.
// Respetan las mismas reglas que una compra real (stock, movimientos, cupón, copia de dirección).
public static class DatosEjemplo
{
    public static async Task CargarPedidosAsync(AppDbContext db, UserManager<Usuario> userManager)
    {
        if (await db.Pedidos.AnyAsync()) return;

        var carlos = (await userManager.FindByEmailAsync("cliente@tienda.com"))!;
        var laura = (await userManager.FindByEmailAsync("laura@tienda.com"))!;

        var dirCarlos = new Direccion { UsuarioId = carlos.Id, Calle = "Av. 18 de Julio", Numero = "1234", Ciudad = "Montevideo", Departamento = "Montevideo", CodigoPostal = "11200" };
        var dirLaura = new Direccion { UsuarioId = laura.Id, Calle = "General Flores", Numero = "350", Ciudad = "Colonia del Sacramento", Departamento = "Colonia", CodigoPostal = "70000" };
        db.Direcciones.AddRange(dirCarlos, dirLaura);

        var productos = await db.Productos.ToDictionaryAsync(p => p.Sku);
        var cupon = await db.Cupones.FirstAsync(c => c.Codigo == "BIENVENIDA10");
        var hoy = DateTime.Today;

        // El primero queda entregado (lo usan las pruebas automáticas)
        var p1 = Crear(db, productos, carlos, dirCarlos, hoy.AddDays(-120).AddHours(10), EstadoPedido.Entregado, MetodoEnvio.Estandar, "UY100001",
            ("HOG-002", 2), ("HOG-001", 1));
        var p2 = Crear(db, productos, laura, dirLaura, hoy.AddDays(-90).AddHours(16), EstadoPedido.Entregado, MetodoEnvio.Express, "UY100002",
            ("LIB-001", 1), ("LIB-002", 2));
        var p3 = Crear(db, productos, carlos, dirCarlos, hoy.AddDays(-60).AddHours(11), EstadoPedido.Cancelado, MetodoEnvio.Estandar, null,
            ("ELE-002", 1));
        var p4 = Crear(db, productos, laura, dirLaura, hoy.AddDays(-35).AddHours(19), EstadoPedido.Entregado, MetodoEnvio.Estandar, "UY100004",
            ("ELE-001", 1), ("ELE-003", 1));
        Crear(db, productos, carlos, dirCarlos, hoy.AddDays(-10).AddHours(9), EstadoPedido.Enviado, MetodoEnvio.Express, "UY100005",
            ("DEP-001", 1), ("DEP-003", 1));
        Crear(db, productos, laura, dirLaura, hoy.AddDays(-3).AddHours(15), EstadoPedido.Pagado, MetodoEnvio.RetiroEnLocal, null,
            ("HOG-003", 1));
        Crear(db, productos, carlos, dirCarlos, hoy.AddDays(-1).AddHours(20), EstadoPedido.Pendiente, MetodoEnvio.Estandar, null,
            ("ELE-001", 1));

        // Pedido 4 con cupón (subtotal 2.580 ≥ mínimo de 1.000)
        p4.Descuento = Math.Round(p4.Subtotal * cupon.Valor / 100, 2);
        p4.Total = p4.Subtotal - p4.Descuento + p4.CostoEnvio;
        p4.UsoCupon = new UsoCupon { Cupon = cupon, UsuarioId = laura.Id, Fecha = p4.Fecha };
        cupon.UsosActuales++;

        // Pedido 3 cancelado: el stock vuelve y queda la devolución
        foreach (var item in p3.Items)
        {
            var producto = item.Producto!;
            producto.Stock += item.Cantidad;
            db.MovimientosStock.Add(new MovimientoStock
            {
                Producto = producto, Tipo = TipoMovimiento.Devolucion, Cantidad = item.Cantidad,
                StockResultante = producto.Stock, Fecha = p3.Fecha.AddDays(1), Pedido = p3, Motivo = "Cancelación del pedido"
            });
        }

        // Reseñas de productos entregados
        db.Resenas.AddRange(
            new Resena { UsuarioId = carlos.Id, ProductoId = productos["HOG-002"].Id, Calificacion = 5, Comentario = "Excelente mate, vino bien curado.", Fecha = p1.Fecha.AddDays(7) },
            new Resena { UsuarioId = carlos.Id, ProductoId = productos["HOG-001"].Id, Calificacion = 4, Comentario = "Mantiene el agua caliente todo el día.", Fecha = p1.Fecha.AddDays(7) },
            new Resena { UsuarioId = laura.Id, ProductoId = productos["LIB-002"].Id, Calificacion = 5, Comentario = "Un clásico, lo compré para regalar.", Fecha = p2.Fecha.AddDays(5) },
            new Resena { UsuarioId = laura.Id, ProductoId = productos["ELE-003"].Id, Calificacion = 3, Comentario = "Cumple, pero es un poco chico.", Fecha = p4.Fecha.AddDays(6) });

        await db.SaveChangesAsync();
    }

    // Arma un pedido igual que el checkout: precios del momento, copia de la dirección,
    // envío, descuento de stock y movimiento de venta por cada ítem.
    private static Pedido Crear(AppDbContext db, Dictionary<string, Producto> productos, Usuario usuario, Direccion direccion,
        DateTime fecha, EstadoPedido estado, MetodoEnvio metodoEnvio, string? seguimiento, params (string Sku, int Cantidad)[] items)
    {
        var pedido = new Pedido
        {
            UsuarioId = usuario.Id,
            Fecha = fecha,
            Estado = estado,
            MetodoPago = estado == EstadoPedido.Pendiente ? MetodoPago.Transferencia : MetodoPago.TarjetaSimulada,
            EnvioCalle = direccion.Calle,
            EnvioNumero = direccion.Numero,
            EnvioCiudad = direccion.Ciudad,
            EnvioDepartamento = direccion.Departamento,
            EnvioCodigoPostal = direccion.CodigoPostal,
            CostoEnvio = CheckoutService.CostoEnvio(metodoEnvio),
            Envio = new Envio
            {
                Metodo = metodoEnvio,
                Costo = CheckoutService.CostoEnvio(metodoEnvio),
                NumeroSeguimiento = seguimiento,
                FechaEstimada = fecha.Date.AddDays(metodoEnvio == MetodoEnvio.Express ? 2 : 5)
            }
        };

        foreach (var (sku, cantidad) in items)
        {
            var producto = productos[sku];
            pedido.Items.Add(new ItemPedido
            {
                Producto = producto,
                NombreProducto = producto.Nombre,
                PrecioUnitario = producto.Precio,
                Cantidad = cantidad
            });
            producto.Stock -= cantidad;
            db.MovimientosStock.Add(new MovimientoStock
            {
                Producto = producto, Tipo = TipoMovimiento.Venta, Cantidad = -cantidad,
                StockResultante = producto.Stock, Fecha = fecha, Pedido = pedido
            });
        }

        pedido.Subtotal = pedido.Items.Sum(i => i.PrecioUnitario * i.Cantidad);
        pedido.Total = pedido.Subtotal + pedido.CostoEnvio;
        db.Pedidos.Add(pedido);
        return pedido;
    }
}
