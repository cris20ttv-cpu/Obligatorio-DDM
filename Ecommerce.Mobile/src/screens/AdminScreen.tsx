// Pantalla administrativa con estadísticas, categorías, cupones y pedidos.

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { apiService } from '../services/api.service';
import {
  EstadisticasDto,
  CuponDto,
  PedidoResumenDto,
  ProductoDto,
  EstadoPedido,
  CategoriaDto,
  TipoDescuento,
  CuponGuardarDto,
} from '../types/api.types';

// Contrato de propiedades recibidas por el componente AdminScreen.
interface AdminScreenProps {
  onNavigate: (pantalla: string, params?: any) => void;
}

// Pantalla administrativa: reúne datos y acciones de gestión.
export const AdminScreen: React.FC<AdminScreenProps> = ({ onNavigate }) => {
  // Estado local: conserva tab, setTab y permite actualizarlo con su setter.
  const [tab, setTab] = useState<'estadisticas' | 'productos' | 'pedidos' | 'categorias' | 'cupones'>('estadisticas');
  // Estado local: conserva estadisticas, setEstadisticas y permite actualizarlo con su setter.
  const [estadisticas, setEstadisticas] = useState<EstadisticasDto | null>(null);
  // Estado local: conserva productosAdmin, setProductosAdmin y permite actualizarlo con su setter.
  const [productosAdmin, setProductosAdmin] = useState<ProductoDto[]>([]);
  // Estado local: conserva filtroEstado, setFiltroEstado y permite actualizarlo con su setter.
  const [filtroEstado, setFiltroEstado] = useState<EstadoPedido | undefined>(undefined);
  // Estado local: conserva pedidosAdmin, setPedidosAdmin y permite actualizarlo con su setter.
  const [pedidosAdmin, setPedidosAdmin] = useState<PedidoResumenDto[]>([]);
  // Estado local: conserva cupones, setCupones y permite actualizarlo con su setter.
  const [cupones, setCupones] = useState<CuponDto[]>([]);
  // Estado local: conserva categorias, setCategorias y permite actualizarlo con su setter.
  const [categorias, setCategorias] = useState<CategoriaDto[]>([]);
  // Estado local: conserva loading, setLoading y permite actualizarlo con su setter.
  const [loading, setLoading] = useState<boolean>(true);

  // Estados para CRUD de Categorías
  // Estado local: conserva catNombre, setCatNombre y permite actualizarlo con su setter.
  const [catNombre, setCatNombre] = useState('');
  // Estado local: conserva catEditandoId, setCatEditandoId y permite actualizarlo con su setter.
  const [catEditandoId, setCatEditandoId] = useState<number | null>(null);
  // Estado local: conserva guardandoCat, setGuardandoCat y permite actualizarlo con su setter.
  const [guardandoCat, setGuardandoCat] = useState(false);

  // Estados para CRUD de Cupones
  // Estado local: conserva modalCuponVisible, setModalCuponVisible y permite actualizarlo con su setter.
  const [modalCuponVisible, setModalCuponVisible] = useState(false);
  // Estado local: conserva cuponEditandoId, setCuponEditandoId y permite actualizarlo con su setter.
  const [cuponEditandoId, setCuponEditandoId] = useState<number | null>(null);
  // Estado local: conserva cupCodigo, setCupCodigo y permite actualizarlo con su setter.
  const [cupCodigo, setCupCodigo] = useState('');
  // Estado local: conserva cupTipo, setCupTipo y permite actualizarlo con su setter.
  const [cupTipo, setCupTipo] = useState<TipoDescuento>(TipoDescuento.Porcentaje);
  // Estado local: conserva cupValor, setCupValor y permite actualizarlo con su setter.
  const [cupValor, setCupValor] = useState('');
  // Estado local: conserva cupMontoMinimo, setCupMontoMinimo y permite actualizarlo con su setter.
  const [cupMontoMinimo, setCupMontoMinimo] = useState('0');
  // Estado local: conserva cupUsosMaximos, setCupUsosMaximos y permite actualizarlo con su setter.
  const [cupUsosMaximos, setCupUsosMaximos] = useState('1');
  // Estado local: conserva cupFechaVencimiento, setCupFechaVencimiento y permite actualizarlo con su setter.
  const [cupFechaVencimiento, setCupFechaVencimiento] = useState('');
  // Estado local: conserva cupActivo, setCupActivo y permite actualizarlo con su setter.
  const [cupActivo, setCupActivo] = useState(true);
  // Estado local: conserva guardandoCupon, setGuardandoCupon y permite actualizarlo con su setter.
  const [guardandoCupon, setGuardandoCupon] = useState(false);

  // Modal para ver usos de cupón
  // Estado local: conserva modalUsosVisible, setModalUsosVisible y permite actualizarlo con su setter.
  const [modalUsosVisible, setModalUsosVisible] = useState(false);
  // Estado local: conserva cuponDetalleUsos, setCuponDetalleUsos y permite actualizarlo con su setter.
  const [cuponDetalleUsos, setCuponDetalleUsos] = useState<CuponDto | null>(null);
  // Estado local: conserva cargandoUsos, setCargandoUsos y permite actualizarlo con su setter.
  const [cargandoUsos, setCargandoUsos] = useState(false);

  // Estados para Filtro de Estadísticas
  // Estado local: conserva filtroDesde, setFiltroDesde y permite actualizarlo con su setter.
  const [filtroDesde, setFiltroDesde] = useState('');
  // Estado local: conserva filtroHasta, setFiltroHasta y permite actualizarlo con su setter.
  const [filtroHasta, setFiltroHasta] = useState('');
  // Estado local: conserva cargandoEstadisticas, setCargandoEstadisticas y permite actualizarlo con su setter.
  const [cargandoEstadisticas, setCargandoEstadisticas] = useState(false);

  // Convierte una fecha escrita por el usuario a formato ISO aceptado por la API.
  const normalizarFecha = (str: string): string | undefined => {
    const s = str.trim();
    if (!s) return undefined;
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const partes = s.split('/');
    if (partes.length === 3) {
      return `${partes[2]}-${partes[1].padStart(2, '0')}-${partes[0].padStart(2, '0')}`;
    }
    return s;
  };

  // Convierte una fecha ISO a formato legible para la interfaz.
  const formatearFechaDisplay = (fechaIso: string): string => {
    if (!fechaIso) return '';
    const limpia = fechaIso.substring(0, 10);
    const partes = limpia.split('-');
    if (partes.length === 3) {
      return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }
    return limpia;
  };

  // Formatea un número como precio en pesos uruguayos.
  const formatearPrecioUY = (val: number): string => {
    return `$ ${val.toLocaleString('es-UY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Carga desde la API los datos necesarios para la pantalla actual.
  const cargarDatos = async () => {
    setLoading(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      if (tab === 'estadisticas') {
        const d = normalizarFecha(filtroDesde);
        const h = normalizarFecha(filtroHasta);
        const est = await apiService.obtenerEstadisticasAdmin(d, h);
        setEstadisticas(est);
        if (!filtroDesde && est.desde) {
          setFiltroDesde(formatearFechaDisplay(est.desde));
        }
        if (!filtroHasta && est.hasta) {
          setFiltroHasta(formatearFechaDisplay(est.hasta));
        }
      } else if (tab === 'productos') {
        const prods = await apiService.listarProductos({ pagina: 1, tamanioPagina: 50 }, true);
        setProductosAdmin(prods.items);
      } else if (tab === 'pedidos') {
        const peds = await apiService.todosLosPedidosAdmin(filtroEstado);
        setPedidosAdmin(peds.items);
      } else if (tab === 'categorias') {
        const cats = await apiService.listarCategorias();
        setCategorias(cats);
      } else if (tab === 'cupones') {
        const cups = await apiService.listarCuponesAdmin();
        setCupones(cups);
      }
    } catch (err: any) {
      console.log('Error admin:', err);
    } finally {
      setLoading(false);
    }
  };

  // Aplica las fechas seleccionadas y consulta nuevas estadísticas.
  const handleFiltrarEstadisticas = async () => {
    setCargandoEstadisticas(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      const d = normalizarFecha(filtroDesde);
      const h = normalizarFecha(filtroHasta);
      const est = await apiService.obtenerEstadisticasAdmin(d, h);
      setEstadisticas(est);
      if (est.desde) setFiltroDesde(formatearFechaDisplay(est.desde));
      if (est.hasta) setFiltroHasta(formatearFechaDisplay(est.hasta));
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudieron cargar las estadísticas.');
    } finally {
      setCargandoEstadisticas(false);
    }
  };

  // Construye el gráfico de barras a partir de los datos recibidos.
  const renderGraficoBarras = (datos: { etiqueta: string; valor: number }[]) => {
    if (!datos || datos.length === 0) {
      return <Text style={styles.emptySubText}>Sin datos en el período.</Text>;
    }
    const maximo = Math.max(...datos.map((d) => d.valor), 1);
    // Construye el contenido visual del gráfico.
    // Construye el contenido visual del gráfico.
    return (
      <View style={styles.chartList}>
        {datos.map((d, index) => {
          const ancho = maximo === 0 ? 0 : Math.min(100, Math.round((d.valor * 100) / maximo));
          return (
            <View key={index} style={styles.barItemContainer}>
              <View style={styles.barItemHeader}>
                <Text style={styles.barEtiqueta}>{d.etiqueta}</Text>
                <Text style={styles.barValor}>{formatearPrecioUY(d.valor)}</Text>
              </View>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${ancho}%` }]} />
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  // Funciones para Categorías
  // Valida y guarda una categoría nueva o existente.
  const handleGuardarCategoria = async () => {
    if (!catNombre.trim()) {
      Alert.alert('Validación', 'El nombre de la categoría es obligatorio.');
      return;
    }

    setGuardandoCat(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      if (catEditandoId === null) {
        await apiService.crearCategoriaAdmin({ nombre: catNombre.trim() });
        Alert.alert('Éxito', 'Categoría creada correctamente.');
      } else {
        await apiService.editarCategoriaAdmin(catEditandoId, { nombre: catNombre.trim() });
        Alert.alert('Éxito', 'Categoría modificada correctamente.');
      }
      setCatNombre('');
      setCatEditandoId(null);
      await cargarDatos();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo guardar la categoría.');
    } finally {
      setGuardandoCat(false);
    }
  };

  // Solicita confirmación y elimina la categoría seleccionada.
  const handleEliminarCategoria = (cat: CategoriaDto) => {
    Alert.alert(
      'Confirmar eliminación',
      `¿Deseas eliminar la categoría "${cat.nombre}"? (No se puede eliminar si contiene productos).`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            // Bloque protegido: intenta la operación y controla cualquier error.
            try {
              await apiService.eliminarCategoriaAdmin(cat.id);
              Alert.alert('Éxito', 'Categoría eliminada.');
              await cargarDatos();
            } catch (err: any) {
              Alert.alert('Error al eliminar', err.message || 'No se pudo eliminar la categoría.');
            }
          },
        },
      ]
    );
  };

  // Funciones para Cupones
  // Prepara el formulario vacío para crear un cupón.
  const handleAbrirModalCuponNuevo = () => {
    setCuponEditandoId(null);
    setCupCodigo('');
    setCupTipo(TipoDescuento.Porcentaje);
    setCupValor('');
    setCupMontoMinimo('0');
    setCupUsosMaximos('1');
    const futureDate = new Date();
    futureDate.setMonth(futureDate.getMonth() + 1);
    setCupFechaVencimiento(futureDate.toISOString().substring(0, 10));
    setCupActivo(true);
    setModalCuponVisible(true);
  };

  // Carga los datos del cupón seleccionado en el formulario.
  const handleAbrirModalCuponEditar = (cup: CuponDto) => {
    setCuponEditandoId(cup.id);
    setCupCodigo(cup.codigo);
    setCupTipo(cup.tipo);
    setCupValor(cup.valor.toString());
    setCupMontoMinimo(cup.montoMinimo.toString());
    setCupUsosMaximos(cup.usosMaximos.toString());
    setCupFechaVencimiento(cup.fechaVencimiento ? cup.fechaVencimiento.substring(0, 10) : '');
    setCupActivo(cup.activo);
    setModalCuponVisible(true);
  };

  // Valida los campos y crea o actualiza el cupón.
  const handleGuardarCupon = async () => {
    if (!cupCodigo.trim()) {
      Alert.alert('Validación', 'El código del cupón es obligatorio.');
      return;
    }
    const valNum = parseFloat(cupValor);
    if (isNaN(valNum) || valNum <= 0) {
      Alert.alert('Validación', 'El valor de descuento debe ser mayor a 0.');
      return;
    }
    const montoMin = parseFloat(cupMontoMinimo);
    if (isNaN(montoMin) || montoMin < 0) {
      Alert.alert('Validación', 'El monto mínimo no puede ser negativo.');
      return;
    }
    const usosMax = parseInt(cupUsosMaximos, 10);
    if (isNaN(usosMax) || usosMax < 1) {
      Alert.alert('Validación', 'Debe permitir al menos 1 uso.');
      return;
    }
    if (!cupFechaVencimiento.trim()) {
      Alert.alert('Validación', 'Ingresa la fecha de vencimiento (AAAA-MM-DD).');
      return;
    }

    const payload: CuponGuardarDto = {
      codigo: cupCodigo.trim().toUpperCase(),
      tipo: cupTipo,
      valor: valNum,
      montoMinimo: montoMin,
      fechaVencimiento: `${cupFechaVencimiento.trim()}T23:59:59`,
      usosMaximos: usosMax,
      activo: cupActivo,
    };

    setGuardandoCupon(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      if (cuponEditandoId === null) {
        await apiService.crearCuponAdmin(payload);
        Alert.alert('Éxito', 'Cupón creado correctamente.');
      } else {
        await apiService.editarCuponAdmin(cuponEditandoId, payload);
        Alert.alert('Éxito', 'Cupón actualizado correctamente.');
      }
      setModalCuponVisible(false);
      await cargarDatos();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo guardar el cupón.');
    } finally {
      setGuardandoCupon(false);
    }
  };

  // Solicita confirmación y elimina el cupón seleccionado.
  const handleEliminarCupon = (cup: CuponDto) => {
    Alert.alert(
      'Confirmar eliminación',
      `¿Deseas eliminar el cupón "${cup.codigo}"? (No se puede eliminar si ya fue utilizado en compras).`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            // Bloque protegido: intenta la operación y controla cualquier error.
            try {
              await apiService.eliminarCuponAdmin(cup.id);
              Alert.alert('Éxito', 'Cupón eliminado.');
              await cargarDatos();
            } catch (err: any) {
              Alert.alert('Error al eliminar', err.message || 'No se pudo eliminar el cupón.');
            }
          },
        },
      ]
    );
  };

  // Consulta y muestra el historial de usos del cupón.
  const handleVerUsosCupon = async (cupId: number) => {
    setCargandoUsos(true);
    setModalUsosVisible(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      const data = await apiService.obtenerCuponAdmin(cupId);
      setCuponDetalleUsos(data);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudieron cargar los usos del cupón.');
      setModalUsosVisible(false);
    } finally {
      setCargandoUsos(false);
    }
  };

  // Efecto de React: ejecuta la lógica indicada al montar o cuando cambian las dependencias.
  useEffect(() => {
    cargarDatos();
  }, [tab, filtroEstado]);

  // Construye el JSX visible que devuelve este componente.
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.titulo}>Panel de Administración</Text>

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll}>
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tabItem, tab === 'estadisticas' && styles.tabItemActive]}
            onPress={() => setTab('estadisticas')}
          >
            <Text style={[styles.tabText, tab === 'estadisticas' && styles.tabTextActive]}>
              Estadísticas
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabItem, tab === 'productos' && styles.tabItemActive]}
            onPress={() => setTab('productos')}
          >
            <Text style={[styles.tabText, tab === 'productos' && styles.tabTextActive]}>
              Productos
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabItem, tab === 'pedidos' && styles.tabItemActive]}
            onPress={() => setTab('pedidos')}
          >
            <Text style={[styles.tabText, tab === 'pedidos' && styles.tabTextActive]}>
              Pedidos
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabItem, tab === 'categorias' && styles.tabItemActive]}
            onPress={() => setTab('categorias')}
          >
            <Text style={[styles.tabText, tab === 'categorias' && styles.tabTextActive]}>
              Categorías
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabItem, tab === 'cupones' && styles.tabItemActive]}
            onPress={() => setTab('cupones')}
          >
            <Text style={[styles.tabText, tab === 'cupones' && styles.tabTextActive]}>
              Cupones
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {loading ? (
        <ActivityIndicator size="large" color="#0d6efd" style={{ marginTop: 20 }} />
      ) : (
        <>
          {tab === 'estadisticas' && estadisticas && (
            <View style={styles.section}>
              {/* Filtro de Fechas */}
              <View style={styles.filtroEstadisticasCard}>
                <View style={styles.filtroInputsRow}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={styles.inputMiniLabel}>Desde</Text>
                    <TextInput
                      style={styles.inputFiltroFecha}
                      value={filtroDesde}
                      onChangeText={setFiltroDesde}
                      placeholder="DD/MM/AAAA"
                    />
                  </View>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={styles.inputMiniLabel}>Hasta</Text>
                    <TextInput
                      style={styles.inputFiltroFecha}
                      value={filtroHasta}
                      onChangeText={setFiltroHasta}
                      placeholder="DD/MM/AAAA"
                    />
                  </View>
                  <TouchableOpacity
                    style={[styles.btnFiltrarFecha, cargandoEstadisticas && styles.btnDisabled]}
                    onPress={handleFiltrarEstadisticas}
                    disabled={cargandoEstadisticas}
                  >
                    {cargandoEstadisticas ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={styles.btnFiltrarFechaText}>Filtrar</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              <Text style={styles.periodoInfoText}>
                Período: {formatearFechaDisplay(estadisticas.desde)} al {formatearFechaDisplay(estadisticas.hasta)}. Las ventas no incluyen pedidos cancelados.
              </Text>

              {/* 4 Tarjetas de Métricas Resumen */}
              <View style={styles.statsCardsGrid}>
                <View style={styles.statCard}>
                  <Text style={styles.statCardLabel}>Total vendido</Text>
                  <Text style={[styles.statCardVal, { color: '#212529' }]}>
                    {formatearPrecioUY(estadisticas.totalVendido)}
                  </Text>
                </View>

                <View style={styles.statCard}>
                  <Text style={styles.statCardLabel}>Pedidos</Text>
                  <Text style={styles.statCardVal}>{estadisticas.cantidadPedidos}</Text>
                </View>

                <View style={styles.statCard}>
                  <Text style={styles.statCardLabel}>Ticket promedio</Text>
                  <Text style={styles.statCardVal}>
                    {formatearPrecioUY(estadisticas.ticketPromedio)}
                  </Text>
                </View>

                <View style={styles.statCard}>
                  <Text style={styles.statCardLabel}>Pedidos cancelados</Text>
                  <Text style={styles.statCardVal}>{estadisticas.pedidosCancelados}</Text>
                  <Text style={styles.statCardSubVal}>
                    {formatearPrecioUY(estadisticas.montoCancelado)}
                  </Text>
                </View>
              </View>

              {/* Ingresos por mes */}
              <View style={styles.chartCard}>
                <Text style={styles.chartTitulo}>Ingresos por mes</Text>
                {renderGraficoBarras(estadisticas.ingresosPorMes)}
              </View>

              {/* Ingresos por categoría */}
              <View style={styles.chartCard}>
                <Text style={styles.chartTitulo}>
                  Ingresos por categoría <Text style={styles.chartSubTitulo}>(antes de descuentos y envío)</Text>
                </Text>
                {renderGraficoBarras(estadisticas.ingresosPorCategoria)}
              </View>

              {/* Productos más vendidos */}
              <View style={styles.chartCard}>
                <Text style={styles.chartTitulo}>Productos más vendidos</Text>
                {estadisticas.masVendidos.length === 0 ? (
                  <Text style={styles.emptySubText}>Sin datos en el período.</Text>
                ) : (
                  <View style={styles.tablaContainer}>
                    <View style={styles.tablaHeaderRow}>
                      <Text style={[styles.tablaHeaderCell, { flex: 2 }]}>Producto</Text>
                      <Text style={[styles.tablaHeaderCell, { flex: 1, textAlign: 'right' }]}>Unidades</Text>
                      <Text style={[styles.tablaHeaderCell, { flex: 1.5, textAlign: 'right' }]}>Total</Text>
                    </View>
                    {estadisticas.masVendidos.map((p, idx) => (
                      <View key={idx} style={styles.tablaRow}>
                        <Text style={[styles.tablaCellText, { flex: 2, fontWeight: '600' }]}>{p.nombre}</Text>
                        <Text style={[styles.tablaCellText, { flex: 1, textAlign: 'right', color: '#495057' }]}>
                          {p.unidades}
                        </Text>
                        <Text style={[styles.tablaCellText, { flex: 1.5, textAlign: 'right', color: '#198754', fontWeight: 'bold' }]}>
                          {formatearPrecioUY(p.total)}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>

              {/* Ventas por día */}
              <View style={styles.chartCard}>
                <Text style={styles.chartTitulo}>Ventas por día</Text>
                {renderGraficoBarras(estadisticas.ventasPorDia)}
              </View>
            </View>
          )}

          {tab === 'productos' && (
            <View style={styles.section}>
              <View style={styles.headerRow}>
                <Text style={styles.subTitulo}>Gestión de Productos</Text>
                <TouchableOpacity
                  style={styles.btnCrear}
                  onPress={() => onNavigate('ProductoForm')}
                >
                  <Text style={styles.btnCrearText}>+ Crear Producto</Text>
                </TouchableOpacity>
              </View>

              {productosAdmin.map((prod) => (
                <View key={prod.id} style={styles.productoCard}>
                  <View style={styles.prodInfo}>
                    <View style={styles.badgeRow}>
                      <Text style={styles.prodSku}>{prod.sku}</Text>
                      <Text
                        style={[
                          styles.estadoBadge,
                          prod.activo ? styles.badgeActivo : styles.badgeInactivo,
                        ]}
                      >
                        {prod.activo ? 'Activo' : 'Inactivo'}
                      </Text>
                    </View>
                    <Text style={styles.prodNombre}>{prod.nombre}</Text>
                    <Text style={styles.prodDetalle}>
                      {prod.categoria} | Stock: {prod.stock} | $ {prod.precio.toLocaleString('es-UY')}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.btnEditar}
                    onPress={() => onNavigate('ProductoForm', { productoId: prod.id })}
                  >
                    <Text style={styles.btnEditarText}>Editar</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {tab === 'pedidos' && (
            <View style={styles.section}>
              <Text style={styles.subTitulo}>Gestión de Pedidos</Text>

              {/* Filtro de Estado */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtroScroll}>
                <TouchableOpacity
                  style={[styles.chipFiltro, filtroEstado === undefined && styles.chipFiltroActive]}
                  onPress={() => setFiltroEstado(undefined)}
                >
                  <Text style={[styles.chipFiltroText, filtroEstado === undefined && styles.chipFiltroTextActive]}>
                    Todos los estados
                  </Text>
                </TouchableOpacity>

                {[
                  { id: EstadoPedido.Pendiente, nombre: 'Pendiente' },
                  { id: EstadoPedido.Pagado, nombre: 'Pagado' },
                  { id: EstadoPedido.Enviado, nombre: 'Enviado' },
                  { id: EstadoPedido.Entregado, nombre: 'Entregado' },
                  { id: EstadoPedido.Cancelado, nombre: 'Cancelado' },
                ].map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.chipFiltro, filtroEstado === item.id && styles.chipFiltroActive]}
                    onPress={() => setFiltroEstado(item.id)}
                  >
                    <Text style={[styles.chipFiltroText, filtroEstado === item.id && styles.chipFiltroTextActive]}>
                      {item.nombre}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {pedidosAdmin.length === 0 ? (
                <Text style={styles.emptyText}>No hay pedidos para este estado.</Text>
              ) : (
                pedidosAdmin.map((ped) => {
                  const estadoBadgeColor =
                    ped.estado === EstadoPedido.Pendiente
                      ? '#ffc107'
                      : ped.estado === EstadoPedido.Pagado
                      ? '#0d6efd'
                      : ped.estado === EstadoPedido.Enviado
                      ? '#0dcaf0'
                      : ped.estado === EstadoPedido.Entregado
                      ? '#198754'
                      : '#6c757d';

                  return (
                    <TouchableOpacity
                      key={ped.id}
                      style={styles.pedidoCard}
                      onPress={() => onNavigate('PedidoDetalle', { pedidoId: ped.id, origen: 'Admin' })}
                    >
                      <View style={styles.listRow}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <Text style={{ fontWeight: 'bold', marginRight: 8 }}>Pedido #{ped.id}</Text>
                          <View style={[styles.badgePill, { backgroundColor: estadoBadgeColor }]}>
                            <Text style={styles.badgePillText}>{EstadoPedido[ped.estado]}</Text>
                          </View>
                        </View>
                        <Text style={{ color: '#0d6efd', fontWeight: 'bold' }}>
                          $ {ped.total.toLocaleString('es-UY')}
                        </Text>
                      </View>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                        <Text style={{ fontSize: 12, color: '#6c757d' }}>{ped.clienteEmail}</Text>
                        <Text style={{ fontSize: 12, color: '#0d6efd', fontWeight: '600' }}>Gestionar →</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })
              )}
            </View>
          )}

          {tab === 'categorias' && (
            <View style={styles.section}>
              <Text style={styles.subTitulo}>Gestión de Categorías</Text>

              {/* Formulario Crear/Editar Categoría */}
              <View style={styles.cardForm}>
                <Text style={styles.formTitle}>
                  {catEditandoId === null ? 'Nueva Categoría' : 'Editar Categoría'}
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nombre de la categoría"
                  value={catNombre}
                  onChangeText={setCatNombre}
                />
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                  <TouchableOpacity
                    style={[styles.btnGuardarForm, guardandoCat && styles.btnDisabled]}
                    onPress={handleGuardarCategoria}
                    disabled={guardandoCat}
                  >
                    <Text style={styles.btnGuardarFormText}>Guardar</Text>
                  </TouchableOpacity>
                  {catEditandoId !== null && (
                    <TouchableOpacity
                      style={styles.btnCancelarForm}
                      onPress={() => {
                        setCatEditandoId(null);
                        setCatNombre('');
                      }}
                    >
                      <Text style={styles.btnCancelarFormText}>Cancelar</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              {/* Listado de Categorías */}
              <Text style={[styles.subTitulo, { marginTop: 15 }]}>
                Categorías Registradas ({categorias.length})
              </Text>
              {categorias.map((cat) => (
                <View key={cat.id} style={styles.itemRowCard}>
                  <Text style={styles.itemNombreText}>{cat.nombre}</Text>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    <TouchableOpacity
                      style={styles.btnEditarPill}
                      onPress={() => {
                        setCatEditandoId(cat.id);
                        setCatNombre(cat.nombre);
                      }}
                    >
                      <Text style={styles.btnEditarPillText}>Editar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.btnBorrarPill}
                      onPress={() => handleEliminarCategoria(cat)}
                    >
                      <Text style={styles.btnBorrarPillText}>Borrar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}

          {tab === 'cupones' && (
            <View style={styles.section}>
              <View style={styles.headerRow}>
                <Text style={styles.subTitulo}>Gestión de Cupones</Text>
                <TouchableOpacity
                  style={styles.btnCrear}
                  onPress={handleAbrirModalCuponNuevo}
                >
                  <Text style={styles.btnCrearText}>+ Nuevo Cupón</Text>
                </TouchableOpacity>
              </View>

              {cupones.length === 0 ? (
                <Text style={styles.emptyText}>No hay cupones registrados.</Text>
              ) : (
                cupones.map((cup) => (
                  <View key={cup.id} style={styles.cuponCardCompleto}>
                    <View style={styles.cuponTopRow}>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={styles.cuponCode}>{cup.codigo}</Text>
                        <View
                          style={[
                            styles.badgePill,
                            {
                              backgroundColor: cup.activo ? '#198754' : '#6c757d',
                              marginLeft: 8,
                            },
                          ]}
                        >
                          <Text style={styles.badgePillText}>
                            {cup.activo ? 'Activo' : 'Inactivo'}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.cuponDescuento}>
                        {cup.tipo === TipoDescuento.Porcentaje
                          ? `${cup.valor} %`
                          : `$ ${cup.valor.toLocaleString('es-UY')}`}
                      </Text>
                    </View>

                    <Text style={styles.cuponDetalles}>
                      Mínimo: $ {cup.montoMinimo.toLocaleString('es-UY')} | Usos: {cup.usosActuales} / {cup.usosMaximos}
                    </Text>
                    <Text style={styles.cuponDetalles}>
                      Vence: {new Date(cup.fechaVencimiento).toLocaleDateString('es-UY')}
                    </Text>

                    <View style={styles.cuponAccionesRow}>
                      <TouchableOpacity
                        style={styles.btnUsosPill}
                        onPress={() => handleVerUsosCupon(cup.id)}
                      >
                        <Text style={styles.btnUsosPillText}>Ver Usos</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.btnEditarPill}
                        onPress={() => handleAbrirModalCuponEditar(cup)}
                      >
                        <Text style={styles.btnEditarPillText}>Editar</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.btnBorrarPill}
                        onPress={() => handleEliminarCupon(cup)}
                      >
                        <Text style={styles.btnBorrarPillText}>Borrar</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </View>
          )}
        </>
      )}

      {/* Modal Crear / Editar Cupón */}
      <Modal visible={modalCuponVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
              <Text style={styles.modalTitulo}>
                {cuponEditandoId === null ? 'Nuevo Cupón' : 'Editar Cupón'}
              </Text>

              <Text style={styles.label}>Código *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: DESCUENTO10"
                value={cupCodigo}
                onChangeText={setCupCodigo}
                autoCapitalize="characters"
              />

              <Text style={styles.label}>Tipo de Descuento</Text>
              <View style={styles.tipoContainer}>
                <TouchableOpacity
                  style={[
                    styles.tipoBtn,
                    cupTipo === TipoDescuento.Porcentaje && styles.tipoBtnActive,
                  ]}
                  onPress={() => setCupTipo(TipoDescuento.Porcentaje)}
                >
                  <Text
                    style={[
                      styles.tipoBtnText,
                      cupTipo === TipoDescuento.Porcentaje && styles.tipoBtnTextActive,
                    ]}
                  >
                    Porcentaje (%)
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.tipoBtn,
                    cupTipo === TipoDescuento.MontoFijo && styles.tipoBtnActive,
                  ]}
                  onPress={() => setCupTipo(TipoDescuento.MontoFijo)}
                >
                  <Text
                    style={[
                      styles.tipoBtnText,
                      cupTipo === TipoDescuento.MontoFijo && styles.tipoBtnTextActive,
                    ]}
                  >
                    Monto Fijo ($)
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>
                Valor del descuento {cupTipo === TipoDescuento.Porcentaje ? '(%)' : '($)'} *
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: 10 o 500"
                value={cupValor}
                onChangeText={setCupValor}
                keyboardType="numeric"
              />

              <Text style={styles.label}>Compra mínima ($)</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                value={cupMontoMinimo}
                onChangeText={setCupMontoMinimo}
                keyboardType="numeric"
              />

              <Text style={styles.label}>Usos máximos *</Text>
              <TextInput
                style={styles.input}
                placeholder="1"
                value={cupUsosMaximos}
                onChangeText={setCupUsosMaximos}
                keyboardType="number-pad"
              />

              <Text style={styles.label}>Fecha de Vencimiento (AAAA-MM-DD) *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: 2027-12-31"
                value={cupFechaVencimiento}
                onChangeText={setCupFechaVencimiento}
              />

              <View style={styles.switchRow}>
                <Text style={styles.label}>Activo</Text>
                <TouchableOpacity
                  style={[styles.switchBtn, cupActivo ? styles.switchBtnOn : styles.switchBtnOff]}
                  onPress={() => setCupActivo(!cupActivo)}
                >
                  <Text style={styles.switchBtnText}>{cupActivo ? 'Sí (Activo)' : 'No (Inactivo)'}</Text>
                </TouchableOpacity>
              </View>

              <View style={{ flexDirection: 'row', gap: 10, marginTop: 15 }}>
                <TouchableOpacity
                  style={[styles.btnGuardarForm, { flex: 1 }, guardandoCupon && styles.btnDisabled]}
                  onPress={handleGuardarCupon}
                  disabled={guardandoCupon}
                >
                  {guardandoCupon ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.btnGuardarFormText}>Guardar</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btnCancelarForm, { flex: 1 }]}
                  onPress={() => setModalCuponVisible(false)}
                >
                  <Text style={styles.btnCancelarFormText}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal Ver Usos del Cupón */}
      <Modal visible={modalUsosVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitulo}>
              Usos del Cupón {cuponDetalleUsos?.codigo}
            </Text>

            {cargandoUsos ? (
              <ActivityIndicator size="large" color="#0d6efd" style={{ marginVertical: 20 }} />
            ) : !cuponDetalleUsos?.usos || cuponDetalleUsos.usos.length === 0 ? (
              <Text style={styles.emptyText}>Todavía no se ha utilizado este cupón.</Text>
            ) : (
              <ScrollView style={{ maxHeight: 250, marginVertical: 10 }}>
                {cuponDetalleUsos.usos.map((u, i) => (
                  <View key={i} style={styles.usoItemRow}>
                    <Text style={{ fontWeight: 'bold', fontSize: 13 }}>{u.usuarioEmail}</Text>
                    <Text style={{ fontSize: 12, color: '#6c757d' }}>
                      Pedido #{u.pedidoId} · {new Date(u.fecha).toLocaleDateString('es-UY')}
                    </Text>
                    {u.liberado && (
                      <Text style={{ fontSize: 11, color: '#dc3545', fontWeight: 'bold' }}>
                        Liberado (pedido cancelado)
                      </Text>
                    )}
                  </View>
                ))}
              </ScrollView>
            )}

            <TouchableOpacity
              style={[styles.btnCancelarForm, { marginTop: 15 }]}
              onPress={() => setModalUsosVisible(false)}
            >
              <Text style={styles.btnCancelarFormText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

// Estilos visuales del componente creados con StyleSheet.
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: '#f8f9fa',
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#212529',
  },
  tabScroll: {
    marginBottom: 15,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#e9ecef',
    borderRadius: 6,
    padding: 3,
  },
  tabItem: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 4,
  },
  tabItemActive: {
    backgroundColor: '#fff',
  },
  tabText: {
    color: '#495057',
    fontSize: 13,
  },
  tabTextActive: {
    fontWeight: 'bold',
    color: '#0d6efd',
  },
  section: {
    marginBottom: 20,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  metricCard: {
    flex: 0.48,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dee2e6',
    alignItems: 'center',
  },
  metricVal: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0d6efd',
  },
  metricLabel: {
    fontSize: 12,
    color: '#6c757d',
    marginTop: 4,
  },
  subTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    marginTop: 5,
  },
  listRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#dee2e6',
  },
  pedidoCard: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#dee2e6',
    marginBottom: 8,
  },
  cuponCard: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#dee2e6',
    marginBottom: 8,
  },
  cuponCode: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#198754',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  btnCrear: {
    backgroundColor: '#198754',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  btnCrearText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  productoCard: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dee2e6',
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  prodInfo: {
    flex: 1,
    marginRight: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  prodSku: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#6c757d',
    marginRight: 8,
  },
  estadoBadge: {
    fontSize: 11,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontWeight: 'bold',
  },
  badgeActivo: {
    backgroundColor: '#d1e7dd',
    color: '#0f5132',
  },
  badgeInactivo: {
    backgroundColor: '#f8d7da',
    color: '#842029',
  },
  prodNombre: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 4,
  },
  prodDetalle: {
    fontSize: 13,
    color: '#6c757d',
  },
  btnEditar: {
    backgroundColor: '#e7f1ff',
    borderWidth: 1,
    borderColor: '#0d6efd',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  btnEditarText: {
    color: '#0d6efd',
    fontWeight: '600',
    fontSize: 13,
  },
  filtroScroll: {
    marginBottom: 12,
  },
  chipFiltro: {
    backgroundColor: '#e9ecef',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  chipFiltroActive: {
    backgroundColor: '#0d6efd',
  },
  chipFiltroText: {
    fontSize: 12,
    color: '#495057',
  },
  chipFiltroTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  badgePill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgePillText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#6c757d',
    fontStyle: 'italic',
    paddingVertical: 10,
  },
  cardForm: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dee2e6',
    marginBottom: 10,
  },
  formTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ced4da',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#212529',
    marginBottom: 8,
  },
  btnGuardarForm: {
    backgroundColor: '#0d6efd',
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  btnGuardarFormText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  btnCancelarForm: {
    backgroundColor: '#6c757d',
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  btnCancelarFormText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  itemRowCard: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#dee2e6',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemNombreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212529',
  },
  btnEditarPill: {
    backgroundColor: '#e7f1ff',
    borderWidth: 1,
    borderColor: '#0d6efd',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  btnEditarPillText: {
    color: '#0d6efd',
    fontSize: 12,
    fontWeight: '600',
  },
  btnBorrarPill: {
    backgroundColor: '#f8d7da',
    borderWidth: 1,
    borderColor: '#dc3545',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  btnBorrarPillText: {
    color: '#842029',
    fontSize: 12,
    fontWeight: '600',
  },
  btnUsosPill: {
    backgroundColor: '#f1f3f5',
    borderWidth: 1,
    borderColor: '#6c757d',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  btnUsosPillText: {
    color: '#495057',
    fontSize: 12,
    fontWeight: '600',
  },
  cuponCardCompleto: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dee2e6',
    padding: 12,
    marginBottom: 10,
  },
  cuponTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  cuponDescuento: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0d6efd',
  },
  cuponDetalles: {
    fontSize: 12,
    color: '#6c757d',
    marginBottom: 2,
  },
  cuponAccionesRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 6,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f3f5',
    paddingTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    maxHeight: '90%',
  },
  modalTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 15,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 4,
  },
  tipoContainer: {
    flexDirection: 'row',
    backgroundColor: '#e9ecef',
    borderRadius: 6,
    padding: 3,
    marginBottom: 10,
  },
  tipoBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 4,
  },
  tipoBtnActive: {
    backgroundColor: '#0d6efd',
  },
  tipoBtnText: {
    fontSize: 12,
    color: '#495057',
    fontWeight: '500',
  },
  tipoBtnTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 10,
  },
  switchBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
  },
  switchBtnOn: {
    backgroundColor: '#198754',
  },
  switchBtnOff: {
    backgroundColor: '#6c757d',
  },
  switchBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  usoItemRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#dee2e6',
  },
  filtroEstadisticasCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#dee2e6',
    marginBottom: 8,
  },
  filtroInputsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  inputMiniLabel: {
    fontSize: 12,
    color: '#495057',
    marginBottom: 4,
    fontWeight: '600',
  },
  inputFiltroFecha: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ced4da',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 13,
    color: '#212529',
  },
  btnFiltrarFecha: {
    backgroundColor: '#0d6efd',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    height: 38,
  },
  btnFiltrarFechaText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  periodoInfoText: {
    fontSize: 12,
    color: '#6c757d',
    marginBottom: 15,
  },
  statsCardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#dee2e6',
    marginBottom: 10,
    minHeight: 75,
    justifyContent: 'center',
  },
  statCardLabel: {
    fontSize: 12,
    color: '#6c757d',
    marginBottom: 4,
  },
  statCardVal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
  },
  statCardSubVal: {
    fontSize: 12,
    color: '#6c757d',
    marginTop: 2,
  },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 14,
    borderWidth: 1,
    borderColor: '#dee2e6',
    marginBottom: 15,
  },
  chartTitulo: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 12,
  },
  chartSubTitulo: {
    fontSize: 12,
    fontWeight: 'normal',
    color: '#6c757d',
  },
  chartList: {
    marginTop: 4,
  },
  barItemContainer: {
    marginBottom: 12,
  },
  barItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  barEtiqueta: {
    fontSize: 13,
    color: '#212529',
    fontWeight: '500',
  },
  barValor: {
    fontSize: 13,
    color: '#212529',
    fontWeight: '600',
  },
  barTrack: {
    height: 8,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: 8,
    backgroundColor: '#0d6efd',
    borderRadius: 4,
  },
  emptySubText: {
    fontSize: 13,
    color: '#6c757d',
    fontStyle: 'italic',
    paddingVertical: 6,
  },
  tablaContainer: {
    marginTop: 4,
  },
  tablaHeaderRow: {
    flexDirection: 'row',
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#dee2e6',
    marginBottom: 6,
  },
  tablaHeaderCell: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#495057',
  },
  tablaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f3f5',
  },
  tablaCellText: {
    fontSize: 13,
    color: '#212529',
  },
  btnDisabled: {
    opacity: 0.6,
  },
});
