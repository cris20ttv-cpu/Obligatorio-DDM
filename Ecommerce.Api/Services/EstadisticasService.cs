using Ecommerce.Api.Dtos;
using Ecommerce.Api.Repositories;

namespace Ecommerce.Api.Services;

public interface IEstadisticasService
{
    Task<EstadisticasDto> ObtenerAsync(FiltroFechasDto filtro);
}

public class EstadisticasService : IEstadisticasService
{
    private readonly IEstadisticasRepository _repo;
    public EstadisticasService(IEstadisticasRepository repo) => _repo = repo;

    public async Task<EstadisticasDto> ObtenerAsync(FiltroFechasDto filtro)
    {
        // Por defecto: los últimos 12 meses hasta hoy
        var hasta = (filtro.Hasta ?? DateTime.Today).Date;
        var desde = (filtro.Desde ?? new DateTime(hasta.Year, hasta.Month, 1).AddMonths(-11)).Date;
        if (desde > hasta)
            throw new ReglaNegocioException("La fecha desde no puede ser posterior a la fecha hasta.");

        var hastaExclusivo = hasta.AddDays(1);   // incluye todo el día "hasta"
        var (cantidad, total) = await _repo.VentasAsync(desde, hastaExclusivo);
        var (cancelados, montoCancelado) = await _repo.CanceladosAsync(desde, hastaExclusivo);

        return new EstadisticasDto
        {
            Desde = desde,
            Hasta = hasta,
            CantidadPedidos = cantidad,
            TotalVendido = total,
            TicketPromedio = cantidad == 0 ? 0 : Math.Round(total / cantidad, 2),
            PedidosCancelados = cancelados,
            MontoCancelado = montoCancelado,
            VentasPorDia = await _repo.VentasPorDiaAsync(desde, hastaExclusivo),
            IngresosPorMes = await _repo.IngresosPorMesAsync(desde, hastaExclusivo),
            IngresosPorCategoria = await _repo.IngresosPorCategoriaAsync(desde, hastaExclusivo),
            MasVendidos = await _repo.MasVendidosAsync(desde, hastaExclusivo, 5)
        };
    }
}
