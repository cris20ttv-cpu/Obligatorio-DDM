using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Ecommerce.Api.Dtos;
using Ecommerce.Api.Entities;
using Ecommerce.Api.Repositories;

namespace Ecommerce.Api.Services;

public interface IProductoService
{
    Task<PaginaDto<ProductoDto>> ListarAsync(FiltroProductosDto filtro, bool soloActivos);
    Task<ProductoDto> ObtenerAsync(int id, bool soloActivos);
    Task<ProductoDto> CrearAsync(ProductoGuardarDto dto);
    Task EditarAsync(int id, ProductoGuardarDto dto);
    Task DesactivarAsync(int id);
    Task<string> SubirImagenAsync(int id, IFormFile archivo);
}

public class ProductoService : IProductoService
{
    private static readonly string[] ExtensionesPermitidas = { ".jpg", ".jpeg", ".png", ".webp" };
    private const long TamanioMaximoImagen = 2 * 1024 * 1024; // 2 MB

    private readonly IProductoRepository _productos;
    private readonly ICategoriaRepository _categorias;
    private readonly IMovimientoStockRepository _movimientos;
    private readonly IWebHostEnvironment _entorno;
    private readonly Cloudinary _cloudinary;

    public ProductoService(IProductoRepository productos, ICategoriaRepository categorias,
        IMovimientoStockRepository movimientos, IWebHostEnvironment entorno, Cloudinary cloudinary)
    {
        _productos = productos;
        _categorias = categorias;
        _movimientos = movimientos;
        _entorno = entorno;
        _cloudinary = cloudinary;
    }

    public async Task<PaginaDto<ProductoDto>> ListarAsync(FiltroProductosDto filtro, bool soloActivos)
    {
        if (filtro.PrecioMin.HasValue && filtro.PrecioMax.HasValue && filtro.PrecioMin > filtro.PrecioMax)
            throw new ReglaNegocioException("El precio mínimo no puede ser mayor que el máximo.");

        var (items, total) = await _productos.ListarAsync(filtro, soloActivos);
        return new PaginaDto<ProductoDto>
        {
            Items = items.Select(p => Mapeos.ADto(p)).ToList(),
            Total = total,
            Pagina = filtro.Pagina,
            TamanioPagina = filtro.TamanioPagina
        };
    }

    public async Task<ProductoDto> ObtenerAsync(int id, bool soloActivos)
    {
        var producto = await _productos.ObtenerAsync(id);
        if (producto == null || (soloActivos && !producto.Activo))
            throw new NoEncontradoException("El producto no existe o no está disponible.");
        return Mapeos.ADto(producto);
    }

    public async Task<ProductoDto> CrearAsync(ProductoGuardarDto dto)
    {
        await ValidarAsync(dto, null);

        var producto = new Producto
        {
            Sku = dto.Sku.Trim().ToUpper(),
            Nombre = dto.Nombre.Trim(),
            Descripcion = dto.Descripcion.Trim(),
            Precio = dto.Precio,
            CategoriaId = dto.CategoriaId,
            Activo = dto.Activo,
            Stock = dto.StockInicial
        };
        await _productos.AgregarAsync(producto);

        // El stock inicial queda registrado como un ingreso
        if (dto.StockInicial > 0)
        {
            await _movimientos.AgregarAsync(new MovimientoStock
            {
                Producto = producto,
                Tipo = TipoMovimiento.Ingreso,
                Cantidad = dto.StockInicial,
                StockResultante = dto.StockInicial,
                Fecha = DateTime.Now,
                Motivo = "Stock inicial"
            });
        }

        await _productos.GuardarAsync();
        return await ObtenerAsync(producto.Id, soloActivos: false);
    }

    public async Task EditarAsync(int id, ProductoGuardarDto dto)
    {
        var producto = await _productos.ObtenerAsync(id)
            ?? throw new NoEncontradoException("El producto no existe.");
        await ValidarAsync(dto, id);

        // El stock no se edita acá: cambia solo con movimientos de stock.
        producto.Sku = dto.Sku.Trim().ToUpper();
        producto.Nombre = dto.Nombre.Trim();
        producto.Descripcion = dto.Descripcion.Trim();
        producto.Precio = dto.Precio;
        producto.CategoriaId = dto.CategoriaId;
        producto.Activo = dto.Activo;
        await _productos.GuardarAsync();
    }

    // Baja lógica: el producto queda inactivo para no perder pedidos ni historial.
    public async Task DesactivarAsync(int id)
    {
        var producto = await _productos.ObtenerAsync(id)
            ?? throw new NoEncontradoException("El producto no existe.");
        producto.Activo = false;
        await _productos.GuardarAsync();
    }

    public async Task<string> SubirImagenAsync(int id, IFormFile archivo)
    {
        var producto = await _productos.ObtenerAsync(id)
            ?? throw new NoEncontradoException("El producto no existe.");

        var extension = Path.GetExtension(archivo.FileName).ToLower();
        if (!ExtensionesPermitidas.Contains(extension))
            throw new ReglaNegocioException("La imagen debe ser JPG, PNG o WEBP.");
        if (archivo.Length == 0 || archivo.Length > TamanioMaximoImagen)
            throw new ReglaNegocioException("La imagen debe pesar menos de 2 MB.");

        await using var stream = archivo.OpenReadStream();
        var uploadParams = new ImageUploadParams
        {
            File = new FileDescription(archivo.FileName, stream),
            Folder = "ecommerce-productos",
            Transformation = new Transformation().Quality("auto").FetchFormat("auto")
        };

        var uploadResult = await _cloudinary.UploadAsync(uploadParams);
        if (uploadResult.Error != null)
            throw new ReglaNegocioException($"Error de Cloudinary: {uploadResult.Error.Message}");

        producto.ImagenUrl = uploadResult.SecureUrl.ToString();
        await _productos.GuardarAsync();
        return producto.ImagenUrl;
    }

    private async Task ValidarAsync(ProductoGuardarDto dto, int? id)
    {
        if (await _productos.ExisteSkuAsync(dto.Sku.Trim().ToUpper(), id))
            throw new ReglaNegocioException("Ya existe un producto con ese SKU.");
        if (await _categorias.ObtenerAsync(dto.CategoriaId) == null)
            throw new ReglaNegocioException("La categoría elegida no existe.");
    }
}
