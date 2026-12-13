namespace Ecommerce.Api.Dtos;

// /api/estadisticas?desde=2026-11-01&hasta=2026-11-30
public class FiltroFechasDto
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

    // Ventas = pedidos no cancelados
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
