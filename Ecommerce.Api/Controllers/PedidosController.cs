using Ecommerce.Api.Data;
using Ecommerce.Api.Dtos;
using Ecommerce.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/pedidos")]
public class PedidosController : ControllerBase
{
    private readonly IPedidoService _service;
    public PedidosController(IPedidoService service) => _service = service;

    private bool EsAdmin => User.IsInRole(DatosIniciales.RolAdmin);

    // Pedidos del usuario logueado (cliente o administrador)
    [Authorize(Roles = $"{DatosIniciales.RolCliente},{DatosIniciales.RolAdmin}")]
    [HttpGet]
    public Task<PaginaDto<PedidoResumenDto>> MisPedidos([FromQuery] FiltroPedidosDto filtro) =>
        _service.ListarAsync(User.Id(), filtro);

    // Todos los pedidos
    [Authorize(Roles = DatosIniciales.RolAdmin)]
    [HttpGet("admin")]
    public Task<PaginaDto<PedidoResumenDto>> Todos([FromQuery] FiltroPedidosDto filtro) =>
        _service.ListarAsync(null, filtro);

    [HttpGet("{id:int}")]
    public Task<PedidoDto> Obtener(int id) => _service.ObtenerAsync(id, User.Id(), EsAdmin);

    [HttpPost("{id:int}/cancelar")]
    public async Task<IActionResult> Cancelar(int id)
    {
        await _service.CancelarAsync(id, User.Id(), EsAdmin);
        return NoContent();
    }

    [Authorize(Roles = DatosIniciales.RolAdmin)]
    [HttpPut("{id:int}/estado")]
    public async Task<IActionResult> CambiarEstado(int id, CambiarEstadoDto dto)
    {
        await _service.CambiarEstadoAsync(id, dto);
        return NoContent();
    }

    [Authorize(Roles = DatosIniciales.RolAdmin)]
    [HttpPut("{id:int}/envio")]
    public async Task<IActionResult> EditarEnvio(int id, EnvioEditarDto dto)
    {
        await _service.EditarEnvioAsync(id, dto);
        return NoContent();
    }
}
