namespace Ecommerce.Api.Entities;

public class MovimientoStock
{
    public int Id { get; set; }
    public int ProductoId { get; set; }
    public Producto? Producto { get; set; }

    public TipoMovimiento Tipo { get; set; }
    public int Cantidad { get; set; }          // positiva suma stock, negativa resta
    public int StockResultante { get; set; }
    public DateTime Fecha { get; set; }
    public string? Motivo { get; set; }

    // Solo para ventas y devoluciones
    public int? PedidoId { get; set; }
    public Pedido? Pedido { get; set; }
}
