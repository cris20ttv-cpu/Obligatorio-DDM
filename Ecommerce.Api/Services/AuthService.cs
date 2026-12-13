using Ecommerce.Api.Data;
using Ecommerce.Api.Dtos;
using Ecommerce.Api.Entities;
using Microsoft.AspNetCore.Identity;

namespace Ecommerce.Api.Services;

public interface IAuthService
{
    Task RegistrarAsync(RegistroDto dto);
    Task<bool> IniciarSesionAsync(LoginDto dto);
    Task<UsuarioDto> ObtenerUsuarioAsync(string usuarioId);
}

public class AuthService : IAuthService
{
    private readonly UserManager<Usuario> _userManager;
    private readonly SignInManager<Usuario> _signInManager;

    public AuthService(UserManager<Usuario> userManager, SignInManager<Usuario> signInManager)
    {
        _userManager = userManager;
        _signInManager = signInManager;
    }

    public async Task RegistrarAsync(RegistroDto dto)
    {
        if (await _userManager.FindByEmailAsync(dto.Email) != null)
            throw new ReglaNegocioException("Ya existe una cuenta con ese email.");

        var usuario = new Usuario
        {
            UserName = dto.Email,
            Email = dto.Email,
            Nombre = dto.Nombre,
            Apellido = dto.Apellido
        };

        var resultado = await _userManager.CreateAsync(usuario, dto.Password);
        if (!resultado.Succeeded)
            throw new ReglaNegocioException(TraducirErrores(resultado));

        // Todo usuario que se registra es cliente
        await _userManager.AddToRoleAsync(usuario, DatosIniciales.RolCliente);
    }

    public async Task<bool> IniciarSesionAsync(LoginDto dto)
    {
        // Con el esquema Bearer, Identity escribe el token en la respuesta HTTP.
        _signInManager.AuthenticationScheme = IdentityConstants.BearerScheme;
        var resultado = await _signInManager.PasswordSignInAsync(dto.Email, dto.Password,
            isPersistent: false, lockoutOnFailure: false);
        return resultado.Succeeded;
    }

    public async Task<UsuarioDto> ObtenerUsuarioAsync(string usuarioId)
    {
        var usuario = await _userManager.FindByIdAsync(usuarioId)
            ?? throw new NoEncontradoException("Usuario no encontrado.");

        return new UsuarioDto
        {
            Id = usuario.Id,
            Email = usuario.Email ?? "",
            Nombre = usuario.Nombre,
            Apellido = usuario.Apellido,
            Roles = (await _userManager.GetRolesAsync(usuario)).ToList()
        };
    }

    private static string TraducirErrores(IdentityResult resultado)
    {
        var mensajes = resultado.Errors.Select(e => e.Code switch
        {
            "PasswordTooShort" => "La contraseña debe tener al menos 6 caracteres.",
            "PasswordRequiresDigit" => "La contraseña debe tener al menos un número.",
            "PasswordRequiresUpper" => "La contraseña debe tener al menos una mayúscula.",
            "PasswordRequiresLower" => "La contraseña debe tener al menos una minúscula.",
            "PasswordRequiresNonAlphanumeric" => "La contraseña debe tener al menos un símbolo.",
            "DuplicateUserName" or "DuplicateEmail" => "Ya existe una cuenta con ese email.",
            _ => e.Description
        });
        return string.Join(" ", mensajes.Distinct());
    }
}
