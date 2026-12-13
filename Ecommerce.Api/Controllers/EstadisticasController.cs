using Ecommerce.Api.Data;
using Ecommerce.Api.Dtos;
using Ecommerce.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Controllers;

[ApiController]
[Authorize(Roles = DatosIniciales.RolAdmin)]
[Route("api/estadisticas")]
public class EstadisticasController : ControllerBase
{
    private readonly IEstadisticasService _service;
    public EstadisticasController(IEstadisticasService service) => _service = service;

    [HttpGet]
    public Task<EstadisticasDto> Obtener([FromQuery] FiltroFechasDto filtro) => _service.ObtenerAsync(filtro);
}
