using Ecommerce.Api.Data;
using Ecommerce.Api.Dtos;
using Ecommerce.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Controllers;

[ApiController]
[Authorize(Roles = $"{DatosIniciales.RolCliente},{DatosIniciales.RolAdmin}")]
[Route("api/carrito")]
public class CarritoController : ControllerBase
{
    private readonly ICarritoService _service;
    public CarritoController(ICarritoService service) => _service = service;

    [HttpGet]
    public Task<CarritoDto> Obtener() => _service.ObtenerAsync(User.Id());

    [HttpPost("items")]
    public async Task<IActionResult> Agregar(AgregarItemDto dto)
    {
        await _service.AgregarAsync(User.Id(), dto);
        return NoContent();
    }

    [HttpPut("items/{productoId:int}")]
    public async Task<IActionResult> CambiarCantidad(int productoId, CantidadDto dto)
    {
        await _service.CambiarCantidadAsync(User.Id(), productoId, dto.Cantidad);
        return NoContent();
    }

    [HttpDelete("items/{productoId:int}")]
    public async Task<IActionResult> Quitar(int productoId)
    {
        await _service.QuitarAsync(User.Id(), productoId);
        return NoContent();
    }
}
