using Ecommerce.Api.Data;
using Ecommerce.Api.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace Ecommerce.Api.Repositories;

public interface IPedidoRepository
{
    Task<(List<Pedido> Items, int Total)> ListarAsync(string? usuarioId, EstadoPedido? estado, int pagina, int tamanioPagina);
    Task<Pedido?> ObtenerAsync(int id);
    Task AgregarAsync(Pedido pedido);
    Task<IDbContextTransaction> IniciarTransaccionAsync();
    Task GuardarAsync();
}

public class PedidoRepository : IPedidoRepository
{
    private readonly AppDbContext _db;
    public PedidoRepository(AppDbContext db) => _db = db;

    // usuarioId null = todos los pedidos (administrador)
    public async Task<(List<Pedido> Items, int Total)> ListarAsync(string? usuarioId, EstadoPedido? estado, int pagina, int tamanioPagina)
    {
        IQueryable<Pedido> query = _db.Pedidos.Include(p => p.Usuario);

        if (usuarioId != null)
            query = query.Where(p => p.UsuarioId == usuarioId);
        if (estado.HasValue)
            query = query.Where(p => p.Estado == estado);

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(p => p.Fecha)
            .Skip((pagina - 1) * tamanioPagina)
            .Take(tamanioPagina)
            .ToListAsync();

        return (items, total);
    }

    public Task<Pedido?> ObtenerAsync(int id) =>
        _db.Pedidos
            .Include(p => p.Usuario)
            .Include(p => p.Items)
            .Include(p => p.Envio)
            .Include(p => p.UsoCupon).ThenInclude(u => u!.Cupon)
            .FirstOrDefaultAsync(p => p.Id == id);

    public async Task AgregarAsync(Pedido pedido) => await _db.Pedidos.AddAsync(pedido);

    // Todos los repositories comparten el mismo DbContext (scoped), así que
    // una transacción abierta acá abarca los cambios de cualquiera de ellos.
    public Task<IDbContextTransaction> IniciarTransaccionAsync() => _db.Database.BeginTransactionAsync();

    public Task GuardarAsync() => _db.SaveChangesAsync();
}
