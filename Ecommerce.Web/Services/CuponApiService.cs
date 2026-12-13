using Ecommerce.Web.Auth;
using Ecommerce.Web.Models;

namespace Ecommerce.Web.Services;

public class CuponApiService : ApiServiceBase
{
    public CuponApiService(HttpClient http, ApiAuthStateProvider auth) : base(http, auth) { }

    public Task<List<CuponDto>> ListarAsync() => GetAsync<List<CuponDto>>("api/cupones");
    public Task<CuponDto> ObtenerAsync(int id) => GetAsync<CuponDto>($"api/cupones/{id}");
    public Task CrearAsync(CuponGuardarModel modelo) => PostAsync("api/cupones", modelo);
    public Task EditarAsync(int id, CuponGuardarModel modelo) => PutAsync($"api/cupones/{id}", modelo);
    public Task EliminarAsync(int id) => DeleteAsync($"api/cupones/{id}");
}
