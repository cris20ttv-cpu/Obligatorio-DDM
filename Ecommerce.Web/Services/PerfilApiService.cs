using Ecommerce.Web.Auth;
using Ecommerce.Web.Models;

namespace Ecommerce.Web.Services;

public class PerfilApiService : ApiServiceBase
{
    public PerfilApiService(HttpClient http, ApiAuthStateProvider auth) : base(http, auth) { }

    public Task<PerfilDto> ObtenerAsync() => GetAsync<PerfilDto>("api/perfil");
    public Task EditarAsync(PerfilDto perfil) => PutAsync("api/perfil", perfil);

    public Task<List<DireccionDto>> ListarDireccionesAsync() => GetAsync<List<DireccionDto>>("api/perfil/direcciones");
    public Task CrearDireccionAsync(DireccionDto direccion) => PostAsync("api/perfil/direcciones", direccion);
    public Task EditarDireccionAsync(DireccionDto direccion) => PutAsync($"api/perfil/direcciones/{direccion.Id}", direccion);
    public Task EliminarDireccionAsync(int id) => DeleteAsync($"api/perfil/direcciones/{id}");
}
