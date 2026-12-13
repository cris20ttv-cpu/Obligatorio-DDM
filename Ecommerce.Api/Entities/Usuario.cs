using Microsoft.AspNetCore.Identity;

namespace Ecommerce.Api.Entities;

// Extiende el usuario de Identity (email, contraseña, roles) con datos propios.
public class Usuario : IdentityUser
{
    public string Nombre { get; set; } = "";
    public string Apellido { get; set; } = "";

    public List<Direccion> Direcciones { get; set; } = new();
    public List<Pedido> Pedidos { get; set; } = new();
}
