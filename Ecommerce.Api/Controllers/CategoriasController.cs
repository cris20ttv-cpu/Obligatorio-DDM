using Ecommerce.Api.Data;
using Ecommerce.Api.Dtos;
using Ecommerce.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Controllers;

[ApiController]
[Route("api/categorias")]
public class CategoriasController : ControllerBase
{
    private readonly ICategoriaService _service;
    public CategoriasController(ICategoriaService service) => _service = service;

    [HttpGet]
    public Task<List<CategoriaDto>> Listar() => _service.ListarAsync();

    [Authorize(Roles = DatosIniciales.RolAdmin)]
    [HttpPost]
    public Task<CategoriaDto> Crear(CategoriaGuardarDto dto) => _service.CrearAsync(dto);

    [Authorize(Roles = DatosIniciales.RolAdmin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Editar(int id, CategoriaGuardarDto dto)
    {
        await _service.EditarAsync(id, dto);
        return NoContent();
    }

    [Authorize(Roles = DatosIniciales.RolAdmin)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Eliminar(int id)
    {
        await _service.EliminarAsync(id);
        return NoContent();
    }
}
