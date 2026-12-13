using Ecommerce.Api.Dtos;
using Ecommerce.Api.Entities;
using Ecommerce.Api.Repositories;

namespace Ecommerce.Api.Services;

public interface ICategoriaService
{
    Task<List<CategoriaDto>> ListarAsync();
    Task<CategoriaDto> CrearAsync(CategoriaGuardarDto dto);
    Task EditarAsync(int id, CategoriaGuardarDto dto);
    Task EliminarAsync(int id);
}

public class CategoriaService : ICategoriaService
{
    private readonly ICategoriaRepository _categorias;
    public CategoriaService(ICategoriaRepository categorias) => _categorias = categorias;

    public async Task<List<CategoriaDto>> ListarAsync() =>
        (await _categorias.ListarAsync()).Select(c => new CategoriaDto { Id = c.Id, Nombre = c.Nombre }).ToList();

    public async Task<CategoriaDto> CrearAsync(CategoriaGuardarDto dto)
    {
        var nombre = dto.Nombre.Trim();
        if (await _categorias.ExisteNombreAsync(nombre))
            throw new ReglaNegocioException("Ya existe una categoría con ese nombre.");

        var categoria = new Categoria { Nombre = nombre };
        await _categorias.AgregarAsync(categoria);
        await _categorias.GuardarAsync();
        return new CategoriaDto { Id = categoria.Id, Nombre = categoria.Nombre };
    }

    public async Task EditarAsync(int id, CategoriaGuardarDto dto)
    {
        var categoria = await _categorias.ObtenerAsync(id)
            ?? throw new NoEncontradoException("La categoría no existe.");
        var nombre = dto.Nombre.Trim();
        if (await _categorias.ExisteNombreAsync(nombre, id))
            throw new ReglaNegocioException("Ya existe una categoría con ese nombre.");

        categoria.Nombre = nombre;
        await _categorias.GuardarAsync();
    }

    public async Task EliminarAsync(int id)
    {
        var categoria = await _categorias.ObtenerAsync(id)
            ?? throw new NoEncontradoException("La categoría no existe.");
        if (await _categorias.TieneProductosAsync(id))
            throw new ReglaNegocioException("No se puede eliminar una categoría que tiene productos.");

        _categorias.Eliminar(categoria);
        await _categorias.GuardarAsync();
    }
}
