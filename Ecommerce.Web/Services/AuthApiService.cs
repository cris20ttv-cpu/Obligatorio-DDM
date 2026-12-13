using System.Net.Http.Json;
using Ecommerce.Web.Auth;
using Ecommerce.Web.Models;

namespace Ecommerce.Web.Services;

public class AuthApiService : ApiServiceBase
{
    private readonly ApiAuthStateProvider _auth;

    public AuthApiService(HttpClient http, ApiAuthStateProvider auth) : base(http, auth) => _auth = auth;

    public async Task RegistrarAsync(RegistroModel modelo)
    {
        await PostAsync("api/auth/registro", modelo);
        await IniciarSesionAsync(new LoginModel { Email = modelo.Email, Password = modelo.Password });
    }

    public async Task IniciarSesionAsync(LoginModel modelo)
    {
        var token = await PostAsync<TokenRespuesta>("api/auth/login", modelo);

        // Con el token pedimos los datos y roles del usuario
        var request = new HttpRequestMessage(HttpMethod.Get, "api/auth/yo");
        request.Headers.Authorization = new("Bearer", token.AccessToken);
        var respuesta = await Http.SendAsync(request);
        respuesta.EnsureSuccessStatusCode();
        var usuario = (await respuesta.Content.ReadFromJsonAsync<UsuarioDto>())!;

        await _auth.IniciarSesionAsync(new SesionUsuario
        {
            Token = token.AccessToken,
            Expira = DateTime.UtcNow.AddSeconds(token.ExpiresIn),
            Email = usuario.Email,
            Nombre = usuario.Nombre,
            Roles = usuario.Roles
        });
    }

    public Task CerrarSesionAsync() => _auth.CerrarSesionAsync();
}
