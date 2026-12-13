using Ecommerce.Web.Auth;
using Ecommerce.Web.Models;

namespace Ecommerce.Web.Services;

public class CategoriaApiService : ApiServiceBase
{
    public CategoriaApiService(HttpClient http, ApiAuthStateProvider auth) : base(http, auth) { }

    public Task<List<CategoriaDto>> ListarAsync() => GetAsync<List<CategoriaDto>>("api/categorias");
    public Task CrearAsync(CategoriaDto categoria) => PostAsync("api/categorias", categoria);
    public Task EditarAsync(CategoriaDto categoria) => PutAsync($"api/categorias/{categoria.Id}", categoria);
    public Task EliminarAsync(int id) => DeleteAsync($"api/categorias/{id}");
}
