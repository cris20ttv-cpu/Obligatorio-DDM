using Ecommerce.Api.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Data;

// Se ejecuta al iniciar la API: aplica migraciones y carga los datos de ejemplo
// (roles, usuarios, catálogo y pedidos). Solo carga lo que todavía no existe.
public static class DatosIniciales
{
    public const string RolAdmin = "Admin";
    public const string RolCliente = "Cliente";

    public static async Task CargarAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<Usuario>>();

        await db.Database.MigrateAsync();

        foreach (var rol in new[] { RolAdmin, RolCliente })
            if (!await roleManager.RoleExistsAsync(rol))
                await roleManager.CreateAsync(new IdentityRole(rol));

        await CrearUsuarioAsync(userManager, "admin@tienda.com", "Admin123!", "Ana", "Admin", RolAdmin);
        await CrearUsuarioAsync(userManager, "cliente@tienda.com", "Cliente123!", "Carlos", "Cliente", RolCliente);
        await CrearUsuarioAsync(userManager, "laura@tienda.com", "Cliente123!", "Laura", "Gómez", RolCliente);

        await CargarCatalogoAsync(db);
        await DatosEjemplo.CargarPedidosAsync(db, userManager);
    }

    // Categorías, productos (con su movimiento de stock inicial) y un cupón de ejemplo.
    private static async Task CargarCatalogoAsync(AppDbContext db)
    {
        if (await db.Categorias.AnyAsync()) return;

        var categorias = new Dictionary<string, Categoria>
        {
            ["Electrónica"] = new() { Nombre = "Electrónica" },
            ["Hogar"] = new() { Nombre = "Hogar" },
            ["Deportes"] = new() { Nombre = "Deportes" },
            ["Libros"] = new() { Nombre = "Libros" }
        };
        db.Categorias.AddRange(categorias.Values);

        var productos = new List<Producto>
        {
            new() { Sku = "ELE-001", Nombre = "Auriculares inalámbricos", Descripcion = "Bluetooth 5.3, 30 horas de batería.", Precio = 1890, Stock = 25, Categoria = categorias["Electrónica"] },
            new() { Sku = "ELE-002", Nombre = "Teclado mecánico", Descripcion = "Switches rojos, retroiluminado.", Precio = 3490, Stock = 10, Categoria = categorias["Electrónica"] },
            new() { Sku = "ELE-003", Nombre = "Mouse inalámbrico", Descripcion = "Sensor óptico de 1600 DPI.", Precio = 690, Stock = 40, Categoria = categorias["Electrónica"] },
            new() { Sku = "ELE-004", Nombre = "Parlante portátil", Descripcion = "Resistente al agua, 12 horas de uso.", Precio = 2450, Stock = 1, Categoria = categorias["Electrónica"] },
            new() { Sku = "HOG-001", Nombre = "Termo de acero 1 L", Descripcion = "Mantiene el agua caliente 24 horas.", Precio = 1290, Stock = 30, Categoria = categorias["Hogar"] },
            new() { Sku = "HOG-002", Nombre = "Mate de calabaza", Descripcion = "Curado, con virola de alpaca.", Precio = 850, Stock = 15, Categoria = categorias["Hogar"] },
            new() { Sku = "HOG-003", Nombre = "Lámpara de escritorio LED", Descripcion = "Tres intensidades de luz.", Precio = 1150, Stock = 12, Categoria = categorias["Hogar"] },
            new() { Sku = "DEP-001", Nombre = "Pelota de fútbol N° 5", Descripcion = "Cosida a mano.", Precio = 990, Stock = 20, Categoria = categorias["Deportes"] },
            new() { Sku = "DEP-002", Nombre = "Botella deportiva", Descripcion = "750 ml, libre de BPA.", Precio = 420, Stock = 50, Categoria = categorias["Deportes"] },
            new() { Sku = "DEP-003", Nombre = "Colchoneta de yoga", Descripcion = "Antideslizante, 6 mm.", Precio = 1350, Stock = 8, Categoria = categorias["Deportes"] },
            new() { Sku = "LIB-001", Nombre = "Clean Code", Descripcion = "Robert C. Martin.", Precio = 1990, Stock = 6, Categoria = categorias["Libros"] },
            new() { Sku = "LIB-002", Nombre = "El principito", Descripcion = "Antoine de Saint-Exupéry.", Precio = 590, Stock = 18, Categoria = categorias["Libros"] },
            new() { Sku = "LIB-003", Nombre = "Cien años de soledad", Descripcion = "Gabriel García Márquez.", Precio = 890, Stock = 9, Categoria = categorias["Libros"] },
            new() { Sku = "LIB-004", Nombre = "Libro descatalogado", Descripcion = "Producto inactivo de ejemplo.", Precio = 500, Stock = 5, Activo = false, Categoria = categorias["Libros"] }
        };
        db.Productos.AddRange(productos);

        db.MovimientosStock.AddRange(productos.Select(p => new MovimientoStock
        {
            Producto = p,
            Tipo = TipoMovimiento.Ingreso,
            Cantidad = p.Stock,
            StockResultante = p.Stock,
            Fecha = DateTime.Today.AddDays(-150),   // antes de los pedidos de ejemplo
            Motivo = "Stock inicial"
        }));

        db.Cupones.Add(new Cupon
        {
            Codigo = "BIENVENIDA10",
            Tipo = TipoDescuento.Porcentaje,
            Valor = 10,
            MontoMinimo = 1000,
            FechaVencimiento = DateTime.Today.AddYears(1),
            UsosMaximos = 100
        });

        await db.SaveChangesAsync();
    }

    private static async Task CrearUsuarioAsync(UserManager<Usuario> userManager, string email,
        string password, string nombre, string apellido, string rol)
    {
        if (await userManager.FindByEmailAsync(email) != null) return;

        var usuario = new Usuario { UserName = email, Email = email, Nombre = nombre, Apellido = apellido };
        var resultado = await userManager.CreateAsync(usuario, password);
        if (resultado.Succeeded)
            await userManager.AddToRoleAsync(usuario, rol);
    }
}
