using System.Security.Claims;

namespace Ecommerce.Api.Controllers;

public static class UsuarioActual
{
    // Id del usuario logueado, tomado del token
    public static string Id(this ClaimsPrincipal user) => user.FindFirstValue(ClaimTypes.NameIdentifier)!;
}
