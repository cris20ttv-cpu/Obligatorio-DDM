using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Web.Models;

// ----- Movimientos de stock -----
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

public class NuevoMovimientoModel
{
    public TipoMovimiento Tipo { get; set; } = TipoMovimiento.Ingreso;

    [Range(-100_000, 100_000, ErrorMessage = "Cantidad fuera de rango.")]
    public int Cantidad { get; set; }

    [StringLength(200, ErrorMessage = "Máximo 200 caracteres.")]
    public string? Motivo { get; set; }
}

// ----- Envío -----
public class EnvioEditarModel
{
    [StringLength(50, ErrorMessage = "Máximo 50 caracteres.")]
    public string? NumeroSeguimiento { get; set; }

    public DateTime FechaEstimada { get; set; }
}

// ----- Cupones -----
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
    public List<UsoCuponDto> Usos { get; set; } = new();
}

public class UsoCuponDto
{
    public int PedidoId { get; set; }
    public string UsuarioEmail { get; set; } = "";
    public DateTime Fecha { get; set; }
    public bool Liberado { get; set; }
}

public class CuponGuardarModel
{
    [Required(ErrorMessage = "El código es obligatorio.")]
    [StringLength(30, ErrorMessage = "Máximo 30 caracteres.")]
    [RegularExpression(@"^\S+$", ErrorMessage = "El código no puede tener espacios.")]
    public string Codigo { get; set; } = "";

    public TipoDescuento Tipo { get; set; }

    [Range(0.01, 1_000_000, ErrorMessage = "El valor debe ser mayor a 0.")]
    public decimal Valor { get; set; }

    [Range(0, 10_000_000, ErrorMessage = "El monto mínimo no puede ser negativo.")]
    public decimal MontoMinimo { get; set; }

    public DateTime FechaVencimiento { get; set; } = DateTime.Today.AddMonths(1);

    [Range(1, 1_000_000, ErrorMessage = "Debe permitir al menos un uso.")]
    public int UsosMaximos { get; set; } = 1;

    public bool Activo { get; set; } = true;
}

// ----- Reseñas -----
public class ResenaDto
{
    public string Usuario { get; set; } = "";
    public int Calificacion { get; set; }
    public string Comentario { get; set; } = "";
    public DateTime Fecha { get; set; }
}

public class ResenasProductoDto
{
    public double Promedio { get; set; }
    public int Cantidad { get; set; }
    public List<ResenaDto> Items { get; set; } = new();
    public bool PuedeResenar { get; set; }
}

public class NuevaResenaModel
{
    [Range(1, 5, ErrorMessage = "Elegí una calificación de 1 a 5.")]
    public int Calificacion { get; set; }

    [Required(ErrorMessage = "Escribí un comentario.")]
    [StringLength(500, ErrorMessage = "El comentario puede tener hasta 500 caracteres.")]
    public string Comentario { get; set; } = "";
}

// ----- Estadísticas -----
public class FiltroFechas
{
    public DateTime? Desde { get; set; }
    public DateTime? Hasta { get; set; }
}

public class ValorDto
{
    public string Etiqueta { get; set; } = "";
    public decimal Valor { get; set; }
}

public class ProductoVendidoDto
{
    public string Nombre { get; set; } = "";
    public int Unidades { get; set; }
    public decimal Total { get; set; }
}

public class EstadisticasDto
{
    public DateTime Desde { get; set; }
    public DateTime Hasta { get; set; }
    public int CantidadPedidos { get; set; }
    public decimal TotalVendido { get; set; }
    public decimal TicketPromedio { get; set; }
    public int PedidosCancelados { get; set; }
    public decimal MontoCancelado { get; set; }
    public List<ValorDto> VentasPorDia { get; set; } = new();
    public List<ValorDto> IngresosPorMes { get; set; } = new();
    public List<ValorDto> IngresosPorCategoria { get; set; } = new();
    public List<ProductoVendidoDto> MasVendidos { get; set; } = new();
}
