using Ecommerce.Api.Data;
using Ecommerce.Api.Dtos;
using Ecommerce.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Controllers;

[ApiController]
[Authorize(Roles = $"{DatosIniciales.RolCliente},{DatosIniciales.RolAdmin}")]
[Route("api/checkout")]
public class CheckoutController : ControllerBase
{
    private readonly ICheckoutService _service;
    public CheckoutController(ICheckoutService service) => _service = service;

    // Calcula subtotal, descuento, envío y total sin confirmar nada
    [HttpPost("resumen")]
    public Task<ResumenCompraDto> Resumen(CheckoutDto dto) => _service.CalcularAsync(User.Id(), dto);

    [HttpPost("confirmar")]
    public async Task<PedidoCreadoDto> Confirmar(CheckoutDto dto) =>
        new() { PedidoId = await _service.ConfirmarAsync(User.Id(), dto) };
}
