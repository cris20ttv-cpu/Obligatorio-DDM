// Formulario administrativo para crear o editar productos.

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Switch,
  Alert,
  Image,
  Modal,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { apiService, BASE_URL } from '../services/api.service';
import { CategoriaDto, ProductoGuardarDto } from '../types/api.types';
import { StockProducto } from '../components/StockProducto';

// Contrato de propiedades recibidas por el componente ProductoFormScreen.
interface ProductoFormScreenProps {
  productoId?: number;
  onNavigate: (pantalla: string, params?: any) => void;
}

// Formulario de producto: permite crear, editar, fotografiar y desactivar.
export const ProductoFormScreen: React.FC<ProductoFormScreenProps> = ({
  productoId,
  onNavigate,
}) => {
  // Indica si el formulario está editando un producto existente.
  const esEdicion = Boolean(productoId);

  // Estado local: conserva sku, setSku y permite actualizarlo con su setter.
  const [sku, setSku] = useState('');
  // Estado local: conserva nombre, setNombre y permite actualizarlo con su setter.
  const [nombre, setNombre] = useState('');
  // Estado local: conserva descripcion, setDescripcion y permite actualizarlo con su setter.
  const [descripcion, setDescripcion] = useState('');
  // Estado local: conserva precio, setPrecio y permite actualizarlo con su setter.
  const [precio, setPrecio] = useState('');
  // Estado local: conserva categoriaId, setCategoriaId y permite actualizarlo con su setter.
  const [categoriaId, setCategoriaId] = useState<number>(0);
  // Estado local: conserva stockInicial, setStockInicial y permite actualizarlo con su setter.
  const [stockInicial, setStockInicial] = useState('0');
  // Estado local: conserva stockActual, setStockActual y permite actualizarlo con su setter.
  const [stockActual, setStockActual] = useState(0);
  // Estado local: conserva activo, setActivo y permite actualizarlo con su setter.
  const [activo, setActivo] = useState(true);

  // Estado local: conserva categorias, setCategorias y permite actualizarlo con su setter.
  const [categorias, setCategorias] = useState<CategoriaDto[]>([]);
  // Estado local: conserva imagenUrlActual, setImagenUrlActual y permite actualizarlo con su setter.
  const [imagenUrlActual, setImagenUrlActual] = useState<string | null>(null);
  // Estado local: conserva photoUri, setPhotoUri y permite actualizarlo con su setter.
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  // Estado local: conserva cameraVisible, setCameraVisible y permite actualizarlo con su setter.
  const [cameraVisible, setCameraVisible] = useState(false);
  // Hook de Expo: informa si hay permiso de cámara y permite solicitarlo.
  const [permission, requestPermission] = useCameraPermissions();
  // Referencia al CameraView: permite invocar takePictureAsync desde el botón de captura.
  const cameraRef = useRef<CameraView>(null);

  // Estado local: conserva loading, setLoading y permite actualizarlo con su setter.
  const [loading, setLoading] = useState(true);
  // Estado local: conserva guardando, setGuardando y permite actualizarlo con su setter.
  const [guardando, setGuardando] = useState(false);
  // Estado local: conserva error, setError y permite actualizarlo con su setter.
  const [error, setError] = useState<string | null>(null);

  // Efecto de React: ejecuta la lógica indicada al montar o cuando cambian las dependencias.
  useEffect(() => {
    // Carga categorías y, en edición, los datos del producto actual.
    const cargar = async () => {
      setLoading(true);
      setError(null);
      // Bloque protegido: intenta la operación y controla cualquier error.
      try {
        const cats = await apiService.listarCategorias();
        setCategorias(cats);

        if (esEdicion && productoId) {
          const prod = await apiService.obtenerProducto(productoId, true);
          setSku(prod.sku);
          setNombre(prod.nombre);
          setDescripcion(prod.descripcion || '');
          setPrecio(prod.precio.toString());
          setCategoriaId(prod.categoriaId);
          setStockActual(prod.stock);
          setActivo(prod.activo);
          setImagenUrlActual(prod.imagenUrl || null);
        } else if (cats.length > 0) {
          setCategoriaId(cats[0].id);
        }
      } catch (err: any) {
        setError(err.message || 'Error al cargar datos del formulario');
      } finally {
        setLoading(false);
      }
    };

    cargar();
  }, [productoId]);

  // Solicita permiso de cámara si hace falta; si se concede, muestra el modal de captura.
  const handleAbrirCamara = async () => {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert(
          'Permiso necesario',
          'Sin permiso de cámara no se puede tomar la foto del producto.'
        );
        return;
      }
    }
    setCameraVisible(true);
  };

  // Toma una foto con calidad 0.65, guarda su URI temporal y cierra la cámara.
  const handleTomarFoto = async () => {
    const photo = await cameraRef.current?.takePictureAsync({ quality: 0.65 });
    if (photo) {
      setPhotoUri(photo.uri);
      setCameraVisible(false);
    }
  };

  // Valida campos, crea o edita el producto y gestiona la navegación.
  const handleGuardar = async () => {
    if (!sku.trim()) {
      Alert.alert('Validación', 'El SKU es obligatorio.');
      return;
    }
    if (!nombre.trim()) {
      Alert.alert('Validación', 'El nombre es obligatorio.');
      return;
    }
    const precioNum = parseFloat(precio);
    if (isNaN(precioNum) || precioNum <= 0) {
      Alert.alert('Validación', 'El precio debe ser un número mayor a 0.');
      return;
    }
    if (!categoriaId) {
      Alert.alert('Validación', 'Selecciona una categoría.');
      return;
    }

    const payload: ProductoGuardarDto = {
      sku: sku.trim(),
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      precio: precioNum,
      categoriaId,
      activo,
      stockInicial: esEdicion ? undefined : parseInt(stockInicial, 10) || 0,
    };

    setGuardando(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      let targetId = productoId;
      if (esEdicion && productoId) {
        await apiService.editarProductoAdmin(productoId, payload);
      } else {
        const nuevo = await apiService.crearProductoAdmin(payload);
        targetId = nuevo.id;
      }

      if (photoUri && targetId) {
        // La foto capturada se sube a la API después de crear o editar el producto.
        // Bloque protegido: intenta la operación y controla cualquier error.
        try {
          await apiService.subirImagenProductoAdmin(targetId, photoUri);
        } catch (imgErr: any) {
          Alert.alert('Aviso', 'El producto se guardó, pero hubo un error al subir la foto: ' + (imgErr.message || ''));
        }
      }

      Alert.alert('Éxito', esEdicion ? 'Producto modificado correctamente.' : 'Producto creado correctamente.', [
        { text: 'Aceptar', onPress: () => onNavigate('Admin') },
      ]);
    } catch (err: any) {
      Alert.alert('Error al guardar', err.message || 'Ocurrió un error inesperado');
    } finally {
      setGuardando(false);
    }
  };

  // Solicita confirmación y desactiva el producto actual.
  const handleDesactivar = () => {
    if (!productoId) return;
    Alert.alert(
      'Confirmar baja',
      '¿Deseas dar de baja lógica este producto?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Dar de baja',
          style: 'destructive',
          onPress: async () => {
            // Bloque protegido: intenta la operación y controla cualquier error.
            try {
              await apiService.desactivarProductoAdmin(productoId);
              Alert.alert('Listo', 'Producto dado de baja.', [
                { text: 'Aceptar', onPress: () => onNavigate('Admin') },
              ]);
            } catch (err: any) {
              Alert.alert('Error', err.message || 'No se pudo desactivar el producto.');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    // Renderiza el estado de carga mientras se prepara el formulario.
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#0d6efd" />
        <Text style={{ marginTop: 10, color: '#6c757d' }}>Cargando formulario...</Text>
      </View>
    );
  }

  // Construye el JSX visible que devuelve este componente.
  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <TouchableOpacity style={styles.backBtn} onPress={() => onNavigate('Admin')}>
        <Text style={styles.backBtnText}>&larr; Volver al panel</Text>
      </TouchableOpacity>

      <Text style={styles.titulo}>
        {esEdicion ? 'Editar Producto' : 'Crear Producto'}
      </Text>

      {error && <Text style={styles.errorText}>{error}</Text>}

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>SKU *</Text>
        <TextInput
          style={styles.input}
          value={sku}
          onChangeText={setSku}
          placeholder="Ej: ELE-001"
          autoCapitalize="characters"
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Nombre *</Text>
        <TextInput
          style={styles.input}
          value={nombre}
          onChangeText={setNombre}
          placeholder="Nombre del producto"
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Descripción</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={descripcion}
          onChangeText={setDescripcion}
          placeholder="Descripción detallada"
          multiline
          numberOfLines={3}
        />
      </View>

      <View style={styles.row}>
        <View style={[styles.fieldGroup, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.label}>Precio ($) *</Text>
          <TextInput
            style={styles.input}
            value={precio}
            onChangeText={setPrecio}
            placeholder="0.00"
            keyboardType="numeric"
          />
        </View>

        <View style={[styles.fieldGroup, { flex: 1, marginLeft: 8 }]}>
          <Text style={styles.label}>
            {esEdicion ? 'Stock actual' : 'Stock inicial'}
          </Text>
          {esEdicion ? (
            <View>
              <TextInput
                style={[styles.input, styles.inputDisabled]}
                value={stockActual.toString()}
                editable={false}
              />
              <Text style={styles.helpText}>Se modifica en la sección de movimientos abajo.</Text>
            </View>
          ) : (
            <TextInput
              style={styles.input}
              value={stockInicial}
              onChangeText={setStockInicial}
              placeholder="0"
              keyboardType="number-pad"
            />
          )}
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Categoría *</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catPicker}>
          {categorias.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.catChip, categoriaId === cat.id && styles.catChipActive]}
              onPress={() => setCategoriaId(cat.id)}
            >
              <Text
                style={[
                  styles.catChipText,
                  categoriaId === cat.id && styles.catChipTextActive,
                ]}
              >
                {cat.nombre}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Sección Foto de Producto con Cámara */}
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Foto del Producto</Text>
        {photoUri ? (
          <View style={styles.imagePreviewContainer}>
            <Image source={{ uri: photoUri }} style={styles.imagePreview} />
            <Text style={styles.imageBadge}>Nueva foto capturada</Text>
          </View>
        ) : imagenUrlActual ? (
          <View style={styles.imagePreviewContainer}>
            <Image
              source={{
                uri: imagenUrlActual.startsWith('http')
                  ? imagenUrlActual
                  : `${BASE_URL}/${imagenUrlActual.replace(/^\//, '')}`,
              }}
              style={styles.imagePreview}
            />
            <Text style={styles.imageBadge}>Foto actual</Text>
          </View>
        ) : (
          <Text style={styles.helpText}>Este producto todavía no tiene foto.</Text>
        )}

        // Al tocar este botón se solicita permiso y se abre el modal de cámara.
        <TouchableOpacity style={styles.btnCamara} onPress={handleAbrirCamara}>
          <Text style={styles.btnCamaraText}>
            📷 {photoUri || imagenUrlActual ? 'Tomar otra foto con la cámara' : 'Tomar foto con la cámara'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.switchRow}>
        <Text style={styles.label}>Activo (disponible para compra)</Text>
        <Switch value={activo} onValueChange={setActivo} trackColor={{ true: '#198754' }} />
      </View>

      <TouchableOpacity
        style={[styles.submitBtn, guardando && styles.btnDisabled]}
        onPress={handleGuardar}
        disabled={guardando}
      >
        {guardando ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitBtnText}>
            {esEdicion ? 'Guardar Cambios' : 'Crear Producto'}
          </Text>
        )}
      </TouchableOpacity>

      {esEdicion && activo && (
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDesactivar}>
          <Text style={styles.deleteBtnText}>Desactivar producto (Baja lógica)</Text>
        </TouchableOpacity>
      )}

      {esEdicion && productoId && (
        <StockProducto
          productoId={productoId}
          onStockActualizado={(nuevoStock) => setStockActual(nuevoStock)}
        />
      )}

      {/* Modal de Cámara: muestra la vista trasera y controla captura/cancelación. */}
      <Modal visible={cameraVisible} animationType="slide">
        <View style={styles.cameraContainer}>
          {/* facing="back" usa la cámara trasera; ref permite tomar la foto. */}
          <CameraView ref={cameraRef} style={styles.cameraView} facing="back" />
          <View style={styles.cameraControls}>
            <TouchableOpacity style={styles.btnCapture} onPress={handleTomarFoto}>
              <View style={styles.btnCaptureInner} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.btnCancelCapture}
              onPress={() => setCameraVisible(false)}
            >
              <Text style={styles.btnCancelCaptureText}>Cancelar</Text>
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  backBtn: {
    marginBottom: 12,
  },
  backBtnText: {
    color: '#0d6efd',
    fontSize: 14,
    fontWeight: '600',
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#212529',
  },
  errorText: {
    color: '#dc3545',
    marginBottom: 15,
  },
  fieldGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ced4da',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#212529',
  },
  inputDisabled: {
    backgroundColor: '#e9ecef',
    color: '#6c757d',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
  },
  catPicker: {
    flexDirection: 'row',
    marginTop: 4,
  },
  catChip: {
    backgroundColor: '#e9ecef',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  catChipActive: {
    backgroundColor: '#0d6efd',
  },
  catChipText: {
    color: '#495057',
    fontSize: 13,
  },
  catChipTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
    paddingVertical: 8,
  },
  submitBtn: {
    backgroundColor: '#0d6efd',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  submitBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  btnDisabled: {
    opacity: 0.7,
  },
  deleteBtn: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#dc3545',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  deleteBtnText: {
    color: '#dc3545',
    fontSize: 14,
    fontWeight: '600',
  },
  helpText: {
    fontSize: 11,
    color: '#6c757d',
    marginTop: 4,
  },
  imagePreviewContainer: {
    marginVertical: 8,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#dee2e6',
    position: 'relative',
  },
  imagePreview: {
    width: '100%',
    height: 180,
    backgroundColor: '#e9ecef',
  },
  imageBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.65)',
    color: '#fff',
    fontSize: 11,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    overflow: 'hidden',
  },
  btnCamara: {
    backgroundColor: '#e7f1ff',
    borderWidth: 1,
    borderColor: '#0d6efd',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 6,
  },
  btnCamaraText: {
    color: '#0d6efd',
    fontWeight: 'bold',
    fontSize: 14,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraView: {
    flex: 1,
  },
  cameraControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 25,
    backgroundColor: '#000',
    position: 'relative',
  },
  btnCapture: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 4,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnCaptureInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#fff',
  },
  btnCancelCapture: {
    position: 'absolute',
    left: 25,
    padding: 10,
  },
  btnCancelCaptureText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
