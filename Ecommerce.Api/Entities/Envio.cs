namespace Ecommerce.Api.Entities;

public class Envio
{
    public int Id { get; set; }
    public int PedidoId { get; set; }
    public Pedido? Pedido { get; set; }

    public MetodoEnvio Metodo { get; set; }
    public decimal Costo { get; set; }
    public string? NumeroSeguimiento { get; set; }
    public DateTime FechaEstimada { get; set; }
}
