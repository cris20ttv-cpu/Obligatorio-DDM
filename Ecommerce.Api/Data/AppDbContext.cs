using Ecommerce.Api.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Data;

// Incluye las tablas de Identity (usuarios, roles) y las del negocio.
public class AppDbContext : IdentityDbContext<Usuario>
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Direccion> Direcciones => Set<Direccion>();
    public DbSet<Categoria> Categorias => Set<Categoria>();
    public DbSet<Producto> Productos => Set<Producto>();
    public DbSet<MovimientoStock> MovimientosStock => Set<MovimientoStock>();
    public DbSet<Carrito> Carritos => Set<Carrito>();
    public DbSet<CarritoItem> CarritoItems => Set<CarritoItem>();
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    public DbSet<ItemPedido> ItemsPedido => Set<ItemPedido>();
    public DbSet<Envio> Envios => Set<Envio>();
    public DbSet<Cupon> Cupones => Set<Cupon>();
    public DbSet<UsoCupon> UsosCupon => Set<UsoCupon>();
    public DbSet<Resena> Resenas => Set<Resena>();

    protected override void ConfigureConventions(ModelConfigurationBuilder builder)
    {
        // Todos los importes con 2 decimales
        builder.Properties<decimal>().HavePrecision(18, 2);
    }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // Valores únicos
        builder.Entity<Producto>().HasIndex(p => p.Sku).IsUnique();
        builder.Entity<Categoria>().HasIndex(c => c.Nombre).IsUnique();
        builder.Entity<Cupon>().HasIndex(c => c.Codigo).IsUnique();
        builder.Entity<Carrito>().HasIndex(c => c.UsuarioId).IsUnique();
        builder.Entity<CarritoItem>().HasIndex(i => new { i.CarritoId, i.ProductoId }).IsUnique();
        builder.Entity<Resena>().HasIndex(r => new { r.UsuarioId, r.ProductoId }).IsUnique();

        // Un pedido tiene como máximo un envío y un cupón
        builder.Entity<Pedido>().HasOne(p => p.Envio).WithOne(e => e.Pedido).HasForeignKey<Envio>(e => e.PedidoId);
        builder.Entity<Pedido>().HasOne(p => p.UsoCupon).WithOne(u => u.Pedido).HasForeignKey<UsoCupon>(u => u.PedidoId);

        // Concurrencia optimista
        builder.Entity<Producto>().Property(p => p.RowVersion).IsRowVersion();
        builder.Entity<Cupon>().Property(c => c.RowVersion).IsRowVersion();

        // Largos máximos
        builder.Entity<Producto>().Property(p => p.Sku).HasMaxLength(50);
        builder.Entity<Producto>().Property(p => p.Nombre).HasMaxLength(150);
        builder.Entity<Categoria>().Property(c => c.Nombre).HasMaxLength(100);
        builder.Entity<Cupon>().Property(c => c.Codigo).HasMaxLength(30);
        builder.Entity<Resena>().Property(r => r.Comentario).HasMaxLength(500);

        // Nunca se borra en cascada entre tablas del negocio: así no se pierde
        // historial (pedidos, movimientos, reseñas) por borrar otra cosa.
        var entidadesNegocio = builder.Model.GetEntityTypes()
            .Where(e => e.ClrType.Namespace == typeof(Producto).Namespace);
        foreach (var fk in entidadesNegocio.SelectMany(e => e.GetForeignKeys()))
            fk.DeleteBehavior = DeleteBehavior.Restrict;
    }
}
