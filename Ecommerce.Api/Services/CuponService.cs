using Ecommerce.Api.Dtos;
using Ecommerce.Api.Entities;
using Ecommerce.Api.Repositories;

namespace Ecommerce.Api.Services;

public interface ICuponService
{
    Task<List<CuponDto>> ListarAsync();
    Task<CuponDto> ObtenerAsync(int id);
    Task<CuponDto> CrearAsync(CuponGuardarDto dto);
    Task EditarAsync(int id, CuponGuardarDto dto);
    Task EliminarAsync(int id);
}

public class CuponService : ICuponService
{
    private readonly ICuponRepository _cupones;
    public CuponService(ICuponRepository cupones) => _cupones = cupones;

    public async Task<List<CuponDto>> ListarAsync() =>
        (await _cupones.ListarAsync()).Select(c => ADto(c, conUsos: false)).ToList();

    public async Task<CuponDto> ObtenerAsync(int id) =>
        ADto(await BuscarAsync(id), conUsos: true);

    public async Task<CuponDto> CrearAsync(CuponGuardarDto dto)
    {
        var codigo = await ValidarAsync(dto, null);
        var cupon = new Cupon();
        Copiar(dto, codigo, cupon);
        await _cupones.AgregarAsync(cupon);
        await _cupones.GuardarAsync();
        return ADto(cupon, conUsos: false);
    }

    public async Task EditarAsync(int id, CuponGuardarDto dto)
    {
        var cupon = await BuscarAsync(id);
        var codigo = await ValidarAsync(dto, id);
        if (dto.UsosMaximos < cupon.UsosActuales)
            throw new ReglaNegocioException($"Ya se usó {cupon.UsosActuales} veces: los usos máximos no pueden ser menos.");
        Copiar(dto, codigo, cupon);
        await _cupones.GuardarAsync();
    }

    // Un cupón que ya se usó no se borra (es historial de pedidos): se desactiva.
    public async Task EliminarAsync(int id)
    {
        var cupon = await BuscarAsync(id);
        if (cupon.Usos.Count > 0)
            throw new ReglaNegocioException("El cupón ya se usó en pedidos: desactivalo en lugar de borrarlo.");
        _cupones.Eliminar(cupon);
        await _cupones.GuardarAsync();
    }

    private async Task<Cupon> BuscarAsync(int id) =>
        await _cupones.ObtenerAsync(id) ?? throw new NoEncontradoException("El cupón no existe.");

    // Devuelve el código normalizado (sin espacios, en mayúsculas)
    private async Task<string> ValidarAsync(CuponGuardarDto dto, int? id)
    {
        var codigo = dto.Codigo.Trim().ToUpper();
        if (codigo.Contains(' '))
            throw new ReglaNegocioException("El código no puede tener espacios.");
        if (await _cupones.ExisteCodigoAsync(codigo, id))
            throw new ReglaNegocioException("Ya existe un cupón con ese código.");
        if (dto.Tipo == TipoDescuento.Porcentaje && dto.Valor > 100)
            throw new ReglaNegocioException("El porcentaje no puede ser mayor a 100.");
        return codigo;
    }

    private static void Copiar(CuponGuardarDto dto, string codigo, Cupon cupon)
    {
        cupon.Codigo = codigo;
        cupon.Tipo = dto.Tipo;
        cupon.Valor = dto.Valor;
        cupon.MontoMinimo = dto.MontoMinimo;
        cupon.FechaVencimiento = dto.FechaVencimiento.Date;
        cupon.UsosMaximos = dto.UsosMaximos;
        cupon.Activo = dto.Activo;
    }

    private static CuponDto ADto(Cupon c, bool conUsos) => new()
    {
        Id = c.Id,
        Codigo = c.Codigo,
        Tipo = c.Tipo,
        Valor = c.Valor,
        MontoMinimo = c.MontoMinimo,
        FechaVencimiento = c.FechaVencimiento,
        UsosMaximos = c.UsosMaximos,
        UsosActuales = c.UsosActuales,
        Activo = c.Activo,
        Usos = !conUsos ? new() : c.Usos.OrderByDescending(u => u.Fecha).Select(u => new UsoCuponDto
        {
            PedidoId = u.PedidoId,
            UsuarioEmail = u.Usuario?.Email ?? "",
            Fecha = u.Fecha,
            Liberado = u.Liberado
        }).ToList()
    };
}
