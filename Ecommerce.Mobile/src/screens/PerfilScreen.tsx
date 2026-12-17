// Pantalla de perfil, direcciones y ubicación GPS.

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { apiService } from '../services/api.service';
import { PerfilDto, DireccionDto } from '../types/api.types';
import { useAuth } from '../context/AuthContext';
import {
  obtenerUbicacionActual,
  abrirAjustesUbicacion,
  MAX_ACCURACY_METERS,
} from '../services/locationService';

// Contrato de propiedades recibidas por el componente PerfilScreen.
interface PerfilScreenProps {
  onNavigate: (pantalla: string, params?: any) => void;
}

// Pantalla de perfil: administra datos personales, direcciones y GPS.
export const PerfilScreen: React.FC<PerfilScreenProps> = ({ onNavigate }) => {
  const { logout } = useAuth();
  // Estado local: conserva perfil, setPerfil y permite actualizarlo con su setter.
  const [perfil, setPerfil] = useState<PerfilDto>({ nombre: '', apellido: '', email: '' });
  // Estado local: conserva direcciones, setDirecciones y permite actualizarlo con su setter.
  const [direcciones, setDirecciones] = useState<DireccionDto[]>([]);
  // Estado local: conserva loading, setLoading y permite actualizarlo con su setter.
  const [loading, setLoading] = useState<boolean>(true);
  // Estado local: conserva guardandoPerfil, setGuardandoPerfil y permite actualizarlo con su setter.
  const [guardandoPerfil, setGuardandoPerfil] = useState<boolean>(false);

  // Form nueva direccion
  // Estado local: conserva nuevaCalle, setNuevaCalle y permite actualizarlo con su setter.
  const [nuevaCalle, setNuevaCalle] = useState('');
  // Estado local: conserva nuevoNumero, setNuevoNumero y permite actualizarlo con su setter.
  const [nuevoNumero, setNuevoNumero] = useState('');
  // Estado local: conserva nuevaCiudad, setNuevaCiudad y permite actualizarlo con su setter.
  const [nuevaCiudad, setNuevaCiudad] = useState('');
  // Estado local: conserva nuevoDepartamento, setNuevoDepartamento y permite actualizarlo con su setter.
  const [nuevoDepartamento, setNuevoDepartamento] = useState('');
  // Estado local: conserva nuevoCP, setNuevoCP y permite actualizarlo con su setter.
  const [nuevoCP, setNuevoCP] = useState('');
  // Estado local: conserva guardandoDir, setGuardandoDir y permite actualizarlo con su setter.
  const [guardandoDir, setGuardandoDir] = useState(false);

  // Estado para GPS / Geolocalización
  // Estado local: conserva obteniendoGps, setObteniendoGps y permite actualizarlo con su setter.
  const [obteniendoGps, setObteniendoGps] = useState(false);
  // Estado local: conserva ubicacionDetectada, setUbicacionDetectada y permite actualizarlo con su setter.
  const [ubicacionDetectada, setUbicacionDetectada] = useState<{
    latitude: number;
    longitude: number;
    accuracy: number | null;
    direccionTexto: string;
  } | null>(null);

  // Completa los campos de dirección con los datos obtenidos por GPS.
  const aplicarUbicacionGps = (res: any) => {
    const dir = res.direccion;
    if (dir) {
      if (dir.calle) setNuevaCalle(dir.calle);
      if (dir.numero) setNuevoNumero(dir.numero);
      if (dir.ciudad) setNuevaCiudad(dir.ciudad);
      if (dir.departamento) setNuevoDepartamento(dir.departamento);
      if (dir.codigoPostal) setNuevoCP(dir.codigoPostal);
    }
    setUbicacionDetectada({
      latitude: res.ubicacion.latitude,
      longitude: res.ubicacion.longitude,
      accuracy: res.ubicacion.accuracy,
      direccionTexto: dir?.direccionCompleta || `${res.ubicacion.latitude.toFixed(6)}, ${res.ubicacion.longitude.toFixed(6)}`,
    });
  };

  // Obtiene ubicación GPS y completa el formulario de dirección.
  const handleUsarUbicacionActual = async () => {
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
          `La precisión actual es ±${Math.round(acc)} m (recomendado ±${MAX_ACCURACY_METERS} m o menor). ¿Deseas autocompletar la dirección con esta lectura?`,
          [
            { text: 'Reintentar', style: 'cancel' },
            { text: 'Usar igualmente', onPress: () => aplicarUbicacionGps(res) },
          ]
        );
      } else {
        aplicarUbicacionGps(res);
        Alert.alert(
          '¡Ubicación detectada!',
          `Se obtuvo tu ubicación con precisión de ±${Math.round(acc)} m y se autocompletaron los campos de la dirección.`
        );
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo obtener la ubicación.');
    } finally {
      setObteniendoGps(false);
    }
  };

  // Carga desde la API los datos necesarios para la pantalla actual.
  const cargarDatos = async () => {
    setLoading(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      const [p, dirs] = await Promise.all([
        apiService.obtenerPerfil(),
        apiService.listarDirecciones(),
      ]);
      setPerfil(p);
      setDirecciones(dirs);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Error al cargar perfil');
    } finally {
      setLoading(false);
    }
  };

  // Efecto de React: ejecuta la lógica indicada al montar o cuando cambian las dependencias.
  useEffect(() => {
    cargarDatos();
  }, []);

  // Valida y guarda los datos personales del usuario.
  const handleGuardarPerfil = async () => {
    if (!perfil.nombre.trim() || !perfil.apellido.trim()) {
      Alert.alert('Atención', 'Nombre y apellido son obligatorios.');
      return;
    }

    setGuardandoPerfil(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      await apiService.actualizarPerfil(perfil);
      Alert.alert('Éxito', 'Perfil actualizado correctamente.');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo actualizar el perfil');
    } finally {
      setGuardandoPerfil(false);
    }
  };

  // Valida y crea una nueva dirección para el usuario.
  const handleCrearDireccion = async () => {
    if (!nuevaCalle || !nuevoNumero || !nuevaCiudad || !nuevoDepartamento || !nuevoCP) {
      Alert.alert('Atención', 'Todos los campos de la dirección son obligatorios.');
      return;
    }

    setGuardandoDir(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      await apiService.crearDireccion({
        calle: nuevaCalle,
        numero: nuevoNumero,
        ciudad: nuevaCiudad,
        departamento: nuevoDepartamento,
        codigoPostal: nuevoCP,
      });
      setNuevaCalle('');
      setNuevoNumero('');
      setNuevaCiudad('');
      setNuevoDepartamento('');
      setNuevoCP('');
      Alert.alert('Éxito', 'Dirección agregada.');
      cargarDatos();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo agregar la dirección');
    } finally {
      setGuardandoDir(false);
    }
  };

  // Elimina una dirección seleccionada y actualiza la lista.
  const handleEliminarDireccion = async (id: number) => {
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      await apiService.eliminarDireccion(id);
      cargarDatos();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo eliminar la dirección');
    }
  };

  // Cierra la sesión y vuelve al catálogo.
  const handleCerrarSesion = () => {
    logout();
    onNavigate('Catalogo');
  };

  if (loading) {
    // Renderiza el estado de carga mientras se consulta el perfil.
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0d6efd" />
      </View>
    );
  }

  // Construye el JSX visible que devuelve este componente.
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.titulo}>Mi Perfil</Text>

      {/* Datos Personales */}
      <View style={styles.card}>
        <Text style={styles.subTitulo}>Datos Personales</Text>

        <Text style={styles.label}>Email (Lectura):</Text>
        <TextInput style={[styles.input, styles.inputDisabled]} value={perfil.email} editable={false} />

        <Text style={styles.label}>Nombre:</Text>
        <TextInput
          style={styles.input}
          value={perfil.nombre}
          onChangeText={(val) => setPerfil({ ...perfil, nombre: val })}
        />

        <Text style={styles.label}>Apellido:</Text>
        <TextInput
          style={styles.input}
          value={perfil.apellido}
          onChangeText={(val) => setPerfil({ ...perfil, apellido: val })}
        />

        <TouchableOpacity
          style={styles.btnGuardar}
          onPress={handleGuardarPerfil}
          disabled={guardandoPerfil}
        >
          <Text style={styles.btnGuardarText}>
            {guardandoPerfil ? 'Guardando...' : 'Guardar Cambios'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Direcciones */}
      <View style={styles.card}>
        <Text style={styles.subTitulo}>Mis Direcciones</Text>

        {direcciones.map((d) => (
          <View key={d.id} style={styles.dirItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.dirCalle}>
                {d.calle} {d.numero}
              </Text>
              <Text style={styles.dirSub}>
                {d.ciudad}, {d.departamento} ({d.codigoPostal})
              </Text>
            </View>
            <TouchableOpacity onPress={() => handleEliminarDireccion(d.id)}>
              <Text style={styles.btnEliminar}>Eliminar</Text>
            </TouchableOpacity>
          </View>
        ))}

        <Text style={[styles.subTitulo, { marginTop: 15 }]}>Nueva Dirección</Text>

        <TouchableOpacity
          style={[styles.btnGps, obteniendoGps && styles.btnDisabled]}
          onPress={handleUsarUbicacionActual}
          disabled={obteniendoGps}
        >
          {obteniendoGps ? (
            <ActivityIndicator color="#0d6efd" size="small" />
          ) : (
            <Text style={styles.btnGpsText}>📍 Usar mi ubicación actual (GPS)</Text>
          )}
        </TouchableOpacity>

        {ubicacionDetectada && (
          <View style={styles.gpsInfoBox}>
            <Text style={styles.gpsInfoTitle}>Ubicación actual detectada:</Text>
            <Text style={styles.gpsInfoAddress}>{ubicacionDetectada.direccionTexto}</Text>
            <View style={styles.gpsCoordsRow}>
              <Text style={styles.gpsCoordsText}>
                {ubicacionDetectada.latitude.toFixed(6)}, {ubicacionDetectada.longitude.toFixed(6)}
              </Text>
              <Text
                style={[
                  styles.gpsAccuracyBadge,
                  (ubicacionDetectada.accuracy ?? 999) <= MAX_ACCURACY_METERS
                    ? styles.gpsAccuracyGood
                    : styles.gpsAccuracyWarning,
                ]}
              >
                ±{Math.round(ubicacionDetectada.accuracy ?? 0)} m
              </Text>
            </View>
          </View>
        )}

        <TextInput
          style={styles.input}
          placeholder="Calle"
          value={nuevaCalle}
          onChangeText={setNuevaCalle}
        />
        <TextInput
          style={styles.input}
          placeholder="Número"
          value={nuevoNumero}
          onChangeText={setNuevoNumero}
        />
        <TextInput
          style={styles.input}
          placeholder="Ciudad"
          value={nuevaCiudad}
          onChangeText={setNuevaCiudad}
        />
        <TextInput
          style={styles.input}
          placeholder="Departamento"
          value={nuevoDepartamento}
          onChangeText={setNuevoDepartamento}
        />
        <TextInput
          style={styles.input}
          placeholder="Código Postal"
          value={nuevoCP}
          onChangeText={setNuevoCP}
        />

        <TouchableOpacity
          style={styles.btnAgregarDir}
          onPress={handleCrearDireccion}
          disabled={guardandoDir}
        >
          <Text style={styles.btnAgregarDirText}>
            {guardandoDir ? 'Agregando...' : '+ Agregar Dirección'}
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.btnLogout} onPress={handleCerrarSesion}>
        <Text style={styles.btnLogoutText}>Cerrar Sesión</Text>
      </TouchableOpacity>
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
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  subTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#212529',
  },
  label: {
    fontSize: 13,
    color: '#495057',
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ced4da',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 10,
  },
  inputDisabled: {
    backgroundColor: '#e9ecef',
    color: '#6c757d',
  },
  btnGuardar: {
    backgroundColor: '#0d6efd',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 5,
  },
  btnGuardarText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  dirItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f3f5',
  },
  dirCalle: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  dirSub: {
    fontSize: 12,
    color: '#6c757d',
  },
  btnEliminar: {
    color: '#dc3545',
    fontSize: 12,
    fontWeight: 'bold',
  },
  btnAgregarDir: {
    backgroundColor: '#198754',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 5,
  },
  btnAgregarDirText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  btnGps: {
    backgroundColor: '#e7f1ff',
    borderWidth: 1,
    borderColor: '#0d6efd',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 12,
  },
  btnGpsText: {
    color: '#0d6efd',
    fontWeight: 'bold',
    fontSize: 14,
  },
  gpsInfoBox: {
    backgroundColor: '#EFF7FB',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#b6d4fe',
  },
  gpsInfoTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#084298',
    marginBottom: 2,
  },
  gpsInfoAddress: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 4,
  },
  gpsCoordsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gpsCoordsText: {
    fontSize: 11,
    color: '#6c757d',
  },
  gpsAccuracyBadge: {
    fontSize: 11,
    fontWeight: 'bold',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  gpsAccuracyGood: {
    backgroundColor: '#d1e7dd',
    color: '#0f5132',
  },
  gpsAccuracyWarning: {
    backgroundColor: '#fff3cd',
    color: '#664d03',
  },
  btnDisabled: {
    opacity: 0.6,
  },
  btnLogout: {
    backgroundColor: '#dc3545',
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 30,
  },
  btnLogoutText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
