using Ecommerce.Api.Data;
using Ecommerce.Api.Dtos;
using Ecommerce.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Controllers;

[ApiController]
[Route("api/productos/{productoId:int}/resenas")]
public class ResenasController : ControllerBase
{
    private readonly IResenaService _service;
    public ResenasController(IResenaService service) => _service = service;

    // Público. Si viene el token de un usuario autenticado, además indica si puede reseñar.
    [HttpGet]
    public Task<ResenasProductoDto> Listar(int productoId)
    {
        var usuarioId = User.Identity?.IsAuthenticated == true ? User.Id() : null;
        return _service.ListarAsync(productoId, usuarioId);
    }

    [Authorize(Roles = $"{DatosIniciales.RolCliente},{DatosIniciales.RolAdmin}")]
    [HttpPost]
    public async Task<IActionResult> Crear(int productoId, NuevaResenaDto dto)
    {
        await _service.CrearAsync(User.Id(), productoId, dto);
        return NoContent();
    }
}
