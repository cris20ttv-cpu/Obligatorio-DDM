using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Web.Models;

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

public class CheckoutModel
{
    [Range(1, int.MaxValue, ErrorMessage = "Elegí una dirección de envío.")]
    public int DireccionId { get; set; }

    public MetodoEnvio MetodoEnvio { get; set; } = MetodoEnvio.Estandar;
    public MetodoPago MetodoPago { get; set; } = MetodoPago.TarjetaSimulada;

    [StringLength(30, ErrorMessage = "Máximo 30 caracteres.")]
    public string? CodigoCupon { get; set; }
}

public class ResumenCompraDto
{
    public decimal Subtotal { get; set; }
    public decimal Descuento { get; set; }
    public decimal CostoEnvio { get; set; }
    public decimal Total { get; set; }
    public string? CodigoCupon { get; set; }
}

public class PedidoCreadoDto
{
    public int PedidoId { get; set; }
}

public class PedidoResumenDto
{
    public int Id { get; set; }
    public DateTime Fecha { get; set; }
    public EstadoPedido Estado { get; set; }
    public decimal Total { get; set; }
    public string ClienteEmail { get; set; } = "";
}

public class PedidoDto
{
    public int Id { get; set; }
    public DateTime Fecha { get; set; }
    public EstadoPedido Estado { get; set; }
    public MetodoPago MetodoPago { get; set; }
    public string ClienteEmail { get; set; } = "";
    public string ClienteNombre { get; set; } = "";
    public decimal Subtotal { get; set; }
    public decimal Descuento { get; set; }
    public decimal CostoEnvio { get; set; }
    public decimal Total { get; set; }
    public string? CodigoCupon { get; set; }
    public string Direccion { get; set; } = "";
    public MetodoEnvio MetodoEnvio { get; set; }
    public string? NumeroSeguimiento { get; set; }
    public DateTime FechaEstimada { get; set; }
    public List<ItemPedidoDto> Items { get; set; } = new();
}

public class ItemPedidoDto
{
    public int ProductoId { get; set; }
    public string NombreProducto { get; set; } = "";
    public decimal PrecioUnitario { get; set; }
    public int Cantidad { get; set; }
    public decimal Subtotal { get; set; }
}

public class CambiarEstadoModel
{
    public EstadoPedido NuevoEstado { get; set; }

    [StringLength(50, ErrorMessage = "Máximo 50 caracteres.")]
    public string? NumeroSeguimiento { get; set; }
}
