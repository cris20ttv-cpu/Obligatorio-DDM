using Ecommerce.Api.Dtos;
using Ecommerce.Api.Entities;
using Ecommerce.Api.Repositories;
using Microsoft.AspNetCore.Identity;

namespace Ecommerce.Api.Services;

public interface IPerfilService
{
    Task<PerfilDto> ObtenerAsync(string usuarioId);
    Task EditarAsync(string usuarioId, PerfilDto dto);
    Task<List<DireccionDto>> ListarDireccionesAsync(string usuarioId);
    Task<DireccionDto> CrearDireccionAsync(string usuarioId, DireccionDto dto);
    Task EditarDireccionAsync(string usuarioId, int id, DireccionDto dto);
    Task EliminarDireccionAsync(string usuarioId, int id);
}

public class PerfilService : IPerfilService
{
    private readonly UserManager<Usuario> _userManager;
    private readonly IDireccionRepository _direcciones;

    public PerfilService(UserManager<Usuario> userManager, IDireccionRepository direcciones)
    {
        _userManager = userManager;
        _direcciones = direcciones;
    }

    public async Task<PerfilDto> ObtenerAsync(string usuarioId)
    {
        var usuario = await BuscarUsuarioAsync(usuarioId);
        return new PerfilDto { Nombre = usuario.Nombre, Apellido = usuario.Apellido, Email = usuario.Email ?? "" };
    }

    public async Task EditarAsync(string usuarioId, PerfilDto dto)
    {
        var usuario = await BuscarUsuarioAsync(usuarioId);
        usuario.Nombre = dto.Nombre.Trim();
        usuario.Apellido = dto.Apellido.Trim();
        await _userManager.UpdateAsync(usuario);
    }

    public async Task<List<DireccionDto>> ListarDireccionesAsync(string usuarioId) =>
        (await _direcciones.ListarDeUsuarioAsync(usuarioId)).Select(d => Mapeos.ADto(d)).ToList();

    public async Task<DireccionDto> CrearDireccionAsync(string usuarioId, DireccionDto dto)
    {
        var direccion = new Direccion { UsuarioId = usuarioId };
        Copiar(dto, direccion);
        await _direcciones.AgregarAsync(direccion);
        await _direcciones.GuardarAsync();
        return Mapeos.ADto(direccion);
    }

    public async Task EditarDireccionAsync(string usuarioId, int id, DireccionDto dto)
    {
        var direccion = await _direcciones.ObtenerDeUsuarioAsync(id, usuarioId)
            ?? throw new NoEncontradoException("La dirección no existe.");
        Copiar(dto, direccion);
        await _direcciones.GuardarAsync();
    }

    // Se puede borrar aunque se haya usado: los pedidos guardan su propia copia.
    public async Task EliminarDireccionAsync(string usuarioId, int id)
    {
        var direccion = await _direcciones.ObtenerDeUsuarioAsync(id, usuarioId)
            ?? throw new NoEncontradoException("La dirección no existe.");
        _direcciones.Eliminar(direccion);
        await _direcciones.GuardarAsync();
    }

    private async Task<Usuario> BuscarUsuarioAsync(string usuarioId) =>
        await _userManager.FindByIdAsync(usuarioId) ?? throw new NoEncontradoException("Usuario no encontrado.");

    private static void Copiar(DireccionDto dto, Direccion direccion)
    {
        direccion.Calle = dto.Calle.Trim();
        direccion.Numero = dto.Numero.Trim();
        direccion.Ciudad = dto.Ciudad.Trim();
        direccion.Departamento = dto.Departamento.Trim();
        direccion.CodigoPostal = dto.CodigoPostal.Trim();
    }
}
