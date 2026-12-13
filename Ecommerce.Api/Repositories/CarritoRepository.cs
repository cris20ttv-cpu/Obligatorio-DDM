using Ecommerce.Api.Data;
using Ecommerce.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Repositories;

public interface ICarritoRepository
{
    Task<Carrito?> ObtenerDeUsuarioAsync(string usuarioId);
    Task AgregarAsync(Carrito carrito);
    void EliminarItem(CarritoItem item);
    Task GuardarAsync();
}

public class CarritoRepository : ICarritoRepository
{
    private readonly AppDbContext _db;
    public CarritoRepository(AppDbContext db) => _db = db;

    public Task<Carrito?> ObtenerDeUsuarioAsync(string usuarioId) =>
        _db.Carritos
            .Include(c => c.Items).ThenInclude(i => i.Producto)
            .FirstOrDefaultAsync(c => c.UsuarioId == usuarioId);

    public async Task AgregarAsync(Carrito carrito) => await _db.Carritos.AddAsync(carrito);
    public void EliminarItem(CarritoItem item) => _db.CarritoItems.Remove(item);
    public Task GuardarAsync() => _db.SaveChangesAsync();
}
