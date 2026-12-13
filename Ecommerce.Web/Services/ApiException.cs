namespace Ecommerce.Web.Services;

// Error devuelto por la API, con un mensaje listo para mostrar en pantalla.
public class ApiException : Exception
{
    public ApiException(string mensaje) : base(mensaje) { }
}
