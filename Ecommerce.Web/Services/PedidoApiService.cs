using Ecommerce.Web.Auth;
using Ecommerce.Web.Models;

namespace Ecommerce.Web.Services;

public class PedidoApiService : ApiServiceBase
{
    public PedidoApiService(HttpClient http, ApiAuthStateProvider auth) : base(http, auth) { }

    public Task<ResumenCompraDto> CalcularAsync(CheckoutModel modelo) =>
        PostAsync<ResumenCompraDto>("api/checkout/resumen", modelo);

    public async Task<int> ConfirmarAsync(CheckoutModel modelo) =>
        (await PostAsync<PedidoCreadoDto>("api/checkout/confirmar", modelo)).PedidoId;

    public Task<PaginaDto<PedidoResumenDto>> MisPedidosAsync(int pagina) =>
        GetAsync<PaginaDto<PedidoResumenDto>>(ConQuery("api/pedidos", ("pagina", pagina)));

    public Task<PaginaDto<PedidoResumenDto>> TodosAsync(EstadoPedido? estado, int pagina) =>
        GetAsync<PaginaDto<PedidoResumenDto>>(ConQuery("api/pedidos/admin",
            ("estado", estado.HasValue ? (int)estado.Value : (object?)null), ("pagina", pagina)));

    public Task<PedidoDto> ObtenerAsync(int id) => GetAsync<PedidoDto>($"api/pedidos/{id}");
    public Task CancelarAsync(int id) => PostAsync($"api/pedidos/{id}/cancelar", null);
    public Task CambiarEstadoAsync(int id, CambiarEstadoModel modelo) => PutAsync($"api/pedidos/{id}/estado", modelo);

    public Task EditarEnvioAsync(int id, EnvioEditarModel modelo) => PutAsync($"api/pedidos/{id}/envio", modelo);
}
