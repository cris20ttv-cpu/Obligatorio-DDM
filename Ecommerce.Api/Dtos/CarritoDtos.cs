using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Api.Dtos;

public class CarritoDto
{
    public List<CarritoItemDto> Items { get; set; } = new();
    public decimal Total { get; set; }
}

public class CarritoItemDto
{
    public int ProductoId { get; set; }
    public string Nombre { get; set; } = "";
    public string? ImagenUrl { get; set; }
    public decimal PrecioUnitario { get; set; }
    public int Cantidad { get; set; }
    public decimal Subtotal { get; set; }
    public int StockDisponible { get; set; }
    public bool Activo { get; set; }
}

public class AgregarItemDto
{
    [Range(1, int.MaxValue)]
    public int ProductoId { get; set; }

    [Range(1, 100, ErrorMessage = "La cantidad debe estar entre 1 y 100.")]
    public int Cantidad { get; set; } = 1;
}

public class CantidadDto
{
    [Range(1, 100, ErrorMessage = "La cantidad debe estar entre 1 y 100.")]
    public int Cantidad { get; set; }
}
