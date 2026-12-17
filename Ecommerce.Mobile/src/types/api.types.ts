// Contratos TypeScript que representan DTOs y modelos enviados o recibidos por la API.

// DTOs y Modelos mapeados directamente desde Ecommerce.Api / Ecommerce.Web

// Enumera los valores posibles de EstadoPedido.
export enum EstadoPedido {
  // Pedido creado y pendiente de pago.
  Pendiente = 0,
  // Pedido pagado y listo para preparación.
  Pagado = 1,
  // Pedido despachado con envío en curso.
  Enviado = 2,
  // Pedido recibido por el cliente.
  Entregado = 3,
  // Pedido cancelado.
  Cancelado = 4
}

// Enumera los valores posibles de MetodoPago.
export enum MetodoPago {
  // Pago simulado realizado con tarjeta.
  TarjetaSimulada = 0,
  // Pago pendiente mediante transferencia.
  Transferencia = 1
}

// Enumera los valores posibles de MetodoEnvio.
export enum MetodoEnvio {
  // Retiro directo en el local.
  RetiroEnLocal = 0,
  // Envío estándar con costo normal.
  Estandar = 1,
  // Envío express con costo mayor.
  Express = 2
}

// Enumera los valores posibles de TipoMovimiento.
export enum TipoMovimiento {
  // Entrada de unidades al stock.
  Ingreso = 0,
  // Corrección manual del stock.
  Ajuste = 1,
  // Salida de unidades por una venta.
  Venta = 2,
  // Reingreso de unidades por devolución.
  Devolucion = 3
}

// Enumera los valores posibles de TipoDescuento.
export enum TipoDescuento {
  // Descuento expresado como porcentaje.
  Porcentaje = 0,
  // Descuento expresado como monto fijo.
  MontoFijo = 1
}

// Auth
// Modelo enviado a la API: representa Login.
export interface LoginModel {
  email: string;
  password: string;
}

// Modelo enviado a la API: representa Registro.
export interface RegistroModel {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
}

// DTO recibido desde la API: representa Usuario.
export interface UsuarioDto {
  id: string;
  email: string;
  nombre: string;
  apellido: string;
  roles: string[];
}

// Define la estructura TypeScript de TokenRespuesta.
export interface TokenRespuesta {
  accessToken: string;
  expiresIn: number;
}

// Catálogo & Productos
// DTO recibido desde la API: representa Categoria.
export interface CategoriaDto {
  id: number;
  nombre: string;
}

// DTO recibido desde la API: representa CategoriaGuardar.
export interface CategoriaGuardarDto {
  nombre: string;
}

// DTO recibido desde la API: representa Producto.
export interface ProductoDto {
  id: number;
  sku: string;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  activo: boolean;
  imagenUrl?: string | null;
  categoriaId: number;
  categoria: string;
}

// DTO recibido desde la API: representa ProductoGuardar.
export interface ProductoGuardarDto {
  sku: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoriaId: number;
  activo: boolean;
  stockInicial?: number;
}

// Define la estructura TypeScript de FiltroProductos.
export interface FiltroProductos {
  texto?: string;
  categoriaId?: number;
  precioMin?: number;
  precioMax?: number;
  pagina: number;
  tamanioPagina: number;
}

// DTO recibido desde la API: representa Pagina.
export interface PaginaDto<T> {
  items: T[];
  total: number;
  pagina: number;
  tamanioPagina: number;
  totalPaginas: number;
}

// Carrito
// DTO recibido desde la API: representa CarritoItem.
export interface CarritoItemDto {
  productoId: number;
  nombre: string;
  imagenUrl?: string | null;
  precioUnitario: number;
  cantidad: number;
  subtotal: number;
  stockDisponible: number;
  activo: boolean;
}

// DTO recibido desde la API: representa Carrito.
export interface CarritoDto {
  items: CarritoItemDto[];
  total: number;
}

// Perfil & Dirección
// DTO recibido desde la API: representa Perfil.
export interface PerfilDto {
  nombre: string;
  apellido: string;
  email: string;
}

// DTO recibido desde la API: representa Direccion.
export interface DireccionDto {
  id: number;
  calle: string;
  numero: string;
  ciudad: string;
  departamento: string;
  codigoPostal: string;
}

// Checkout & Pedidos
// Modelo enviado a la API: representa Checkout.
export interface CheckoutModel {
  direccionId: number;
  metodoEnvio: MetodoEnvio;
  metodoPago: MetodoPago;
  codigoCupon?: string | null;
}

// DTO recibido desde la API: representa ResumenCompra.
export interface ResumenCompraDto {
  subtotal: number;
  descuento: number;
  costoEnvio: number;
  total: number;
  codigoCupon?: string | null;
}

// DTO recibido desde la API: representa PedidoCreado.
export interface PedidoCreadoDto {
  pedidoId: number;
}

// DTO recibido desde la API: representa PedidoResumen.
export interface PedidoResumenDto {
  id: number;
  fecha: string;
  estado: EstadoPedido;
  total: number;
  clienteEmail: string;
}

// DTO recibido desde la API: representa ItemPedido.
export interface ItemPedidoDto {
  productoId: number;
  nombreProducto: string;
  precioUnitario: number;
  cantidad: number;
  subtotal: number;
}

// DTO recibido desde la API: representa Pedido.
export interface PedidoDto {
  id: number;
  fecha: string;
  estado: EstadoPedido;
  metodoPago: MetodoPago;
  clienteEmail: string;
  clienteNombre: string;
  subtotal: number;
  descuento: number;
  costoEnvio: number;
  total: number;
  codigoCupon?: string | null;
  direccion: string;
  metodoEnvio: MetodoEnvio;
  numeroSeguimiento?: string | null;
  fechaEstimada: string;
  items: ItemPedidoDto[];
}

// Modelo enviado a la API: representa EnvioEditar.
export interface EnvioEditarModel {
  numeroSeguimiento?: string | null;
  fechaEstimada: string;
}

// Reseñas
// DTO recibido desde la API: representa Resena.
export interface ResenaDto {
  usuario: string;
  calificacion: number;
  comentario: string;
  fecha: string;
}

// DTO recibido desde la API: representa ResenasProducto.
export interface ResenasProductoDto {
  promedio: number;
  cantidad: number;
  items: ResenaDto[];
  puedeResenar: boolean;
}

// Modelo enviado a la API: representa NuevaResena.
export interface NuevaResenaModel {
  calificacion: number;
  comentario: string;
}

// Cupones
// DTO recibido desde la API: representa UsoCupon.
export interface UsoCuponDto {
  pedidoId: number;
  usuarioEmail: string;
  fecha: string;
  liberado: boolean;
}

// DTO recibido desde la API: representa Cupon.
export interface CuponDto {
  id: number;
  codigo: string;
  tipo: TipoDescuento;
  valor: number;
  montoMinimo: number;
  fechaVencimiento: string;
  usosMaximos: number;
  usosActuales: number;
  activo: boolean;
  usos?: UsoCuponDto[];
}

// DTO recibido desde la API: representa CuponGuardar.
export interface CuponGuardarDto {
  codigo: string;
  tipo: TipoDescuento;
  valor: number;
  montoMinimo: number;
  fechaVencimiento: string;
  usosMaximos: number;
  activo: boolean;
}

// Movimientos & Estadísticas
// Modelo enviado a la API: representa NuevoMovimiento.
export interface NuevoMovimientoModel {
  tipo: TipoMovimiento;
  cantidad: number;
  motivo?: string | null;
}

// DTO recibido desde la API: representa Movimiento.
export interface MovimientoDto {
  id: number;
  tipo: TipoMovimiento;
  cantidad: number;
  stockResultante: number;
  fecha: string;
  motivo?: string | null;
  pedidoId?: number | null;
}

// DTO recibido desde la API: representa Estadisticas.
export interface EstadisticasDto {
  desde: string;
  hasta: string;
  cantidadPedidos: number;
  totalVendido: number;
  ticketPromedio: number;
  pedidosCancelados: number;
  montoCancelado: number;
  ventasPorDia: { etiqueta: string; valor: number }[];
  ingresosPorMes: { etiqueta: string; valor: number }[];
  ingresosPorCategoria: { etiqueta: string; valor: number }[];
  masVendidos: { nombre: string; unidades: number; total: number }[];
}
