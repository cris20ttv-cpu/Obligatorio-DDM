using System.Net.Http.Headers;
using Ecommerce.Web.Auth;
using Ecommerce.Web.Models;
using Microsoft.AspNetCore.Components.Forms;

namespace Ecommerce.Web.Services;

public class ProductoApiService : ApiServiceBase
{
    public const long TamanioMaximoImagen = 2 * 1024 * 1024;

    public ProductoApiService(HttpClient http, ApiAuthStateProvider auth) : base(http, auth) { }

    public Task<PaginaDto<ProductoDto>> ListarAsync(FiltroProductos filtro, bool admin = false) =>
        GetAsync<PaginaDto<ProductoDto>>(ConQuery(admin ? "api/productos/admin" : "api/productos",
            ("texto", filtro.Texto), ("categoriaId", filtro.CategoriaId),
            ("precioMin", filtro.PrecioMin), ("precioMax", filtro.PrecioMax),
            ("pagina", filtro.Pagina), ("tamanioPagina", filtro.TamanioPagina)));

    public Task<ProductoDto> ObtenerAsync(int id, bool admin = false) =>
        GetAsync<ProductoDto>(admin ? $"api/productos/admin/{id}" : $"api/productos/{id}");

    public Task<ProductoDto> CrearAsync(ProductoGuardarModel modelo) => PostAsync<ProductoDto>("api/productos", modelo);
    public Task EditarAsync(int id, ProductoGuardarModel modelo) => PutAsync($"api/productos/{id}", modelo);
    public Task DesactivarAsync(int id) => DeleteAsync($"api/productos/{id}");

    // Envía el archivo como multipart/form-data con el nombre "archivo"
    public async Task SubirImagenAsync(int id, IBrowserFile archivo)
    {
        var contenido = new StreamContent(archivo.OpenReadStream(TamanioMaximoImagen));
        contenido.Headers.ContentType = new MediaTypeHeaderValue(archivo.ContentType);
        var formulario = new MultipartFormDataContent { { contenido, "archivo", archivo.Name } };
        await EnviarAsync(new HttpRequestMessage(HttpMethod.Post, $"api/productos/{id}/imagen") { Content = formulario });
    }

    // Movimientos de stock (admin)
    public Task<List<MovimientoDto>> ListarMovimientosAsync(int id) =>
        GetAsync<List<MovimientoDto>>($"api/productos/{id}/movimientos");

    public Task RegistrarMovimientoAsync(int id, NuevoMovimientoModel modelo) =>
        PostAsync($"api/productos/{id}/movimientos", modelo);

    // Reseñas
    public Task<ResenasProductoDto> ListarResenasAsync(int id) =>
        GetAsync<ResenasProductoDto>($"api/productos/{id}/resenas");

    public Task CrearResenaAsync(int id, NuevaResenaModel modelo) =>
        PostAsync($"api/productos/{id}/resenas", modelo);
}
