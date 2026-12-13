using Ecommerce.Api.Data;
using Ecommerce.Api.Dtos;
using Ecommerce.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Repositories;

// Consultas de agregación (GroupBy + Sum) que se resuelven en SQL Server.
public interface IEstadisticasRepository
{
    Task<(int Cantidad, decimal Total)> VentasAsync(DateTime desde, DateTime hasta);
    Task<(int Cantidad, decimal Total)> CanceladosAsync(DateTime desde, DateTime hasta);
    Task<List<ValorDto>> VentasPorDiaAsync(DateTime desde, DateTime hasta);
    Task<List<ValorDto>> IngresosPorMesAsync(DateTime desde, DateTime hasta);
    Task<List<ValorDto>> IngresosPorCategoriaAsync(DateTime desde, DateTime hasta);
    Task<List<ProductoVendidoDto>> MasVendidosAsync(DateTime desde, DateTime hasta, int cantidad);
}

public class EstadisticasRepository : IEstadisticasRepository
{
    private readonly AppDbContext _db;
    public EstadisticasRepository(AppDbContext db) => _db = db;

    // Pedidos del rango que cuentan como venta (no cancelados). "hasta" es exclusivo.
    private IQueryable<Pedido> Ventas(DateTime desde, DateTime hasta) =>
        _db.Pedidos.Where(p => p.Fecha >= desde && p.Fecha < hasta && p.Estado != EstadoPedido.Cancelado);

    private IQueryable<ItemPedido> ItemsVendidos(DateTime desde, DateTime hasta) =>
        _db.ItemsPedido.Where(i => i.Pedido!.Fecha >= desde && i.Pedido.Fecha < hasta
                                   && i.Pedido.Estado != EstadoPedido.Cancelado);

    public async Task<(int Cantidad, decimal Total)> VentasAsync(DateTime desde, DateTime hasta)
    {
        var ventas = Ventas(desde, hasta);
        return (await ventas.CountAsync(), await ventas.SumAsync(p => (decimal?)p.Total) ?? 0);
    }

    public async Task<(int Cantidad, decimal Total)> CanceladosAsync(DateTime desde, DateTime hasta)
    {
        var cancelados = _db.Pedidos.Where(p => p.Fecha >= desde && p.Fecha < hasta && p.Estado == EstadoPedido.Cancelado);
        return (await cancelados.CountAsync(), await cancelados.SumAsync(p => (decimal?)p.Total) ?? 0);
    }

    public async Task<List<ValorDto>> VentasPorDiaAsync(DateTime desde, DateTime hasta)
    {
        var dias = await Ventas(desde, hasta)
            .GroupBy(p => p.Fecha.Date)
            .Select(g => new { Dia = g.Key, Total = g.Sum(p => p.Total) })
            .OrderBy(x => x.Dia)
            .ToListAsync();
        return dias.Select(d => new ValorDto { Etiqueta = d.Dia.ToString("dd/MM/yyyy"), Valor = d.Total }).ToList();
    }

    public async Task<List<ValorDto>> IngresosPorMesAsync(DateTime desde, DateTime hasta)
    {
        var meses = await Ventas(desde, hasta)
            .GroupBy(p => new { p.Fecha.Year, p.Fecha.Month })
            .Select(g => new { g.Key.Year, g.Key.Month, Total = g.Sum(p => p.Total) })
            .OrderBy(x => x.Year).ThenBy(x => x.Month)
            .ToListAsync();
        return meses.Select(m => new ValorDto { Etiqueta = $"{m.Month:00}/{m.Year}", Valor = m.Total }).ToList();
    }

    // Por categoría se suma precio x cantidad de cada ítem (antes de descuentos y envío)
    public Task<List<ValorDto>> IngresosPorCategoriaAsync(DateTime desde, DateTime hasta) =>
        ItemsVendidos(desde, hasta)
            .GroupBy(i => i.Producto!.Categoria!.Nombre)
            .Select(g => new ValorDto { Etiqueta = g.Key, Valor = g.Sum(i => i.PrecioUnitario * i.Cantidad) })
            .OrderByDescending(x => x.Valor)
            .ToListAsync();

    public Task<List<ProductoVendidoDto>> MasVendidosAsync(DateTime desde, DateTime hasta, int cantidad) =>
        ItemsVendidos(desde, hasta)
            .GroupBy(i => i.Producto!.Nombre)
            .Select(g => new ProductoVendidoDto
            {
                Nombre = g.Key,
                Unidades = g.Sum(i => i.Cantidad),
                Total = g.Sum(i => i.PrecioUnitario * i.Cantidad)
            })
            .OrderByDescending(x => x.Unidades)
            .Take(cantidad)
            .ToListAsync();
}
