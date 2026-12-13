using Ecommerce.Api.Data;
using Ecommerce.Api.Dtos;
using Ecommerce.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Controllers;

[ApiController]
[Route("api/productos")]
public class ProductosController : ControllerBase
{
    private readonly IProductoService _service;
    public ProductosController(IProductoService service) => _service = service;

    // Catálogo público: solo productos activos
    [HttpGet]
    public Task<PaginaDto<ProductoDto>> Listar([FromQuery] FiltroProductosDto filtro) =>
        _service.ListarAsync(filtro, soloActivos: true);

    [HttpGet("{id:int}")]
    public Task<ProductoDto> Obtener(int id) => _service.ObtenerAsync(id, soloActivos: true);

    // Administración: incluye inactivos
    [Authorize(Roles = DatosIniciales.RolAdmin)]
    [HttpGet("admin")]
    public Task<PaginaDto<ProductoDto>> ListarAdmin([FromQuery] FiltroProductosDto filtro) =>
        _service.ListarAsync(filtro, soloActivos: false);

    [Authorize(Roles = DatosIniciales.RolAdmin)]
    [HttpGet("admin/{id:int}")]
    public Task<ProductoDto> ObtenerAdmin(int id) => _service.ObtenerAsync(id, soloActivos: false);

    [Authorize(Roles = DatosIniciales.RolAdmin)]
    [HttpPost]
    public Task<ProductoDto> Crear(ProductoGuardarDto dto) => _service.CrearAsync(dto);

    [Authorize(Roles = DatosIniciales.RolAdmin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Editar(int id, ProductoGuardarDto dto)
    {
        await _service.EditarAsync(id, dto);
        return NoContent();
    }

    // Baja lógica (queda inactivo)
    [Authorize(Roles = DatosIniciales.RolAdmin)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Desactivar(int id)
    {
        await _service.DesactivarAsync(id);
        return NoContent();
    }

    [Authorize(Roles = DatosIniciales.RolAdmin)]
    [HttpPost("{id:int}/imagen")]
    public async Task<ActionResult<string>> SubirImagen(int id, IFormFile archivo) =>
        await _service.SubirImagenAsync(id, archivo);
}
