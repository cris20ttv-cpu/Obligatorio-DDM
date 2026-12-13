using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Web.Models;

public class LoginModel
{
    [Required(ErrorMessage = "Ingresá tu email.")]
    [EmailAddress(ErrorMessage = "El email no es válido.")]
    public string Email { get; set; } = "";

    [Required(ErrorMessage = "Ingresá tu contraseña.")]
    public string Password { get; set; } = "";
}

public class RegistroModel
{
    [Required(ErrorMessage = "Ingresá tu nombre.")]
    [StringLength(50, ErrorMessage = "Máximo 50 caracteres.")]
    public string Nombre { get; set; } = "";

    [Required(ErrorMessage = "Ingresá tu apellido.")]
    [StringLength(50, ErrorMessage = "Máximo 50 caracteres.")]
    public string Apellido { get; set; } = "";

    [Required(ErrorMessage = "Ingresá tu email.")]
    [EmailAddress(ErrorMessage = "El email no es válido.")]
    public string Email { get; set; } = "";

    [Required(ErrorMessage = "Ingresá una contraseña.")]
    [MinLength(6, ErrorMessage = "La contraseña debe tener al menos 6 caracteres.")]
    public string Password { get; set; } = "";

    [Compare(nameof(Password), ErrorMessage = "Las contraseñas no coinciden.")]
    public string ConfirmarPassword { get; set; } = "";
}

// Copias de los DTOs de la API
public class UsuarioDto
{
    public string Id { get; set; } = "";
    public string Email { get; set; } = "";
    public string Nombre { get; set; } = "";
    public string Apellido { get; set; } = "";
    public List<string> Roles { get; set; } = new();
}

public class TokenRespuesta
{
    public string AccessToken { get; set; } = "";
    public int ExpiresIn { get; set; }   // segundos
}
