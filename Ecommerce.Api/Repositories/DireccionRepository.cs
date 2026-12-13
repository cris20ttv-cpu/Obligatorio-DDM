using Ecommerce.Api.Data;
using Ecommerce.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Repositories;

public interface IDireccionRepository
{
    Task<List<Direccion>> ListarDeUsuarioAsync(string usuarioId);
    Task<Direccion?> ObtenerDeUsuarioAsync(int id, string usuarioId);
    Task AgregarAsync(Direccion direccion);
    void Eliminar(Direccion direccion);
    Task GuardarAsync();
}

public class DireccionRepository : IDireccionRepository
{
    private readonly AppDbContext _db;
    public DireccionRepository(AppDbContext db) => _db = db;

    public Task<List<Direccion>> ListarDeUsuarioAsync(string usuarioId) =>
        _db.Direcciones.Where(d => d.UsuarioId == usuarioId).ToListAsync();

    // Filtra también por usuario: nadie puede tocar direcciones ajenas.
    public Task<Direccion?> ObtenerDeUsuarioAsync(int id, string usuarioId) =>
        _db.Direcciones.FirstOrDefaultAsync(d => d.Id == id && d.UsuarioId == usuarioId);

    public async Task AgregarAsync(Direccion direccion) => await _db.Direcciones.AddAsync(direccion);
    public void Eliminar(Direccion direccion) => _db.Direcciones.Remove(direccion);
    public Task GuardarAsync() => _db.SaveChangesAsync();
}
