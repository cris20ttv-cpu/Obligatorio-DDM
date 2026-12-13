using Ecommerce.Web.Auth;
using Ecommerce.Web.Models;

namespace Ecommerce.Web.Services;

public class CarritoApiService : ApiServiceBase
{
    public CarritoApiService(HttpClient http, ApiAuthStateProvider auth) : base(http, auth) { }

    public Task<CarritoDto> ObtenerAsync() => GetAsync<CarritoDto>("api/carrito");
    public Task AgregarAsync(int productoId, int cantidad) =>
        PostAsync("api/carrito/items", new { productoId, cantidad });
    public Task CambiarCantidadAsync(int productoId, int cantidad) =>
        PutAsync($"api/carrito/items/{productoId}", new { cantidad });
    public Task QuitarAsync(int productoId) => DeleteAsync($"api/carrito/items/{productoId}");
}
