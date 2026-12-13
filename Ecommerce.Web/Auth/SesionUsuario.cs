namespace Ecommerce.Web.Auth;

// Lo que guardamos en el navegador (cifrado por ProtectedLocalStorage).
public class SesionUsuario
{
    public string Token { get; set; } = "";
    public DateTime Expira { get; set; }
    public string Email { get; set; } = "";
    public string Nombre { get; set; } = "";
    public List<string> Roles { get; set; } = new();
}
