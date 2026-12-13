using System.Globalization;
using Ecommerce.Web.Models;

namespace Ecommerce.Web;

// Textos y formatos para mostrar en pantalla
public static class Formato
{
    private static readonly CultureInfo Uruguay = new("es-UY");

    // Espacio "no separable" para que el $ no quede en otra línea que el número
    public static string Precio(decimal valor) => "$\u00A0" + valor.ToString("N2", Uruguay);
    public static string Fecha(DateTime fecha) => fecha.ToString("dd/MM/yyyy");
    public static string FechaHora(DateTime fecha) => fecha.ToString("dd/MM/yyyy HH:mm");

    public static string Estado(EstadoPedido estado) => estado switch
    {
        EstadoPedido.Pendiente => "Pendiente",
        EstadoPedido.Pagado => "Pagado",
        EstadoPedido.Enviado => "Enviado",
        EstadoPedido.Entregado => "Entregado",
        _ => "Cancelado"
    };

    public static string ColorEstado(EstadoPedido estado) => estado switch
    {
        EstadoPedido.Pendiente => "bg-warning text-dark",
        EstadoPedido.Pagado => "bg-info text-dark",
        EstadoPedido.Enviado => "bg-primary",
        EstadoPedido.Entregado => "bg-success",
        _ => "bg-secondary"
    };

    public static string Envio(MetodoEnvio metodo) => metodo switch
    {
        MetodoEnvio.RetiroEnLocal => "Retiro en el local",
        MetodoEnvio.Estandar => "Envío estándar",
        _ => "Envío express"
    };

    public static string Pago(MetodoPago metodo) =>
        metodo == MetodoPago.TarjetaSimulada ? "Tarjeta (simulada)" : "Transferencia";

    public static string Movimiento(TipoMovimiento tipo) => tipo switch
    {
        TipoMovimiento.Ingreso => "Ingreso",
        TipoMovimiento.Ajuste => "Ajuste",
        TipoMovimiento.Venta => "Venta",
        _ => "Devolución"
    };

    public static string Descuento(TipoDescuento tipo, decimal valor) =>
        tipo == TipoDescuento.Porcentaje ? $"{valor:0.##} %" : Precio(valor);

    // Ej.: 4 -> "★★★★☆"
    public static string Estrellas(double calificacion)
    {
        var llenas = (int)Math.Round(calificacion);
        return new string('★', llenas) + new string('☆', 5 - llenas);
    }
}
