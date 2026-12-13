using System.ComponentModel.DataAnnotations;
using Ecommerce.Api.Entities;

namespace Ecommerce.Api.Dtos;

public class CuponDto
{
    public int Id { get; set; }
    public string Codigo { get; set; } = "";
    public TipoDescuento Tipo { get; set; }
    public decimal Valor { get; set; }
    public decimal MontoMinimo { get; set; }
    public DateTime FechaVencimiento { get; set; }
    public int UsosMaximos { get; set; }
    public int UsosActuales { get; set; }
    public bool Activo { get; set; }
    public List<UsoCuponDto> Usos { get; set; } = new();   // solo en el detalle
}

public class UsoCuponDto
{
    public int PedidoId { get; set; }
    public string UsuarioEmail { get; set; } = "";
    public DateTime Fecha { get; set; }
    public bool Liberado { get; set; }
}

public class CuponGuardarDto
{
    [Required(ErrorMessage = "El código es obligatorio.")]
    [StringLength(30, ErrorMessage = "Máximo 30 caracteres.")]
    public string Codigo { get; set; } = "";

    public TipoDescuento Tipo { get; set; }

    [Range(0.01, 1_000_000, ErrorMessage = "El valor debe ser mayor a 0.")]
    public decimal Valor { get; set; }

    [Range(0, 10_000_000, ErrorMessage = "El monto mínimo no puede ser negativo.")]
    public decimal MontoMinimo { get; set; }

    public DateTime FechaVencimiento { get; set; }

    [Range(1, 1_000_000, ErrorMessage = "Debe permitir al menos un uso.")]
    public int UsosMaximos { get; set; } = 1;

    public bool Activo { get; set; } = true;
}
