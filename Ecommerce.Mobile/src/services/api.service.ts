// Cliente HTTP centralizado para comunicarse con la API de Ecommerce.

import { File } from 'expo-file-system';
import {
  LoginModel,
  RegistroModel,
  TokenRespuesta,
  UsuarioDto,
  ProductoDto,
  FiltroProductos,
  PaginaDto,
  CategoriaDto,
  CarritoDto,
  PerfilDto,
  DireccionDto,
  CheckoutModel,
  ResumenCompraDto,
  PedidoCreadoDto,
  PedidoResumenDto,
  PedidoDto,
  ResenasProductoDto,
  NuevaResenaModel,
  EstadoPedido,
  CuponDto,
  EstadisticasDto,
  MovimientoDto,
  NuevoMovimientoModel,
  ProductoGuardarDto,
  EnvioEditarModel,
  CategoriaGuardarDto,
  CuponGuardarDto
} from '../types/api.types';

// Configuración de URL base de la API.
// Conexión directa a la IP de la PC en la red local Wi-Fi:
// URL base usada por todas las peticiones HTTP a la API.
export const BASE_URL = 'http://192.168.1.23:5001';

// Error tipado que conserva mensaje y código HTTP.
export class ApiError extends Error {
  // Constructor: inicializa los datos del error.
  constructor(public message: string, public statusCode?: number) {
    super(message);
  }
}

// Token Bearer vigente usado en las solicitudes autenticadas.
let authToken: string | null = null;

// Actualiza el token Bearer usado por las próximas peticiones.
export const setAuthToken = (token: string | null) => {
  authToken = token;
};

// Centraliza peticiones HTTP, autenticación, respuestas y errores.
async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  // Construye las cabeceras comunes de todas las solicitudes.
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Bypass-Tunnel-Reminder': 'true',
    ...(options.headers as Record<string, string>),
  };

  // Añade el token Bearer solo cuando existe una sesión activa.
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  // Bloque protegido: intenta la operación y controla cualquier error.
  try {
    // Realiza la petición HTTP hacia la API.
    const response = await fetch(`${BASE_URL}/${endpoint.replace(/^\//, '')}`, {
      ...options,
      headers,
    });

    // Convierte respuestas HTTP con error en ApiError para la interfaz.
    if (!response.ok) {
      if (response.status === 403) {
        throw new ApiError('No tenés permiso para hacer esto.', 403);
      }
      if (response.status === 401) {
        throw new ApiError('Tenés que iniciar sesión.', 401);
      }

      // Bloque protegido: intenta la operación y controla cualquier error.
      try {
        const errorJson = await response.json();
        if (errorJson.mensaje) {
          throw new ApiError(errorJson.mensaje, response.status);
        }
        if (errorJson.errors) {
          const msg = Object.values(errorJson.errors).flat().join(' ');
          throw new ApiError(msg, response.status);
        }
      } catch (e) {
        if (e instanceof ApiError) throw e;
      }
      throw new ApiError(`Error inesperado (${response.status}).`, response.status);
    }

    // Una respuesta sin contenido se representa como objeto vacío.
    if (response.status === 204) {
      return {} as T;
    }

    return await response.json();
  } catch (err: any) {
    // Conserva ApiError y transforma otros fallos en error de conexión.
    if (err instanceof ApiError) throw err;
    throw new ApiError(err.message || 'Error de conexión con la API.');
  }
}

// Construye una URL con parámetros opcionales codificados.
function conQuery(url: string, params: Record<string, any>): string {
  const partes: string[] = [];
  for (const key of Object.keys(params)) {
    const val = params[key];
    if (val !== undefined && val !== null && val !== '') {
      partes.push(`${key}=${encodeURIComponent(val)}`);
    }
  }
  return partes.length ? `${url}?${partes.join('&')}` : url;
}

export const apiService = {
  // Auth
  // Inicia sesión y obtiene el token y el usuario actual.
  login: async (modelo: LoginModel): Promise<{ token: TokenRespuesta; usuario: UsuarioDto }> => {
    const token = await apiFetch<TokenRespuesta>('api/auth/login', {
      method: 'POST',
      body: JSON.stringify(modelo),
    });
    setAuthToken(token.accessToken);
    const usuario = await apiFetch<UsuarioDto>('api/auth/yo');
    return { token, usuario };
  },

  // Registra un usuario y luego inicia sesión automáticamente.
  registro: async (modelo: RegistroModel): Promise<{ token: TokenRespuesta; usuario: UsuarioDto }> => {
    await apiFetch('api/auth/registro', {
      method: 'POST',
      body: JSON.stringify(modelo),
    });
    return apiService.login({ email: modelo.email, password: modelo.password });
  },

  // Consulta los datos del usuario autenticado.
  obtenerUsuarioActual: (): Promise<UsuarioDto> => apiFetch<UsuarioDto>('api/auth/yo'),

  // Catálogo & Productos
  // Consulta productos públicos o administrativos con filtros.
  listarProductos: (filtro: FiltroProductos, admin = false): Promise<PaginaDto<ProductoDto>> => {
    const endpoint = admin ? 'api/productos/admin' : 'api/productos';
    return apiFetch<PaginaDto<ProductoDto>>(
      conQuery(endpoint, {
        texto: filtro.texto,
        categoriaId: filtro.categoriaId,
        precioMin: filtro.precioMin,
        precioMax: filtro.precioMax,
        pagina: filtro.pagina,
        tamanioPagina: filtro.tamanioPagina,
      })
    );
  },

  // Consulta el detalle de un producto público o administrativo.
  obtenerProducto: (id: number, admin = false): Promise<ProductoDto> => {
    return apiFetch<ProductoDto>(admin ? `api/productos/admin/${id}` : `api/productos/${id}`);
  },

  // Consulta las categorías disponibles.
  listarCategorias: (): Promise<CategoriaDto[]> => apiFetch<CategoriaDto[]>('api/categorias'),

  // Carrito
  // Consulta el carrito actual del usuario.
  obtenerCarrito: (): Promise<CarritoDto> => apiFetch<CarritoDto>('api/carrito'),
  // Agrega una cantidad de producto al carrito.
  agregarAlCarrito: (productoId: number, cantidad: number): Promise<void> =>
    apiFetch('api/carrito/items', {
      method: 'POST',
      body: JSON.stringify({ productoId, cantidad }),
    }),
  // Actualiza la cantidad de un producto del carrito.
  actualizarCantidadCarrito: (productoId: number, cantidad: number): Promise<void> =>
    apiFetch(`api/carrito/items/${productoId}`, {
      method: 'PUT',
      body: JSON.stringify({ cantidad }),
    }),
  // Elimina un producto del carrito.
  eliminarDelCarrito: (productoId: number): Promise<void> =>
    apiFetch(`api/carrito/items/${productoId}`, { method: 'DELETE' }),

  // Checkout & Pedidos
  // Calcula los importes finales antes de confirmar.
  calcularResumenCheckout: (modelo: CheckoutModel): Promise<ResumenCompraDto> =>
    apiFetch<ResumenCompraDto>('api/checkout/resumen', {
      method: 'POST',
      body: JSON.stringify(modelo),
    }),
  // Confirma el pedido y devuelve su identificador.
  confirmarCheckout: (modelo: CheckoutModel): Promise<PedidoCreadoDto> =>
    apiFetch<PedidoCreadoDto>('api/checkout/confirmar', {
      method: 'POST',
      body: JSON.stringify(modelo),
    }),
  // Consulta el historial paginado de pedidos del usuario.
  misPedidos: (pagina = 1): Promise<PaginaDto<PedidoResumenDto>> =>
    apiFetch<PaginaDto<PedidoResumenDto>>(conQuery('api/pedidos', { pagina })),
  // Consulta el detalle completo de un pedido.
  obtenerPedido: (id: number): Promise<PedidoDto> => apiFetch<PedidoDto>(`api/pedidos/${id}`),
  // Solicita la cancelación del pedido indicado.
  cancelarPedido: (id: number): Promise<void> =>
    apiFetch(`api/pedidos/${id}/cancelar`, { method: 'POST' }),

  // Perfil & Direcciones
  // Consulta el perfil del usuario autenticado.
  obtenerPerfil: (): Promise<PerfilDto> => apiFetch<PerfilDto>('api/perfil'),
  // Actualiza los datos personales del usuario.
  actualizarPerfil: (perfil: PerfilDto): Promise<void> =>
    apiFetch('api/perfil', { method: 'PUT', body: JSON.stringify(perfil) }),
  // Consulta las direcciones guardadas del usuario.
  listarDirecciones: (): Promise<DireccionDto[]> => apiFetch<DireccionDto[]>('api/perfil/direcciones'),
  // Crea una dirección para el usuario.
  crearDireccion: (dir: Omit<DireccionDto, 'id'>): Promise<void> =>
    apiFetch('api/perfil/direcciones', { method: 'POST', body: JSON.stringify(dir) }),
  // Elimina una dirección guardada.
  eliminarDireccion: (id: number): Promise<void> =>
    apiFetch(`api/perfil/direcciones/${id}`, { method: 'DELETE' }),

  // Reseñas
  // Consulta reseñas y promedio de un producto.
  listarResenasProducto: (productoId: number): Promise<ResenasProductoDto> =>
    apiFetch<ResenasProductoDto>(`api/productos/${productoId}/resenas`),
  // Envía una reseña para el producto indicado.
  crearResenaProducto: (productoId: number, resena: NuevaResenaModel): Promise<void> =>
    apiFetch(`api/productos/${productoId}/resenas`, {
      method: 'POST',
      body: JSON.stringify(resena),
    }),

  // Admin
  // Consulta pedidos administrativos con filtro opcional.
  todosLosPedidosAdmin: (estado?: EstadoPedido, pagina = 1): Promise<PaginaDto<PedidoResumenDto>> =>
    apiFetch<PaginaDto<PedidoResumenDto>>(
      conQuery('api/pedidos/admin', { estado, pagina })
    ),
  // Actualiza el estado administrativo de un pedido.
  cambiarEstadoPedidoAdmin: (id: number, nuevoEstado: EstadoPedido, numeroSeguimiento?: string): Promise<void> =>
    apiFetch(`api/pedidos/${id}/estado`, {
      method: 'PUT',
      body: JSON.stringify({ nuevoEstado, numeroSeguimiento }),
    }),
  // Actualiza seguimiento y fecha estimada del envío.
  editarEnvioPedidoAdmin: (id: number, dto: EnvioEditarModel): Promise<void> =>
    apiFetch(`api/pedidos/${id}/envio`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    }),
  // Consulta todos los cupones administrativos.
  listarCuponesAdmin: (): Promise<CuponDto[]> => apiFetch<CuponDto[]>('api/cupones'),
  // Consulta un cupón y su historial de usos.
  obtenerCuponAdmin: (id: number): Promise<CuponDto> => apiFetch<CuponDto>(`api/cupones/${id}`),
  // Crea un cupón nuevo.
  crearCuponAdmin: (dto: CuponGuardarDto): Promise<CuponDto> =>
    apiFetch<CuponDto>('api/cupones', {
      method: 'POST',
      body: JSON.stringify(dto),
    }),
  // Actualiza los datos de un cupón.
  editarCuponAdmin: (id: number, dto: CuponGuardarDto): Promise<void> =>
    apiFetch(`api/cupones/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    }),
  // Elimina el cupón indicado.
  eliminarCuponAdmin: (id: number): Promise<void> =>
    apiFetch(`api/cupones/${id}`, { method: 'DELETE' }),

  // Crea una categoría administrativa.
  crearCategoriaAdmin: (dto: CategoriaGuardarDto): Promise<CategoriaDto> =>
    apiFetch<CategoriaDto>('api/categorias', {
      method: 'POST',
      body: JSON.stringify(dto),
    }),
  // Actualiza una categoría administrativa.
  editarCategoriaAdmin: (id: number, dto: CategoriaGuardarDto): Promise<void> =>
    apiFetch(`api/categorias/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    }),
  // Elimina una categoría administrativa.
  eliminarCategoriaAdmin: (id: number): Promise<void> =>
    apiFetch(`api/categorias/${id}`, { method: 'DELETE' }),
  // Consulta estadísticas dentro del rango indicado.
  obtenerEstadisticasAdmin: (desde?: string, hasta?: string): Promise<EstadisticasDto> =>
    apiFetch<EstadisticasDto>(conQuery('api/estadisticas', { desde, hasta })),
  // Crea un producto administrativo.
  crearProductoAdmin: (dto: ProductoGuardarDto): Promise<ProductoDto> =>
    apiFetch<ProductoDto>('api/productos', {
      method: 'POST',
      body: JSON.stringify(dto),
    }),
  // Actualiza un producto administrativo.
  editarProductoAdmin: (id: number, dto: ProductoGuardarDto): Promise<void> =>
    apiFetch(`api/productos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    }),
  // Desactiva el producto indicado.
  desactivarProductoAdmin: (id: number): Promise<void> =>
    apiFetch(`api/productos/${id}`, { method: 'DELETE' }),
  // Consulta el historial de stock de un producto.
  listarMovimientosStockAdmin: (productoId: number): Promise<MovimientoDto[]> =>
    apiFetch<MovimientoDto[]>(`api/productos/${productoId}/movimientos`),
  // Registra un movimiento de stock administrativo.
  registrarMovimientoStockAdmin: (productoId: number, dto: NuevoMovimientoModel): Promise<void> =>
    apiFetch(`api/productos/${productoId}/movimientos`, {
      method: 'POST',
      body: JSON.stringify(dto),
    }),
  // Sube una imagen mediante multipart/form-data.
  subirImagenProductoAdmin: async (productoId: number, photoUri: string): Promise<string> => {
    // Prepara el archivo de imagen como multipart/form-data.
    const formData = new FormData();
    const photoFile = new File(photoUri);
    formData.append('archivo', photoFile);

    // La subida usa cabeceras específicas porque el cuerpo es FormData.
    const headers: Record<string, string> = {
      'Bypass-Tunnel-Reminder': 'true',
    };
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    // Realiza la petición HTTP hacia la API.
    const response = await fetch(`${BASE_URL}/api/productos/${productoId}/imagen`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      // Bloque protegido: intenta la operación y controla cualquier error.
      try {
        const errorJson = await response.json();
        throw new ApiError(errorJson.mensaje || 'Error al subir la imagen', response.status);
      } catch (e) {
        if (e instanceof ApiError) throw e;
        throw new ApiError(`Error al subir imagen (${response.status})`, response.status);
      }
    }

    return await response.text();
  },
};
