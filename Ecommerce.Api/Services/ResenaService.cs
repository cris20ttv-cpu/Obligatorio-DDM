using Ecommerce.Api.Dtos;
using Ecommerce.Api.Entities;
using Ecommerce.Api.Repositories;

namespace Ecommerce.Api.Services;

public interface IResenaService
{
    Task<ResenasProductoDto> ListarAsync(int productoId, string? usuarioId);
    Task CrearAsync(string usuarioId, int productoId, NuevaResenaDto dto);
}

public class ResenaService : IResenaService
{
    private readonly IResenaRepository _resenas;
    private readonly IProductoRepository _productos;

    public ResenaService(IResenaRepository resenas, IProductoRepository productos)
    {
        _resenas = resenas;
        _productos = productos;
    }

    // usuarioId: el cliente logueado (null si es visitante) para saber si puede reseñar
    public async Task<ResenasProductoDto> ListarAsync(int productoId, string? usuarioId)
    {
        var resenas = await _resenas.ListarDeProductoAsync(productoId);
        return new ResenasProductoDto
        {
            Cantidad = resenas.Count,
            Promedio = resenas.Count == 0 ? 0 : Math.Round(resenas.Average(r => r.Calificacion), 1),
            Items = resenas.Select(r => new ResenaDto
            {
                Usuario = $"{r.Usuario?.Nombre} {r.Usuario?.Apellido?.FirstOrDefault()}.",
                Calificacion = r.Calificacion,
                Comentario = r.Comentario,
                Fecha = r.Fecha
            }).ToList(),
            PuedeResenar = usuarioId != null
                && await _resenas.RecibioProductoAsync(usuarioId, productoId)
                && !await _resenas.ExisteAsync(usuarioId, productoId)
        };
    }

    public async Task CrearAsync(string usuarioId, int productoId, NuevaResenaDto dto)
    {
        if (await _productos.ObtenerAsync(productoId) == null)
            throw new NoEncontradoException("El producto no existe.");
        if (!await _resenas.RecibioProductoAsync(usuarioId, productoId))
            throw new ReglaNegocioException("Solo podés reseñar productos de pedidos que ya te entregaron.");
        if (await _resenas.ExisteAsync(usuarioId, productoId))
            throw new ReglaNegocioException("Ya reseñaste este producto.");

        await _resenas.AgregarAsync(new Resena
        {
            UsuarioId = usuarioId,
            ProductoId = productoId,
            Calificacion = dto.Calificacion,
            Comentario = dto.Comentario.Trim(),
            Fecha = DateTime.Now
        });
        await _resenas.GuardarAsync();
    }
}
