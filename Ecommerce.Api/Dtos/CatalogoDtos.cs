using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Api.Dtos;

public class CategoriaDto
{
    public int Id { get; set; }
    public string Nombre { get; set; } = "";
}

public class CategoriaGuardarDto
{
    [Required(ErrorMessage = "El nombre es obligatorio.")]
    [StringLength(100, ErrorMessage = "Máximo 100 caracteres.")]
    public string Nombre { get; set; } = "";
}

public class ProductoDto
{
    public int Id { get; set; }
    public string Sku { get; set; } = "";
    public string Nombre { get; set; } = "";
    public string Descripcion { get; set; } = "";
    public decimal Precio { get; set; }
    public int Stock { get; set; }
    public bool Activo { get; set; }
    public string? ImagenUrl { get; set; }
    public int CategoriaId { get; set; }
    public string Categoria { get; set; } = "";
}

public class ProductoGuardarDto
{
    [Required(ErrorMessage = "El SKU es obligatorio.")]
    [StringLength(50, ErrorMessage = "Máximo 50 caracteres.")]
    public string Sku { get; set; } = "";

    [Required(ErrorMessage = "El nombre es obligatorio.")]
    [StringLength(150, ErrorMessage = "Máximo 150 caracteres.")]
    public string Nombre { get; set; } = "";

    [StringLength(1000, ErrorMessage = "Máximo 1000 caracteres.")]
    public string Descripcion { get; set; } = "";

    [Range(0.01, 10_000_000, ErrorMessage = "El precio debe ser mayor a 0.")]
    public decimal Precio { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Elegí una categoría.")]
    public int CategoriaId { get; set; }

    public bool Activo { get; set; } = true;

    // Solo se usa al crear; después el stock cambia con movimientos.
    [Range(0, 100_000, ErrorMessage = "El stock inicial no puede ser negativo.")]
    public int StockInicial { get; set; }
}
