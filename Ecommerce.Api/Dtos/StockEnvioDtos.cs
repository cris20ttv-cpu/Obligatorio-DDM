using System.ComponentModel.DataAnnotations;
using Ecommerce.Api.Entities;

namespace Ecommerce.Api.Dtos;

public class MovimientoDto
{
    public int Id { get; set; }
    public TipoMovimiento Tipo { get; set; }
    public int Cantidad { get; set; }
    public int StockResultante { get; set; }
    public DateTime Fecha { get; set; }
    public string? Motivo { get; set; }
    public int? PedidoId { get; set; }
}

// Movimiento manual del administrador: Ingreso (suma) o Ajuste (suma o resta)
public class NuevoMovimientoDto
{
    public TipoMovimiento Tipo { get; set; }

    [Range(-100_000, 100_000, ErrorMessage = "Cantidad fuera de rango.")]
    public int Cantidad { get; set; }

    [StringLength(200, ErrorMessage = "Máximo 200 caracteres.")]
    public string? Motivo { get; set; }
}

public class EnvioEditarDto
{
    [StringLength(50, ErrorMessage = "Máximo 50 caracteres.")]
    public string? NumeroSeguimiento { get; set; }

    public DateTime FechaEstimada { get; set; }
}
