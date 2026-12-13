using Ecommerce.Web.Auth;
using Ecommerce.Web.Models;

namespace Ecommerce.Web.Services;

public class EstadisticasApiService : ApiServiceBase
{
    public EstadisticasApiService(HttpClient http, ApiAuthStateProvider auth) : base(http, auth) { }

    public Task<EstadisticasDto> ObtenerAsync(FiltroFechas filtro) =>
        GetAsync<EstadisticasDto>(ConQuery("api/estadisticas",
            ("desde", filtro.Desde?.ToString("yyyy-MM-dd")),
            ("hasta", filtro.Hasta?.ToString("yyyy-MM-dd"))));
}
