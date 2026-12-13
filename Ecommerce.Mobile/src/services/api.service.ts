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
export const BASE_URL = 'http://192.168.0.135:5001';

export class ApiError extends Error {
  constructor(public message: string, public statusCode?: number) {
    super(message);
  }
}

let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Bypass-Tunnel-Reminder': 'true',
    ...(options.headers as Record<string, string>),
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  try {
    const response = await fetch(`${BASE_URL}/${endpoint.replace(/^\//, '')}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      if (response.status === 403) {
        throw new ApiError('No tenés permiso para hacer esto.', 403);
      }
      if (response.status === 401) {
        throw new ApiError('Tenés que iniciar sesión.', 401);
      }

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

    if (response.status === 204) {
      return {} as T;
    }

    return await response.json();
  } catch (err: any) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(err.message || 'Error de conexión con la API.');
  }
}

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
  login: async (modelo: LoginModel): Promise<{ token: TokenRespuesta; usuario: UsuarioDto }> => {
    const token = await apiFetch<TokenRespuesta>('api/auth/login', {
      method: 'POST',
      body: JSON.stringify(modelo),
    });
    setAuthToken(token.accessToken);
    const usuario = await apiFetch<UsuarioDto>('api/auth/yo');
    return { token, usuario };
  },

  registro: async (modelo: RegistroModel): Promise<{ token: TokenRespuesta; usuario: UsuarioDto }> => {
    await apiFetch('api/auth/registro', {
      method: 'POST',
      body: JSON.stringify(modelo),
    });
    return apiService.login({ email: modelo.email, password: modelo.password });
  },

  obtenerUsuarioActual: (): Promise<UsuarioDto> => apiFetch<UsuarioDto>('api/auth/yo'),

  // Catálogo & Productos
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

  obtenerProducto: (id: number, admin = false): Promise<ProductoDto> => {
    return apiFetch<ProductoDto>(admin ? `api/productos/admin/${id}` : `api/productos/${id}`);
  },

  listarCategorias: (): Promise<CategoriaDto[]> => apiFetch<CategoriaDto[]>('api/categorias'),

  // Carrito
  obtenerCarrito: (): Promise<CarritoDto> => apiFetch<CarritoDto>('api/carrito'),
  agregarAlCarrito: (productoId: number, cantidad: number): Promise<void> =>
    apiFetch('api/carrito/items', {
      method: 'POST',
      body: JSON.stringify({ productoId, cantidad }),
    }),
  actualizarCantidadCarrito: (productoId: number, cantidad: number): Promise<void> =>
    apiFetch(`api/carrito/items/${productoId}`, {
      method: 'PUT',
      body: JSON.stringify({ cantidad }),
    }),
  eliminarDelCarrito: (productoId: number): Promise<void> =>
    apiFetch(`api/carrito/items/${productoId}`, { method: 'DELETE' }),

  // Checkout & Pedidos
  calcularResumenCheckout: (modelo: CheckoutModel): Promise<ResumenCompraDto> =>
    apiFetch<ResumenCompraDto>('api/checkout/resumen', {
      method: 'POST',
      body: JSON.stringify(modelo),
    }),
  confirmarCheckout: (modelo: CheckoutModel): Promise<PedidoCreadoDto> =>
    apiFetch<PedidoCreadoDto>('api/checkout/confirmar', {
      method: 'POST',
      body: JSON.stringify(modelo),
    }),
  misPedidos: (pagina = 1): Promise<PaginaDto<PedidoResumenDto>> =>
    apiFetch<PaginaDto<PedidoResumenDto>>(conQuery('api/pedidos', { pagina })),
  obtenerPedido: (id: number): Promise<PedidoDto> => apiFetch<PedidoDto>(`api/pedidos/${id}`),
  cancelarPedido: (id: number): Promise<void> =>
    apiFetch(`api/pedidos/${id}/cancelar`, { method: 'POST' }),

  // Perfil & Direcciones
  obtenerPerfil: (): Promise<PerfilDto> => apiFetch<PerfilDto>('api/perfil'),
  actualizarPerfil: (perfil: PerfilDto): Promise<void> =>
    apiFetch('api/perfil', { method: 'PUT', body: JSON.stringify(perfil) }),
  listarDirecciones: (): Promise<DireccionDto[]> => apiFetch<DireccionDto[]>('api/perfil/direcciones'),
  crearDireccion: (dir: Omit<DireccionDto, 'id'>): Promise<void> =>
    apiFetch('api/perfil/direcciones', { method: 'POST', body: JSON.stringify(dir) }),
  eliminarDireccion: (id: number): Promise<void> =>
    apiFetch(`api/perfil/direcciones/${id}`, { method: 'DELETE' }),

  // Reseñas
  listarResenasProducto: (productoId: number): Promise<ResenasProductoDto> =>
    apiFetch<ResenasProductoDto>(`api/productos/${productoId}/resenas`),
  crearResenaProducto: (productoId: number, resena: NuevaResenaModel): Promise<void> =>
    apiFetch(`api/productos/${productoId}/resenas`, {
      method: 'POST',
      body: JSON.stringify(resena),
    }),

  // Admin
  todosLosPedidosAdmin: (estado?: EstadoPedido, pagina = 1): Promise<PaginaDto<PedidoResumenDto>> =>
    apiFetch<PaginaDto<PedidoResumenDto>>(
      conQuery('api/pedidos/admin', { estado, pagina })
    ),
  cambiarEstadoPedidoAdmin: (id: number, nuevoEstado: EstadoPedido, numeroSeguimiento?: string): Promise<void> =>
    apiFetch(`api/pedidos/${id}/estado`, {
      method: 'PUT',
      body: JSON.stringify({ nuevoEstado, numeroSeguimiento }),
    }),
  editarEnvioPedidoAdmin: (id: number, dto: EnvioEditarModel): Promise<void> =>
    apiFetch(`api/pedidos/${id}/envio`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    }),
  listarCuponesAdmin: (): Promise<CuponDto[]> => apiFetch<CuponDto[]>('api/cupones'),
  obtenerCuponAdmin: (id: number): Promise<CuponDto> => apiFetch<CuponDto>(`api/cupones/${id}`),
  crearCuponAdmin: (dto: CuponGuardarDto): Promise<CuponDto> =>
    apiFetch<CuponDto>('api/cupones', {
      method: 'POST',
      body: JSON.stringify(dto),
    }),
  editarCuponAdmin: (id: number, dto: CuponGuardarDto): Promise<void> =>
    apiFetch(`api/cupones/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    }),
  eliminarCuponAdmin: (id: number): Promise<void> =>
    apiFetch(`api/cupones/${id}`, { method: 'DELETE' }),

  crearCategoriaAdmin: (dto: CategoriaGuardarDto): Promise<CategoriaDto> =>
    apiFetch<CategoriaDto>('api/categorias', {
      method: 'POST',
      body: JSON.stringify(dto),
    }),
  editarCategoriaAdmin: (id: number, dto: CategoriaGuardarDto): Promise<void> =>
    apiFetch(`api/categorias/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    }),
  eliminarCategoriaAdmin: (id: number): Promise<void> =>
    apiFetch(`api/categorias/${id}`, { method: 'DELETE' }),
  obtenerEstadisticasAdmin: (desde?: string, hasta?: string): Promise<EstadisticasDto> =>
    apiFetch<EstadisticasDto>(conQuery('api/estadisticas', { desde, hasta })),
  crearProductoAdmin: (dto: ProductoGuardarDto): Promise<ProductoDto> =>
    apiFetch<ProductoDto>('api/productos', {
      method: 'POST',
      body: JSON.stringify(dto),
    }),
  editarProductoAdmin: (id: number, dto: ProductoGuardarDto): Promise<void> =>
    apiFetch(`api/productos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    }),
  desactivarProductoAdmin: (id: number): Promise<void> =>
    apiFetch(`api/productos/${id}`, { method: 'DELETE' }),
  listarMovimientosStockAdmin: (productoId: number): Promise<MovimientoDto[]> =>
    apiFetch<MovimientoDto[]>(`api/productos/${productoId}/movimientos`),
  registrarMovimientoStockAdmin: (productoId: number, dto: NuevoMovimientoModel): Promise<void> =>
    apiFetch(`api/productos/${productoId}/movimientos`, {
      method: 'POST',
      body: JSON.stringify(dto),
    }),
  subirImagenProductoAdmin: async (productoId: number, photoUri: string): Promise<string> => {
    const formData = new FormData();
    const photoFile = new File(photoUri);
    formData.append('archivo', photoFile);

    const headers: Record<string, string> = {
      'Bypass-Tunnel-Reminder': 'true',
    };
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    const response = await fetch(`${BASE_URL}/api/productos/${productoId}/imagen`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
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
