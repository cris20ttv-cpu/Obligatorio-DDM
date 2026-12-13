using Ecommerce.Api.Dtos;
using Ecommerce.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/perfil")]
public class PerfilController : ControllerBase
{
    private readonly IPerfilService _service;
    public PerfilController(IPerfilService service) => _service = service;

    [HttpGet]
    public Task<PerfilDto> Obtener() => _service.ObtenerAsync(User.Id());

    [HttpPut]
    public async Task<IActionResult> Editar(PerfilDto dto)
    {
        await _service.EditarAsync(User.Id(), dto);
        return NoContent();
    }

    [HttpGet("direcciones")]
    public Task<List<DireccionDto>> ListarDirecciones() => _service.ListarDireccionesAsync(User.Id());

    [HttpPost("direcciones")]
    public Task<DireccionDto> CrearDireccion(DireccionDto dto) => _service.CrearDireccionAsync(User.Id(), dto);

    [HttpPut("direcciones/{id:int}")]
    public async Task<IActionResult> EditarDireccion(int id, DireccionDto dto)
    {
        await _service.EditarDireccionAsync(User.Id(), id, dto);
        return NoContent();
    }

    [HttpDelete("direcciones/{id:int}")]
    public async Task<IActionResult> EliminarDireccion(int id)
    {
        await _service.EliminarDireccionAsync(User.Id(), id);
        return NoContent();
    }
}
