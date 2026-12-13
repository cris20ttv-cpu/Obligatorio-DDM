using Ecommerce.Api.Dtos;
using Ecommerce.Api.Entities;

namespace Ecommerce.Api.Services;

// Conversión de entidades a DTOs (los controllers nunca devuelven entidades).
public static class Mapeos
{
    public static ProductoDto ADto(Producto p) => new()
    {
        Id = p.Id,
        Sku = p.Sku,
        Nombre = p.Nombre,
        Descripcion = p.Descripcion,
        Precio = p.Precio,
        Stock = p.Stock,
        Activo = p.Activo,
        ImagenUrl = p.ImagenUrl,
        CategoriaId = p.CategoriaId,
        Categoria = p.Categoria?.Nombre ?? ""
    };

    public static DireccionDto ADto(Direccion d) => new()
    {
        Id = d.Id,
        Calle = d.Calle,
        Numero = d.Numero,
        Ciudad = d.Ciudad,
        Departamento = d.Departamento,
        CodigoPostal = d.CodigoPostal
    };

    public static PedidoResumenDto AResumen(Pedido p) => new()
    {
        Id = p.Id,
        Fecha = p.Fecha,
        Estado = p.Estado,
        Total = p.Total,
        ClienteEmail = p.Usuario?.Email ?? ""
    };

    public static PedidoDto ADto(Pedido p) => new()
    {
        Id = p.Id,
        Fecha = p.Fecha,
        Estado = p.Estado,
        MetodoPago = p.MetodoPago,
        ClienteEmail = p.Usuario?.Email ?? "",
        ClienteNombre = $"{p.Usuario?.Nombre} {p.Usuario?.Apellido}".Trim(),
        Subtotal = p.Subtotal,
        Descuento = p.Descuento,
        CostoEnvio = p.CostoEnvio,
        Total = p.Total,
        CodigoCupon = p.UsoCupon?.Cupon?.Codigo,
        Direccion = $"{p.EnvioCalle} {p.EnvioNumero}, {p.EnvioCiudad}, {p.EnvioDepartamento} ({p.EnvioCodigoPostal})",
        MetodoEnvio = p.Envio?.Metodo ?? MetodoEnvio.Estandar,
        NumeroSeguimiento = p.Envio?.NumeroSeguimiento,
        FechaEstimada = p.Envio?.FechaEstimada ?? p.Fecha,
        Items = p.Items.Select(i => new ItemPedidoDto
        {
            ProductoId = i.ProductoId,
            NombreProducto = i.NombreProducto,
            PrecioUnitario = i.PrecioUnitario,
            Cantidad = i.Cantidad,
            Subtotal = i.PrecioUnitario * i.Cantidad
        }).ToList()
    };
}
