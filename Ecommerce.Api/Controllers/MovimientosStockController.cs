using Ecommerce.Api.Data;
using Ecommerce.Api.Dtos;
using Ecommerce.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Controllers;

[ApiController]
[Authorize(Roles = DatosIniciales.RolAdmin)]
[Route("api/productos/{productoId:int}/movimientos")]
public class MovimientosStockController : ControllerBase
{
    private readonly IStockService _service;
    public MovimientosStockController(IStockService service) => _service = service;

    [HttpGet]
    public Task<List<MovimientoDto>> Listar(int productoId) => _service.ListarAsync(productoId);

    [HttpPost]
    public async Task<IActionResult> Registrar(int productoId, NuevoMovimientoDto dto)
    {
        await _service.RegistrarAsync(productoId, dto);
        return NoContent();
    }
}
