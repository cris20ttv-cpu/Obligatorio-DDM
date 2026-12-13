using System.Security.Claims;
using Ecommerce.Api.Dtos;
using Ecommerce.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    public AuthController(IAuthService authService) => _authService = authService;

    [HttpPost("registro")]
    public async Task<IActionResult> Registro(RegistroDto dto)
    {
        await _authService.RegistrarAsync(dto);
        return Ok();
    }

    // Si las credenciales son correctas, la respuesta es
    // { tokenType, accessToken, expiresIn, refreshToken } generada por Identity.
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        if (!await _authService.IniciarSesionAsync(dto))
            return Unauthorized(new ErrorDto { Mensaje = "Email o contraseña incorrectos." });
        return new EmptyResult();
    }

    [Authorize]
    [HttpGet("yo")]
    public async Task<ActionResult<UsuarioDto>> Yo()
    {
        var usuarioId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        return await _authService.ObtenerUsuarioAsync(usuarioId);
    }
}
