using System.Globalization;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Ecommerce.Web.Auth;

namespace Ecommerce.Web.Services;

// Base de todos los services web: agrega el token y convierte errores en ApiException.
public abstract class ApiServiceBase
{
    protected readonly HttpClient Http;
    private readonly ApiAuthStateProvider _auth;

    protected ApiServiceBase(HttpClient http, ApiAuthStateProvider auth)
    {
        Http = http;
        _auth = auth;
    }

    protected async Task<T> GetAsync<T>(string url)
    {
        var respuesta = await EnviarAsync(new HttpRequestMessage(HttpMethod.Get, url));
        return (await respuesta.Content.ReadFromJsonAsync<T>())!;
    }

    protected async Task<T> PostAsync<T>(string url, object? cuerpo)
    {
        var respuesta = await EnviarAsync(new HttpRequestMessage(HttpMethod.Post, url) { Content = JsonContent.Create(cuerpo) });
        return (await respuesta.Content.ReadFromJsonAsync<T>())!;
    }

    protected Task PostAsync(string url, object? cuerpo) =>
        EnviarAsync(new HttpRequestMessage(HttpMethod.Post, url) { Content = JsonContent.Create(cuerpo) });

    protected Task PutAsync(string url, object? cuerpo) =>
        EnviarAsync(new HttpRequestMessage(HttpMethod.Put, url) { Content = JsonContent.Create(cuerpo) });

    protected Task DeleteAsync(string url) =>
        EnviarAsync(new HttpRequestMessage(HttpMethod.Delete, url));

    // Arma "url?clave=valor&..." salteando los valores vacíos
    protected static string ConQuery(string url, params (string Clave, object? Valor)[] parametros)
    {
        var partes = parametros
            .Where(p => p.Valor != null && p.Valor.ToString() != "")
            .Select(p => $"{p.Clave}={Uri.EscapeDataString(Convert.ToString(p.Valor, CultureInfo.InvariantCulture)!)}");
        var query = string.Join("&", partes);
        return query == "" ? url : $"{url}?{query}";
    }

    protected async Task<HttpResponseMessage> EnviarAsync(HttpRequestMessage request)
    {
        var token = await _auth.ObtenerTokenAsync();
        if (token != null)
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);

        var respuesta = await Http.SendAsync(request);
        if (!respuesta.IsSuccessStatusCode)
            throw new ApiException(await LeerErrorAsync(respuesta));
        return respuesta;
    }

    private static async Task<string> LeerErrorAsync(HttpResponseMessage respuesta)
    {
        if (respuesta.StatusCode == HttpStatusCode.Forbidden)
            return "No tenés permiso para hacer esto.";

        try
        {
            using var json = JsonDocument.Parse(await respuesta.Content.ReadAsStringAsync());
            // Errores de negocio: { "mensaje": "..." }
            if (json.RootElement.TryGetProperty("mensaje", out var mensaje))
                return mensaje.GetString()!;
            // Errores de validación de [ApiController]: { "errors": { "Campo": ["..."] } }
            if (json.RootElement.TryGetProperty("errors", out var errores))
                return string.Join(" ", errores.EnumerateObject()
                    .SelectMany(e => e.Value.EnumerateArray().Select(v => v.GetString())));
        }
        catch (JsonException) { }

        return respuesta.StatusCode == HttpStatusCode.Unauthorized
            ? "Tenés que iniciar sesión."
            : $"Error inesperado ({(int)respuesta.StatusCode}).";
    }
}
