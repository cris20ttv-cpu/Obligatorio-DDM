using Ecommerce.Api.Data;
using Ecommerce.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Repositories;

public interface ICategoriaRepository
{
    Task<List<Categoria>> ListarAsync();
    Task<Categoria?> ObtenerAsync(int id);
    Task<bool> ExisteNombreAsync(string nombre, int? excluirId = null);
    Task<bool> TieneProductosAsync(int id);
    Task AgregarAsync(Categoria categoria);
    void Eliminar(Categoria categoria);
    Task GuardarAsync();
}

public class CategoriaRepository : ICategoriaRepository
{
    private readonly AppDbContext _db;
    public CategoriaRepository(AppDbContext db) => _db = db;

    public Task<List<Categoria>> ListarAsync() =>
        _db.Categorias.OrderBy(c => c.Nombre).ToListAsync();

    public Task<Categoria?> ObtenerAsync(int id) =>
        _db.Categorias.FirstOrDefaultAsync(c => c.Id == id);

    public Task<bool> ExisteNombreAsync(string nombre, int? excluirId = null) =>
        _db.Categorias.AnyAsync(c => c.Nombre == nombre && c.Id != excluirId);

    public Task<bool> TieneProductosAsync(int id) =>
        _db.Productos.AnyAsync(p => p.CategoriaId == id);

    public async Task AgregarAsync(Categoria categoria) => await _db.Categorias.AddAsync(categoria);
    public void Eliminar(Categoria categoria) => _db.Categorias.Remove(categoria);
    public Task GuardarAsync() => _db.SaveChangesAsync();
}
