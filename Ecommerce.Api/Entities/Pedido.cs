namespace Ecommerce.Api.Entities;

public class Pedido
{
    public int Id { get; set; }
    public string UsuarioId { get; set; } = "";
    public Usuario? Usuario { get; set; }

    public DateTime Fecha { get; set; }
    public EstadoPedido Estado { get; set; }
    public MetodoPago MetodoPago { get; set; }

    public decimal Subtotal { get; set; }
    public decimal Descuento { get; set; }
    public decimal CostoEnvio { get; set; }
    public decimal Total { get; set; }

    // Copia de la dirección al momento de la compra (no es una FK a Direccion):
    // si el cliente después edita o borra su dirección, el pedido no cambia.
    public string EnvioCalle { get; set; } = "";
    public string EnvioNumero { get; set; } = "";
    public string EnvioCiudad { get; set; } = "";
    public string EnvioDepartamento { get; set; } = "";
    public string EnvioCodigoPostal { get; set; } = "";

    public List<ItemPedido> Items { get; set; } = new();
    public Envio? Envio { get; set; }
    public UsoCupon? UsoCupon { get; set; }
}

public class ItemPedido
{
    public int Id { get; set; }
    public int PedidoId { get; set; }
    public Pedido? Pedido { get; set; }

    public int ProductoId { get; set; }
    public Producto? Producto { get; set; }

    // Copias del momento de la compra
    public string NombreProducto { get; set; } = "";
    public decimal PrecioUnitario { get; set; }
    public int Cantidad { get; set; }
}
