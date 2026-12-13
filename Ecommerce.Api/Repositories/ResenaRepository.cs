using Ecommerce.Api.Data;
using Ecommerce.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Repositories;

public interface IResenaRepository
{
    Task<List<Resena>> ListarDeProductoAsync(int productoId);
    Task<bool> ExisteAsync(string usuarioId, int productoId);
    Task<bool> RecibioProductoAsync(string usuarioId, int productoId);
    Task AgregarAsync(Resena resena);
    Task GuardarAsync();
}

public class ResenaRepository : IResenaRepository
{
    private readonly AppDbContext _db;
    public ResenaRepository(AppDbContext db) => _db = db;

    public Task<List<Resena>> ListarDeProductoAsync(int productoId) =>
        _db.Resenas
            .Include(r => r.Usuario)
            .Where(r => r.ProductoId == productoId)
            .OrderByDescending(r => r.Fecha)
            .ToListAsync();

    public Task<bool> ExisteAsync(string usuarioId, int productoId) =>
        _db.Resenas.AnyAsync(r => r.UsuarioId == usuarioId && r.ProductoId == productoId);

    // ¿El usuario tiene un pedido ENTREGADO que incluya este producto?
    public Task<bool> RecibioProductoAsync(string usuarioId, int productoId) =>
        _db.ItemsPedido.AnyAsync(i =>
            i.ProductoId == productoId &&
            i.Pedido!.UsuarioId == usuarioId &&
            i.Pedido.Estado == EstadoPedido.Entregado);

    public async Task AgregarAsync(Resena resena) => await _db.Resenas.AddAsync(resena);
    public Task GuardarAsync() => _db.SaveChangesAsync();
}
