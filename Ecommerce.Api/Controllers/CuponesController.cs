using Ecommerce.Api.Data;
using Ecommerce.Api.Dtos;
using Ecommerce.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Controllers;

[ApiController]
[Authorize(Roles = DatosIniciales.RolAdmin)]
[Route("api/cupones")]
public class CuponesController : ControllerBase
{
    private readonly ICuponService _service;
    public CuponesController(ICuponService service) => _service = service;

    [HttpGet]
    public Task<List<CuponDto>> Listar() => _service.ListarAsync();

    // Incluye los usos: usuario y pedido
    [HttpGet("{id:int}")]
    public Task<CuponDto> Obtener(int id) => _service.ObtenerAsync(id);

    [HttpPost]
    public Task<CuponDto> Crear(CuponGuardarDto dto) => _service.CrearAsync(dto);

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Editar(int id, CuponGuardarDto dto)
    {
        await _service.EditarAsync(id, dto);
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Eliminar(int id)
    {
        await _service.EliminarAsync(id);
        return NoContent();
    }
}
