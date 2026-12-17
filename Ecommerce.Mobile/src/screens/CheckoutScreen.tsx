// Pantalla de checkout: dirección, envío, pago y confirmación.

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { apiService } from '../services/api.service';
import {
  DireccionDto,
  MetodoEnvio,
  MetodoPago,
  ResumenCompraDto,
  CheckoutModel,
} from '../types/api.types';
import {
  obtenerUbicacionActual,
  abrirAjustesUbicacion,
  MAX_ACCURACY_METERS,
} from '../services/locationService';

// Contrato de propiedades recibidas por el componente CheckoutScreen.
interface CheckoutScreenProps {
  onNavigate: (pantalla: string, params?: any) => void;
}

// Pantalla de checkout: reúne dirección, envío, pago y cupón.
export const CheckoutScreen: React.FC<CheckoutScreenProps> = ({ onNavigate }) => {
  // Estado local: conserva direcciones, setDirecciones y permite actualizarlo con su setter.
  const [direcciones, setDirecciones] = useState<DireccionDto[]>([]);
  // Estado local: conserva direccionSeleccionada, setDireccionSeleccionada y permite actualizarlo con su setter.
  const [direccionSeleccionada, setDireccionSeleccionada] = useState<number | null>(null);
  // Estado local: conserva metodoEnvio, setMetodoEnvio y permite actualizarlo con su setter.
  const [metodoEnvio, setMetodoEnvio] = useState<MetodoEnvio>(MetodoEnvio.Estandar);
  // Estado local: conserva metodoPago, setMetodoPago y permite actualizarlo con su setter.
  const [metodoPago, setMetodoPago] = useState<MetodoPago>(MetodoPago.TarjetaSimulada);
  // Estado local: conserva codigoCupon, setCodigoCupon y permite actualizarlo con su setter.
  const [codigoCupon, setCodigoCupon] = useState<string>('');

  // Estado local: conserva resumen, setResumen y permite actualizarlo con su setter.
  const [resumen, setResumen] = useState<ResumenCompraDto | null>(null);
  // Estado local: conserva loading, setLoading y permite actualizarlo con su setter.
  const [loading, setLoading] = useState<boolean>(true);
  // Estado local: conserva calculando, setCalculando y permite actualizarlo con su setter.
  const [calculando, setCalculando] = useState<boolean>(false);
  // Estado local: conserva confirmando, setConfirmando y permite actualizarlo con su setter.
  const [confirmando, setConfirmando] = useState<boolean>(false);
  // Estado local: conserva error, setError y permite actualizarlo con su setter.
  const [error, setError] = useState<string | null>(null);
  // Estado local: conserva obteniendoGps, setObteniendoGps y permite actualizarlo con su setter.
  const [obteniendoGps, setObteniendoGps] = useState<boolean>(false);

  // Convierte la ubicación GPS en una dirección válida.
  const crearDireccionDesdeGps = async (res: any) => {
    const dir = res.direccion;
    const calle = dir?.calle || 'Ubicación actual';
    const numero = dir?.numero || 'S/N';
    const ciudad = dir?.ciudad || 'Colonia';
    const departamento = dir?.departamento || 'Colonia';
    const codigoPostal = dir?.codigoPostal || '70000';

    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      await apiService.crearDireccion({
        calle,
        numero,
        ciudad,
        departamento,
        codigoPostal,
      });
      const dirs = await apiService.listarDirecciones();
      setDirecciones(dirs);
      if (dirs.length > 0) {
        setDireccionSeleccionada(dirs[dirs.length - 1].id);
      }
      Alert.alert(
        '¡Dirección agregada!',
        `Se agregó y seleccionó tu ubicación actual como dirección de entrega:\n${calle} ${numero}, ${ciudad}`
      );
    } catch (e: any) {
      Alert.alert('Error', e.message || 'No se pudo guardar la dirección');
    }
  };

  // Obtiene GPS y crea una dirección para el checkout.
  const handleUsarUbicacionActualCheckout = async () => {
    setObteniendoGps(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      const res = await obtenerUbicacionActual();
      if (!res.ok) {
        if (res.code === 'permission_denied' && !res.canAskAgain) {
          Alert.alert(
            'Permiso bloqueado',
            'Para usar tu ubicación actual debés habilitar el permiso desde los ajustes de la aplicación.',
            [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Abrir Ajustes', onPress: abrirAjustesUbicacion },
            ]
          );
        } else {
          Alert.alert('Ubicación', res.message);
        }
        return;
      }

      const acc = res.ubicacion.accuracy ?? 999;
      if (acc > MAX_ACCURACY_METERS) {
        Alert.alert(
          'Precisión insuficiente',
          `La precisión actual es ±${Math.round(acc)} m (recomendado ±${MAX_ACCURACY_METERS} m o menor). ¿Deseas usar esta ubicación igualmente?`,
          [
            { text: 'Reintentar', style: 'cancel' },
            { text: 'Usar igualmente', onPress: () => crearDireccionDesdeGps(res) },
          ]
        );
      } else {
        await crearDireccionDesdeGps(res);
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo obtener la ubicación.');
    } finally {
      setObteniendoGps(false);
    }
  };

  // Consulta las direcciones disponibles del usuario.
  const cargarDirecciones = async () => {
    setLoading(true);
    setError(null);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      const dirs = await apiService.listarDirecciones();
      setDirecciones(dirs);
      if (dirs.length > 0) {
        setDireccionSeleccionada(dirs[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Error al cargar direcciones');
    } finally {
      setLoading(false);
    }
  };

  // Calcula subtotal, descuento, envío y total con la API.
  const calcularResumen = async () => {
    if (!direccionSeleccionada) return;
    setCalculando(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      const model: CheckoutModel = {
        direccionId: direccionSeleccionada,
        metodoEnvio,
        metodoPago,
        codigoCupon: codigoCupon.trim() || null,
      };
      const res = await apiService.calcularResumenCheckout(model);
      setResumen(res);
    } catch (err: any) {
      Alert.alert('Atención', err.message || 'Error al calcular resumen de compra');
    } finally {
      setCalculando(false);
    }
  };

  // Efecto de React: ejecuta la lógica indicada al montar o cuando cambian las dependencias.
  useEffect(() => {
    cargarDirecciones();
  }, []);

  // Efecto de React: ejecuta la lógica indicada al montar o cuando cambian las dependencias.
  useEffect(() => {
    if (direccionSeleccionada) {
      calcularResumen();
    }
  }, [direccionSeleccionada, metodoEnvio, metodoPago]);

  // Aplica el cupón escrito y recalcula el resumen.
  const handleAplicarCupon = () => {
    calcularResumen();
  };

  // Valida el checkout y confirma el pedido contra la API.
  const handleConfirmarPedido = async () => {
    if (!direccionSeleccionada) {
      Alert.alert('Atención', 'Selecciona una dirección de envío.');
      return;
    }

    setConfirmando(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      const model: CheckoutModel = {
        direccionId: direccionSeleccionada,
        metodoEnvio,
        metodoPago,
        codigoCupon: codigoCupon.trim() || null,
      };
      const result = await apiService.confirmarCheckout(model);
      Alert.alert('¡Compra Exitosa!', `Tu pedido #${result.pedidoId} ha sido registrado.`, [
        { text: 'Ver Pedido', onPress: () => onNavigate('PedidoDetalle', { pedidoId: result.pedidoId, origen: 'MisPedidos' }) },
      ]);
    } catch (err: any) {
      Alert.alert('Error al confirmar', err.message || 'Ocurrió un error al procesar el pedido');
    } finally {
      setConfirmando(false);
    }
  };

  if (loading) {
    // Renderiza el estado de carga mientras se consultan las direcciones.
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0d6efd" />
      </View>
    );
  }

  // Construye el JSX visible que devuelve este componente.
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.titulo}>Finalizar Compra</Text>

      {/* Direcciones */}
      <View style={styles.section}>
        <Text style={styles.subTitulo}>1. Dirección de Envío</Text>
        {direcciones.length === 0 ? (
          <View>
            <Text style={styles.emptyText}>No tenés direcciones registradas.</Text>
            <TouchableOpacity style={styles.btnAgregarDir} onPress={() => onNavigate('Perfil')}>
              <Text style={styles.btnAgregarDirText}>+ Agregar Dirección en Perfil</Text>
            </TouchableOpacity>
          </View>
        ) : (
          direcciones.map((dir) => (
            <TouchableOpacity
              key={dir.id}
              style={[styles.radioCard, direccionSeleccionada === dir.id && styles.radioCardActive]}
              onPress={() => setDireccionSeleccionada(dir.id)}
            >
              <Text style={styles.radioTitle}>
                {dir.calle} {dir.numero}
              </Text>
              <Text style={styles.radioSub}>
                {dir.ciudad}, {dir.departamento} ({dir.codigoPostal})
              </Text>
            </TouchableOpacity>
          ))
        )}

        <TouchableOpacity
          style={[styles.btnGpsCheckout, obteniendoGps && styles.btnDisabled]}
          onPress={handleUsarUbicacionActualCheckout}
          disabled={obteniendoGps}
        >
          {obteniendoGps ? (
            <ActivityIndicator color="#0d6efd" size="small" />
          ) : (
            <Text style={styles.btnGpsCheckoutText}>📍 Usar mi ubicación actual (GPS)</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Método de Envío */}
      <View style={styles.section}>
        <Text style={styles.subTitulo}>2. Método de Envío</Text>

        <TouchableOpacity
          style={[styles.radioCard, metodoEnvio === MetodoEnvio.Estandar && styles.radioCardActive]}
          onPress={() => setMetodoEnvio(MetodoEnvio.Estandar)}
        >
          <Text style={styles.radioTitle}>Envío Estándar ($ 250)</Text>
          <Text style={styles.radioSub}>Entrega estimada en 3 a 5 días hábiles</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.radioCard, metodoEnvio === MetodoEnvio.Express && styles.radioCardActive]}
          onPress={() => setMetodoEnvio(MetodoEnvio.Express)}
        >
          <Text style={styles.radioTitle}>Envío Express ($ 450)</Text>
          <Text style={styles.radioSub}>Entrega estimada en 24 a 48 hs</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.radioCard,
            metodoEnvio === MetodoEnvio.RetiroEnLocal && styles.radioCardActive,
          ]}
          onPress={() => setMetodoEnvio(MetodoEnvio.RetiroEnLocal)}
        >
          <Text style={styles.radioTitle}>Retiro en Local ($ 0)</Text>
          <Text style={styles.radioSub}>Retirás en nuestra sucursal central</Text>
        </TouchableOpacity>
      </View>

      {/* Método de Pago */}
      <View style={styles.section}>
        <Text style={styles.subTitulo}>3. Método de Pago</Text>

        <TouchableOpacity
          style={[
            styles.radioCard,
            metodoPago === MetodoPago.TarjetaSimulada && styles.radioCardActive,
          ]}
          onPress={() => setMetodoPago(MetodoPago.TarjetaSimulada)}
        >
          <Text style={styles.radioTitle}>Tarjeta Simulado (Pago inmediato)</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.radioCard, metodoPago === MetodoPago.Transferencia && styles.radioCardActive]}
          onPress={() => setMetodoPago(MetodoPago.Transferencia)}
        >
          <Text style={styles.radioTitle}>Transferencia Bancaria (Pendiente de aprobación)</Text>
        </TouchableOpacity>
      </View>

      {/* Cupón */}
      <View style={styles.section}>
        <Text style={styles.subTitulo}>4. Cupón de Descuento</Text>
        <View style={styles.cuponRow}>
          <TextInput
            style={styles.cuponInput}
            placeholder="Código de cupón"
            value={codigoCupon}
            onChangeText={setCodigoCupon}
            autoCapitalize="characters"
          />
          <TouchableOpacity style={styles.btnAplicar} onPress={handleAplicarCupon}>
            <Text style={styles.btnAplicarText}>Aplicar</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Resumen */}
      {resumen && (
        <View style={styles.resumenCard}>
          <Text style={styles.subTitulo}>Resumen de la Orden</Text>
          <View style={styles.resumenRow}>
            <Text style={styles.resumenLabel}>Subtotal:</Text>
            <Text style={styles.resumenVal}>$ {resumen.subtotal.toLocaleString('es-UY')}</Text>
          </View>
          {resumen.descuento > 0 && (
            <View style={styles.resumenRow}>
              <Text style={[styles.resumenLabel, { color: '#198754' }]}>Descuento:</Text>
              <Text style={[styles.resumenVal, { color: '#198754' }]}>
                - $ {resumen.descuento.toLocaleString('es-UY')}
              </Text>
            </View>
          )}
          <View style={styles.resumenRow}>
            <Text style={styles.resumenLabel}>Costo Envío:</Text>
            <Text style={styles.resumenVal}>$ {resumen.costoEnvio.toLocaleString('es-UY')}</Text>
          </View>

          <View style={[styles.resumenRow, styles.totalBorder]}>
            <Text style={styles.totalLabel}>Total Final:</Text>
            <Text style={styles.totalVal}>$ {resumen.total.toLocaleString('es-UY')}</Text>
          </View>

          <TouchableOpacity
            style={styles.btnConfirmar}
            onPress={handleConfirmarPedido}
            disabled={confirmando || !direccionSeleccionada}
          >
            <Text style={styles.btnConfirmarText}>
              {confirmando ? 'Procesando...' : 'Confirmar Compra'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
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
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#212529',
  },
  section: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  subTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#212529',
  },
  emptyText: {
    color: '#6c757d',
    marginBottom: 8,
  },
  btnAgregarDir: {
    backgroundColor: '#0d6efd',
    padding: 8,
    borderRadius: 4,
    alignItems: 'center',
  },
  btnAgregarDirText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  radioCard: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ced4da',
    borderRadius: 6,
    padding: 12,
    marginBottom: 8,
  },
  radioCardActive: {
    borderColor: '#0d6efd',
    backgroundColor: '#e7f1ff',
  },
  radioTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#212529',
  },
  radioSub: {
    fontSize: 12,
    color: '#6c757d',
    marginTop: 2,
  },
  cuponRow: {
    flexDirection: 'row',
  },
  cuponInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ced4da',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    backgroundColor: '#fff',
  },
  btnAplicar: {
    backgroundColor: '#495057',
    paddingHorizontal: 16,
    borderRadius: 6,
    justifyContent: 'center',
  },
  btnAplicarText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  resumenCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dee2e6',
    marginBottom: 30,
  },
  resumenRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  resumenLabel: {
    fontSize: 14,
    color: '#495057',
  },
  resumenVal: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  totalBorder: {
    borderTopWidth: 1,
    borderTopColor: '#dee2e6',
    paddingTop: 10,
    marginTop: 6,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  totalVal: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#198754',
  },
  btnConfirmar: {
    backgroundColor: '#198754',
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 15,
  },
  btnConfirmarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  btnGpsCheckout: {
    backgroundColor: '#e7f1ff',
    borderWidth: 1,
    borderColor: '#0d6efd',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 10,
  },
  btnGpsCheckoutText: {
    color: '#0d6efd',
    fontWeight: 'bold',
    fontSize: 13,
  },
  btnDisabled: {
    opacity: 0.6,
  },
});
