// DTOs y Modelos mapeados directamente desde Ecommerce.Api / Ecommerce.Web

export enum EstadoPedido {
  Pendiente = 0,
  Pagado = 1,
  Enviado = 2,
  Entregado = 3,
  Cancelado = 4
}

export enum MetodoPago {
  TarjetaSimulada = 0,
  Transferencia = 1
}

export enum MetodoEnvio {
  RetiroEnLocal = 0,
  Estandar = 1,
  Express = 2
}

export enum TipoMovimiento {
  Ingreso = 0,
  Ajuste = 1,
  Venta = 2,
  Devolucion = 3
}

export enum TipoDescuento {
  Porcentaje = 0,
  MontoFijo = 1
}

// Auth
export interface LoginModel {
  email: string;
  password: string;
}

export interface RegistroModel {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
}

export interface UsuarioDto {
  id: string;
  email: string;
  nombre: string;
  apellido: string;
  roles: string[];
}

export interface TokenRespuesta {
  accessToken: string;
  expiresIn: number;
}

// Catálogo & Productos
export interface CategoriaDto {
  id: number;
  nombre: string;
}

export interface CategoriaGuardarDto {
  nombre: string;
}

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

export interface ProductoGuardarDto {
  sku: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoriaId: number;
  activo: boolean;
  stockInicial?: number;
}

export interface FiltroProductos {
  texto?: string;
  categoriaId?: number;
  precioMin?: number;
  precioMax?: number;
  pagina: number;
  tamanioPagina: number;
}

export interface PaginaDto<T> {
  items: T[];
  total: number;
  pagina: number;
  tamanioPagina: number;
  totalPaginas: number;
}

// Carrito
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

export interface CarritoDto {
  items: CarritoItemDto[];
  total: number;
}

// Perfil & Dirección
export interface PerfilDto {
  nombre: string;
  apellido: string;
  email: string;
}

export interface DireccionDto {
  id: number;
  calle: string;
  numero: string;
  ciudad: string;
  departamento: string;
  codigoPostal: string;
}

// Checkout & Pedidos
export interface CheckoutModel {
  direccionId: number;
  metodoEnvio: MetodoEnvio;
  metodoPago: MetodoPago;
  codigoCupon?: string | null;
}

export interface ResumenCompraDto {
  subtotal: number;
  descuento: number;
  costoEnvio: number;
  total: number;
  codigoCupon?: string | null;
}

export interface PedidoCreadoDto {
  pedidoId: number;
}

export interface PedidoResumenDto {
  id: number;
  fecha: string;
  estado: EstadoPedido;
  total: number;
  clienteEmail: string;
}

export interface ItemPedidoDto {
  productoId: number;
  nombreProducto: string;
  precioUnitario: number;
  cantidad: number;
  subtotal: number;
}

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

export interface EnvioEditarModel {
  numeroSeguimiento?: string | null;
  fechaEstimada: string;
}

// Reseñas
export interface ResenaDto {
  usuario: string;
  calificacion: number;
  comentario: string;
  fecha: string;
}

export interface ResenasProductoDto {
  promedio: number;
  cantidad: number;
  items: ResenaDto[];
  puedeResenar: boolean;
}

export interface NuevaResenaModel {
  calificacion: number;
  comentario: string;
}

// Cupones
export interface UsoCuponDto {
  pedidoId: number;
  usuarioEmail: string;
  fecha: string;
  liberado: boolean;
}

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
export interface NuevoMovimientoModel {
  tipo: TipoMovimiento;
  cantidad: number;
  motivo?: string | null;
}

export interface MovimientoDto {
  id: number;
  tipo: TipoMovimiento;
  cantidad: number;
  stockResultante: number;
  fecha: string;
  motivo?: string | null;
  pedidoId?: number | null;
}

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
