using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Api.Dtos;

public class RegistroDto
{
    [Required, StringLength(50)] public string Nombre { get; set; } = "";
    [Required, StringLength(50)] public string Apellido { get; set; } = "";
    [Required, EmailAddress] public string Email { get; set; } = "";
    [Required, MinLength(6)] public string Password { get; set; } = "";
}

public class LoginDto
{
    [Required, EmailAddress] public string Email { get; set; } = "";
    [Required] public string Password { get; set; } = "";
}

public class UsuarioDto
{
    public string Id { get; set; } = "";
    public string Email { get; set; } = "";
    public string Nombre { get; set; } = "";
    public string Apellido { get; set; } = "";
    public List<string> Roles { get; set; } = new();
}

public class ErrorDto
{
    public string Mensaje { get; set; } = "";
}
