using Ecommerce.Api.Data;
using Ecommerce.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Repositories;

public interface ICuponRepository
{
    Task<List<Cupon>> ListarAsync();
    Task<Cupon?> ObtenerAsync(int id);
    Task<Cupon?> ObtenerPorCodigoAsync(string codigo);
    Task<bool> ExisteCodigoAsync(string codigo, int? excluirId = null);
    Task AgregarAsync(Cupon cupon);
    void Eliminar(Cupon cupon);
    Task GuardarAsync();
}

public class CuponRepository : ICuponRepository
{
    private readonly AppDbContext _db;
    public CuponRepository(AppDbContext db) => _db = db;

    public Task<List<Cupon>> ListarAsync() =>
        _db.Cupones.OrderByDescending(c => c.FechaVencimiento).ToListAsync();

    // Incluye quién usó el cupón y en qué pedido
    public Task<Cupon?> ObtenerAsync(int id) =>
        _db.Cupones
            .Include(c => c.Usos).ThenInclude(u => u.Usuario)
            .FirstOrDefaultAsync(c => c.Id == id);

    public Task<Cupon?> ObtenerPorCodigoAsync(string codigo) =>
        _db.Cupones.FirstOrDefaultAsync(c => c.Codigo == codigo);

    public Task<bool> ExisteCodigoAsync(string codigo, int? excluirId = null) =>
        _db.Cupones.AnyAsync(c => c.Codigo == codigo && c.Id != excluirId);

    public async Task AgregarAsync(Cupon cupon) => await _db.Cupones.AddAsync(cupon);
    public void Eliminar(Cupon cupon) => _db.Cupones.Remove(cupon);
    public Task GuardarAsync() => _db.SaveChangesAsync();
}
