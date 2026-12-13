using Ecommerce.Api.Dtos;
using Ecommerce.Api.Entities;
using Ecommerce.Api.Repositories;

namespace Ecommerce.Api.Services;

public interface ICarritoService
{
    Task<CarritoDto> ObtenerAsync(string usuarioId);
    Task AgregarAsync(string usuarioId, AgregarItemDto dto);
    Task CambiarCantidadAsync(string usuarioId, int productoId, int cantidad);
    Task QuitarAsync(string usuarioId, int productoId);
}

public class CarritoService : ICarritoService
{
    private readonly ICarritoRepository _carritos;
    private readonly IProductoRepository _productos;

    public CarritoService(ICarritoRepository carritos, IProductoRepository productos)
    {
        _carritos = carritos;
        _productos = productos;
    }

    public async Task<CarritoDto> ObtenerAsync(string usuarioId)
    {
        var carrito = await _carritos.ObtenerDeUsuarioAsync(usuarioId);
        var items = (carrito?.Items ?? new List<CarritoItem>()).Select(i => new CarritoItemDto
        {
            ProductoId = i.ProductoId,
            Nombre = i.Producto!.Nombre,
            ImagenUrl = i.Producto.ImagenUrl,
            PrecioUnitario = i.Producto.Precio,
            Cantidad = i.Cantidad,
            Subtotal = i.Producto.Precio * i.Cantidad,
            StockDisponible = i.Producto.Stock,
            Activo = i.Producto.Activo
        }).ToList();

        return new CarritoDto { Items = items, Total = items.Sum(i => i.Subtotal) };
    }

    public async Task AgregarAsync(string usuarioId, AgregarItemDto dto)
    {
        var producto = await _productos.ObtenerAsync(dto.ProductoId);
        if (producto == null || !producto.Activo)
            throw new ReglaNegocioException("El producto no existe o no está disponible.");

        var carrito = await _carritos.ObtenerDeUsuarioAsync(usuarioId);
        if (carrito == null)
        {
            carrito = new Carrito { UsuarioId = usuarioId };
            await _carritos.AgregarAsync(carrito);
        }

        // Si ya estaba en el carrito se suma la cantidad
        var item = carrito.Items.FirstOrDefault(i => i.ProductoId == dto.ProductoId);
        var cantidadTotal = (item?.Cantidad ?? 0) + dto.Cantidad;
        ValidarStock(producto, cantidadTotal);

        if (item == null)
            carrito.Items.Add(new CarritoItem { ProductoId = dto.ProductoId, Cantidad = dto.Cantidad });
        else
            item.Cantidad = cantidadTotal;

        await _carritos.GuardarAsync();
    }

    public async Task CambiarCantidadAsync(string usuarioId, int productoId, int cantidad)
    {
        var item = await BuscarItemAsync(usuarioId, productoId);
        ValidarStock(item.Producto!, cantidad);
        item.Cantidad = cantidad;
        await _carritos.GuardarAsync();
    }

    public async Task QuitarAsync(string usuarioId, int productoId)
    {
        var item = await BuscarItemAsync(usuarioId, productoId);
        _carritos.EliminarItem(item);
        await _carritos.GuardarAsync();
    }

    private async Task<CarritoItem> BuscarItemAsync(string usuarioId, int productoId)
    {
        var carrito = await _carritos.ObtenerDeUsuarioAsync(usuarioId);
        return carrito?.Items.FirstOrDefault(i => i.ProductoId == productoId)
            ?? throw new NoEncontradoException("El producto no está en el carrito.");
    }

    private static void ValidarStock(Producto producto, int cantidad)
    {
        if (cantidad > producto.Stock)
            throw new ReglaNegocioException($"Solo hay {producto.Stock} unidades de \"{producto.Nombre}\".");
    }
}
