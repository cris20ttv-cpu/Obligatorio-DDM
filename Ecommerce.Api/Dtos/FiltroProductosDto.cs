using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Api.Dtos;

// Llega por query string: /api/productos?texto=mate&categoriaId=2&pagina=1
public class FiltroProductosDto
{
    public string? Texto { get; set; }
    public int? CategoriaId { get; set; }
    public decimal? PrecioMin { get; set; }
    public decimal? PrecioMax { get; set; }

    [Range(1, int.MaxValue)]
    public int Pagina { get; set; } = 1;

    [Range(1, 50)]
    public int TamanioPagina { get; set; } = 12;
}
