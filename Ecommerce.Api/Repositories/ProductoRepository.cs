using Ecommerce.Api.Data;
using Ecommerce.Api.Dtos;
using Ecommerce.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Repositories;

public interface IProductoRepository
{
    Task<(List<Producto> Items, int Total)> ListarAsync(FiltroProductosDto filtro, bool soloActivos);
    Task<Producto?> ObtenerAsync(int id);
    Task<List<Producto>> ObtenerVariosAsync(IEnumerable<int> ids);
    Task<bool> ExisteSkuAsync(string sku, int? excluirId = null);
    Task<bool> TieneVentasAsync(int id);
    Task AgregarAsync(Producto producto);
    void Eliminar(Producto producto);
    Task GuardarAsync();
}

public class ProductoRepository : IProductoRepository
{
    private readonly AppDbContext _db;
    public ProductoRepository(AppDbContext db) => _db = db;

    public async Task<(List<Producto> Items, int Total)> ListarAsync(FiltroProductosDto filtro, bool soloActivos)
    {
        // La consulta se arma con IQueryable y se ejecuta en SQL recién en ToListAsync/CountAsync.
        IQueryable<Producto> query = _db.Productos.Include(p => p.Categoria);

        if (soloActivos)
            query = query.Where(p => p.Activo);
        if (!string.IsNullOrWhiteSpace(filtro.Texto))
            query = query.Where(p => p.Nombre.Contains(filtro.Texto) || p.Sku.Contains(filtro.Texto));
        if (filtro.CategoriaId.HasValue)
            query = query.Where(p => p.CategoriaId == filtro.CategoriaId);
        if (filtro.PrecioMin.HasValue)
            query = query.Where(p => p.Precio >= filtro.PrecioMin);
        if (filtro.PrecioMax.HasValue)
            query = query.Where(p => p.Precio <= filtro.PrecioMax);

        var total = await query.CountAsync();
        var items = await query
            .OrderBy(p => p.Nombre)
            .Skip((filtro.Pagina - 1) * filtro.TamanioPagina)
            .Take(filtro.TamanioPagina)
            .ToListAsync();

        return (items, total);
    }

    public Task<Producto?> ObtenerAsync(int id) =>
        _db.Productos.Include(p => p.Categoria).FirstOrDefaultAsync(p => p.Id == id);

    public Task<List<Producto>> ObtenerVariosAsync(IEnumerable<int> ids) =>
        _db.Productos.Where(p => ids.Contains(p.Id)).ToListAsync();

    public Task<bool> ExisteSkuAsync(string sku, int? excluirId = null) =>
        _db.Productos.AnyAsync(p => p.Sku == sku && p.Id != excluirId);

    public Task<bool> TieneVentasAsync(int id) =>
        _db.ItemsPedido.AnyAsync(i => i.ProductoId == id);

    public async Task AgregarAsync(Producto producto) => await _db.Productos.AddAsync(producto);
    public void Eliminar(Producto producto) => _db.Productos.Remove(producto);
    public Task GuardarAsync() => _db.SaveChangesAsync();
}
