using System.Security.Claims;
using Microsoft.AspNetCore.Components.Authorization;
using Microsoft.AspNetCore.Components.Server.ProtectedBrowserStorage;

namespace Ecommerce.Web.Auth;

// Le dice a Blazor quién está logueado y con qué roles (para AuthorizeView).
// Los permisos reales los valida la API con el token.
public class ApiAuthStateProvider : AuthenticationStateProvider
{
    private const string Clave = "sesion";
    private readonly ProtectedLocalStorage _storage;
    private SesionUsuario? _sesion;
    private bool _cargada;

    public ApiAuthStateProvider(ProtectedLocalStorage storage) => _storage = storage;

    public override async Task<AuthenticationState> GetAuthenticationStateAsync()
    {
        var sesion = await ObtenerSesionAsync();
        if (sesion == null)
            return new AuthenticationState(new ClaimsPrincipal(new ClaimsIdentity()));

        var claims = new List<Claim>
        {
            new(ClaimTypes.Name, sesion.Nombre),
            new(ClaimTypes.Email, sesion.Email)
        };
        claims.AddRange(sesion.Roles.Select(r => new Claim(ClaimTypes.Role, r)));

        return new AuthenticationState(new ClaimsPrincipal(new ClaimsIdentity(claims, "api")));
    }

    public async Task<string?> ObtenerTokenAsync() => (await ObtenerSesionAsync())?.Token;

    public async Task IniciarSesionAsync(SesionUsuario sesion)
    {
        _sesion = sesion;
        _cargada = true;
        await _storage.SetAsync(Clave, sesion);
        NotifyAuthenticationStateChanged(GetAuthenticationStateAsync());
    }

    public async Task CerrarSesionAsync()
    {
        _sesion = null;
        await _storage.DeleteAsync(Clave);
        NotifyAuthenticationStateChanged(GetAuthenticationStateAsync());
    }

    private async Task<SesionUsuario?> ObtenerSesionAsync()
    {
        if (!_cargada)
        {
            try
            {
                var resultado = await _storage.GetAsync<SesionUsuario>(Clave);
                _sesion = resultado.Success ? resultado.Value : null;
            }
            catch
            {
                // Valor guardado ilegible (p. ej. cambiaron las claves de cifrado): sin sesión.
                _sesion = null;
            }
            _cargada = true;
        }

        if (_sesion != null && _sesion.Expira < DateTime.UtcNow)
            _sesion = null;   // token vencido

        return _sesion;
    }
}
