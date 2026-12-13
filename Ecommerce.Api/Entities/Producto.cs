namespace Ecommerce.Api.Entities;

public class Producto
{
    public int Id { get; set; }
    public string Sku { get; set; } = "";
    public string Nombre { get; set; } = "";
    public string Descripcion { get; set; } = "";
    public decimal Precio { get; set; }
    public int Stock { get; set; }
    public bool Activo { get; set; } = true;
    public string? ImagenUrl { get; set; }

    public int CategoriaId { get; set; }
    public Categoria? Categoria { get; set; }

    // Control de concurrencia: SQL Server cambia este valor en cada UPDATE.
    // Si dos compras modifican el mismo producto a la vez, la segunda falla.
    public byte[] RowVersion { get; set; } = Array.Empty<byte>();
}
