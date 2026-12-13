using System.ComponentModel.DataAnnotations;
using Ecommerce.Api.Entities;

namespace Ecommerce.Api.Dtos;

public class CheckoutDto
{
    public int DireccionId { get; set; }   // se valida al confirmar (para el resumen no hace falta)

    public MetodoEnvio MetodoEnvio { get; set; } = MetodoEnvio.Estandar;
    public MetodoPago MetodoPago { get; set; } = MetodoPago.TarjetaSimulada;

    [StringLength(30)]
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

public class FiltroPedidosDto
{
    public EstadoPedido? Estado { get; set; }
    public int Pagina { get; set; } = 1;
    public int TamanioPagina { get; set; } = 10;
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

    public string Direccion { get; set; } = "";   // copia guardada al comprar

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

public class CambiarEstadoDto
{
    public EstadoPedido NuevoEstado { get; set; }

    [StringLength(50, ErrorMessage = "Máximo 50 caracteres.")]
    public string? NumeroSeguimiento { get; set; }
}
