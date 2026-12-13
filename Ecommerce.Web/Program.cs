using Ecommerce.Web.Auth;
using Ecommerce.Web.Components;
using Ecommerce.Web.Services;
using Microsoft.AspNetCore.Components.Authorization;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddRazorComponents().AddInteractiveServerComponents();

// Autenticación del lado Blazor: la sesión (token + roles) se guarda en el navegador.
builder.Services.AddCascadingAuthenticationState();
builder.Services.AddAuthorizationCore();
builder.Services.AddScoped<ApiAuthStateProvider>();
builder.Services.AddScoped<AuthenticationStateProvider>(sp => sp.GetRequiredService<ApiAuthStateProvider>());

// Services web: cada uno es un cliente HTTP hacia la API.
var apiUrl = new Uri(builder.Configuration["ApiUrl"]!);
builder.Services.AddHttpClient<AuthApiService>(c => c.BaseAddress = apiUrl);
builder.Services.AddHttpClient<CategoriaApiService>(c => c.BaseAddress = apiUrl);
builder.Services.AddHttpClient<ProductoApiService>(c => c.BaseAddress = apiUrl);
builder.Services.AddHttpClient<PerfilApiService>(c => c.BaseAddress = apiUrl);
builder.Services.AddHttpClient<CarritoApiService>(c => c.BaseAddress = apiUrl);
builder.Services.AddHttpClient<PedidoApiService>(c => c.BaseAddress = apiUrl);
builder.Services.AddHttpClient<CuponApiService>(c => c.BaseAddress = apiUrl);
builder.Services.AddHttpClient<EstadisticasApiService>(c => c.BaseAddress = apiUrl);

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error", createScopeForErrors: true);
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseAntiforgery();
app.MapStaticAssets();
app.MapRazorComponents<App>().AddInteractiveServerRenderMode();

app.Run();
