// Pantalla de detalle de producto, carrito y reseñas.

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
  Image,
} from 'react-native';
import { apiService, BASE_URL } from '../services/api.service';
import { ProductoDto, ResenasProductoDto } from '../types/api.types';
import { useAuth } from '../context/AuthContext';

// Contrato de propiedades recibidas por el componente ProductoDetalleScreen.
interface ProductoDetalleScreenProps {
  productoId: number;
  origen?: string;
  pedidoId?: number;
  onNavigate: (pantalla: string, params?: any) => void;
}

// Pantalla de detalle: muestra producto, reseñas y acciones de compra.
export const ProductoDetalleScreen: React.FC<ProductoDetalleScreenProps> = ({
  productoId,
  origen,
  pedidoId,
  onNavigate,
}) => {
  const { usuario, esAdmin } = useAuth();
  // Estado local: conserva producto, setProducto y permite actualizarlo con su setter.
  const [producto, setProducto] = useState<ProductoDto | null>(null);
  // Estado local: conserva resenas, setResenas y permite actualizarlo con su setter.
  const [resenas, setResenas] = useState<ResenasProductoDto | null>(null);
  // Estado local: conserva loading, setLoading y permite actualizarlo con su setter.
  const [loading, setLoading] = useState<boolean>(true);
  // Estado local: conserva error, setError y permite actualizarlo con su setter.
  const [error, setError] = useState<string | null>(null);

  // Estado local: conserva cantidad, setCantidad y permite actualizarlo con su setter.
  const [cantidad, setCantidad] = useState<number>(1);
  // Estado local: conserva calificacion, setCalificacion y permite actualizarlo con su setter.
  const [calificacion, setCalificacion] = useState<number>(5);
  // Estado local: conserva comentario, setComentario y permite actualizarlo con su setter.
  const [comentario, setComentario] = useState<string>('');
  // Estado local: conserva enviandoResena, setEnviandoResena y permite actualizarlo con su setter.
  const [enviandoResena, setEnviandoResena] = useState<boolean>(false);

  // Regresa a la pantalla de origen conservando el contexto.
  const handleVolver = () => {
    if (origen === 'PedidoDetalle' && pedidoId) {
      onNavigate('PedidoDetalle', { pedidoId });
    } else {
      onNavigate('Catalogo');
    }
  };

  // Carga desde la API los datos necesarios para la pantalla actual.
  const cargarDatos = async () => {
    setLoading(true);
    setError(null);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      const [prod, res] = await Promise.all([
        apiService.obtenerProducto(productoId),
        apiService.listarResenasProducto(productoId),
      ]);
      setProducto(prod);
      setResenas(res);
    } catch (err: any) {
      setError(err.message || 'Error al cargar detalle');
    } finally {
      setLoading(false);
    }
  };

  // Efecto de React: ejecuta la lógica indicada al montar o cuando cambian las dependencias.
  useEffect(() => {
    cargarDatos();
  }, [productoId]);

  // Agrega la cantidad elegida al carrito y muestra el resultado.
  const handleAgregarAlCarrito = async () => {
    if (!usuario) {
      Alert.alert('Atención', 'Debes iniciar sesión para agregar productos.', [
        { text: 'Ir a Login', onPress: () => onNavigate('Login') },
        { text: 'Cancelar' },
      ]);
      return;
    }

    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      await apiService.agregarAlCarrito(productoId, cantidad);
      Alert.alert('¡Éxito!', 'Producto agregado al carrito.', [
        { text: 'Ver Carrito', onPress: () => onNavigate('Carrito') },
        { text: 'Seguir comprando' },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo agregar al carrito');
    }
  };

  // Envía una reseña nueva para el producto actual.
  const handleCrearResena = async () => {
    if (!comentario.trim()) {
      Alert.alert('Atención', 'Por favor ingresa un comentario.');
      return;
    }

    setEnviandoResena(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      await apiService.crearResenaProducto(productoId, {
        calificacion,
        comentario,
      });
      setComentario('');
      Alert.alert('¡Gracias!', 'Reseña enviada correctamente.');
      cargarDatos();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo enviar la reseña');
    } finally {
      setEnviandoResena(false);
    }
  };

  if (loading) {
    // Renderiza el estado de carga mientras se consulta el producto.
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0d6efd" />
      </View>
    );
  }

  if (error || !producto) {
    // Renderiza el estado de error o producto inexistente.
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error || 'Producto no encontrado'}</Text>
        <TouchableOpacity style={styles.btnVolver} onPress={handleVolver}>
          <Text style={styles.btnVolverText}>
            {origen === 'PedidoDetalle' ? '← Volver al pedido' : 'Volver al catálogo'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Construye el JSX visible que devuelve este componente.
  return (
    <ScrollView style={styles.container}>
      <View style={styles.topActions}>
        <TouchableOpacity style={styles.btnVolver} onPress={handleVolver}>
          <Text style={styles.btnVolverText}>
            {origen === 'PedidoDetalle' ? '← Volver al pedido' : '← Volver al catálogo'}
          </Text>
        </TouchableOpacity>
        {esAdmin && (
          <TouchableOpacity
            style={styles.btnEditarAdmin}
            onPress={() => onNavigate('ProductoForm', { productoId: producto.id })}
          >
            <Text style={styles.btnEditarAdminText}>Editar Producto</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.card}>
        {producto.imagenUrl ? (
          <Image
            source={{
              uri: producto.imagenUrl.startsWith('http')
                ? producto.imagenUrl
                : `${BASE_URL}/${producto.imagenUrl.replace(/^\//, '')}`,
            }}
            style={styles.detalleImagen}
            resizeMode="contain"
          />
        ) : null}

        <Text style={styles.skuText}>SKU: {producto.sku}</Text>
        <Text style={styles.nombre}>{producto.nombre}</Text>
        <Text style={styles.categoria}>Categoría: {producto.categoria}</Text>

        <Text style={styles.descripcion}>{producto.descripcion}</Text>

        <View style={styles.precioRow}>
          <Text style={styles.precio}>$ {producto.precio.toLocaleString('es-UY')}</Text>
          <Text style={producto.stock > 0 ? styles.stockOk : styles.stockOut}>
            {producto.stock > 0 ? `Stock: ${producto.stock}` : 'Sin stock'}
          </Text>
        </View>

        {producto.stock > 0 && (
          <View style={styles.compraContainer}>
            <View style={styles.qtyContainer}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setCantidad(Math.max(1, cantidad - 1))}
              >
                <Text style={styles.qtyBtnText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.qtyText}>{cantidad}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setCantidad(Math.min(producto.stock, cantidad + 1))}
              >
                <Text style={styles.qtyBtnText}>+</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.btnAgregar} onPress={handleAgregarAlCarrito}>
              <Text style={styles.btnAgregarText}>Agregar al Carrito</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Sección Reseñas */}
      <View style={styles.resenasSection}>
        <Text style={styles.sectionTitulo}>Reseñas de Clientes</Text>
        {resenas && (
          <Text style={styles.resenasPromedio}>
            Promedio: {resenas.promedio.toFixed(1)} / 5 ({resenas.cantidad} opiniones)
          </Text>
        )}

        {resenas?.puedeResenar && (
          <View style={styles.formResena}>
            <Text style={styles.subTitulo}>Dejá tu opinión</Text>

            <Text style={styles.label}>Calificación (1 a 5):</Text>
            <View style={styles.califRow}>
              {[1, 2, 3, 4, 5].map((val) => (
                <TouchableOpacity
                  key={val}
                  style={[styles.califChip, calificacion === val && styles.califChipActive]}
                  onPress={() => setCalificacion(val)}
                >
                  <Text style={[styles.califText, calificacion === val && styles.califTextActive]}>
                    ★ {val}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.textArea}
              placeholder="Escribí tu comentario..."
              multiline
              numberOfLines={3}
              value={comentario}
              onChangeText={setComentario}
            />

            <TouchableOpacity
              style={styles.btnEnviarResena}
              onPress={handleCrearResena}
              disabled={enviandoResena}
            >
              <Text style={styles.btnEnviarText}>
                {enviandoResena ? 'Enviando...' : 'Publicar Reseña'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {resenas?.items.length ? (
          resenas.items.map((r, index) => (
            <View key={index} style={styles.resenaCard}>
              <View style={styles.resenaHeader}>
                <Text style={styles.resenaUsuario}>{r.usuario}</Text>
                <Text style={styles.resenaStars}>★ {r.calificacion}</Text>
              </View>
              <Text style={styles.resenaComentario}>{r.comentario}</Text>
              <Text style={styles.resenaFecha}>
                {new Date(r.fecha).toLocaleDateString('es-UY')}
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyResenas}>Este producto aún no tiene reseñas.</Text>
        )}
      </View>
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  btnVolver: {
    marginBottom: 15,
  },
  btnVolverText: {
    color: '#0d6efd',
    fontSize: 15,
    fontWeight: 'bold',
  },
  topActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  btnEditarAdmin: {
    backgroundColor: '#0d6efd',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  btnEditarAdminText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  skuText: {
    color: '#6c757d',
    fontSize: 12,
  },
  detalleImagen: {
    width: '100%',
    height: 220,
    borderRadius: 8,
    marginBottom: 14,
    backgroundColor: '#f8f9fa',
  },
  nombre: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#212529',
    marginVertical: 4,
  },
  categoria: {
    fontSize: 14,
    color: '#495057',
    marginBottom: 12,
  },
  descripcion: {
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
    marginBottom: 15,
  },
  precioRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  precio: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#198754',
  },
  stockOk: {
    fontSize: 14,
    color: '#0d6efd',
    fontWeight: '500',
  },
  stockOut: {
    fontSize: 14,
    color: '#dc3545',
    fontWeight: 'bold',
  },
  compraContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f3f5',
    paddingTop: 15,
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15,
    borderWidth: 1,
    borderColor: '#ced4da',
    borderRadius: 6,
  },
  qtyBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#e9ecef',
  },
  qtyBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  qtyText: {
    paddingHorizontal: 15,
    fontSize: 16,
    fontWeight: 'bold',
  },
  btnAgregar: {
    flex: 1,
    backgroundColor: '#198754',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  btnAgregarText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  resenasSection: {
    marginBottom: 30,
  },
  sectionTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  resenasPromedio: {
    color: '#6c757d',
    marginBottom: 15,
  },
  formResena: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dee2e6',
    marginBottom: 15,
  },
  subTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  label: {
    fontSize: 13,
    color: '#495057',
    marginBottom: 6,
  },
  califRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  califChip: {
    backgroundColor: '#e9ecef',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 15,
    marginRight: 8,
  },
  califChipActive: {
    backgroundColor: '#ffc107',
  },
  califText: {
    fontSize: 13,
    color: '#212529',
  },
  califTextActive: {
    fontWeight: 'bold',
  },
  textArea: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ced4da',
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
    textAlignVertical: 'top',
  },
  btnEnviarResena: {
    backgroundColor: '#0d6efd',
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  btnEnviarText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  resenaCard: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e9ecef',
    marginBottom: 10,
  },
  resenaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  resenaUsuario: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  resenaStars: {
    color: '#ffc107',
    fontWeight: 'bold',
  },
  resenaComentario: {
    fontSize: 14,
    color: '#333',
    marginVertical: 4,
  },
  resenaFecha: {
    fontSize: 11,
    color: '#6c757d',
    textAlign: 'right',
  },
  errorText: {
    color: '#dc3545',
    marginBottom: 10,
  },
  emptyResenas: {
    color: '#6c757d',
    fontStyle: 'italic',
  },
});
