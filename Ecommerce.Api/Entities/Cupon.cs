namespace Ecommerce.Api.Entities;

public class Cupon
{
    public int Id { get; set; }
    public string Codigo { get; set; } = "";
    public TipoDescuento Tipo { get; set; }
    public decimal Valor { get; set; }          // % o monto según Tipo
    public decimal MontoMinimo { get; set; }
    public DateTime FechaVencimiento { get; set; }
    public int UsosMaximos { get; set; }
    public int UsosActuales { get; set; }       // usos no liberados
    public bool Activo { get; set; } = true;

    // Evita que dos compras simultáneas superen UsosMaximos.
    public byte[] RowVersion { get; set; } = Array.Empty<byte>();

    public List<UsoCupon> Usos { get; set; } = new();
}

public class UsoCupon
{
    public int Id { get; set; }
    public int CuponId { get; set; }
    public Cupon? Cupon { get; set; }

    public string UsuarioId { get; set; } = "";
    public Usuario? Usuario { get; set; }

    public int PedidoId { get; set; }
    public Pedido? Pedido { get; set; }

    public DateTime Fecha { get; set; }
    public bool Liberado { get; set; }          // true si el pedido se canceló
}
