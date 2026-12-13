using Ecommerce.Api.Data;
using Ecommerce.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Repositories;

public interface IMovimientoStockRepository
{
    Task<List<MovimientoStock>> ListarDeProductoAsync(int productoId);
    Task AgregarAsync(MovimientoStock movimiento);
}

public class MovimientoStockRepository : IMovimientoStockRepository
{
    private readonly AppDbContext _db;
    public MovimientoStockRepository(AppDbContext db) => _db = db;

    public Task<List<MovimientoStock>> ListarDeProductoAsync(int productoId) =>
        _db.MovimientosStock
            .Where(m => m.ProductoId == productoId)
            .OrderByDescending(m => m.Fecha)
            .ToListAsync();

    public async Task AgregarAsync(MovimientoStock movimiento) => await _db.MovimientosStock.AddAsync(movimiento);
}
