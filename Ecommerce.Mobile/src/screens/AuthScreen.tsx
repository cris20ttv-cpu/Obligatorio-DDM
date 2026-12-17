// Pantalla de inicio de sesión y registro.

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

// Contrato de propiedades recibidas por el componente AuthScreen.
interface AuthScreenProps {
  modoInicial?: 'login' | 'registro';
  onNavigate: (pantalla: string, params?: any) => void;
}

// Pantalla de autenticación: cambia entre inicio de sesión y registro.
export const AuthScreen: React.FC<AuthScreenProps> = ({
  modoInicial = 'login',
  onNavigate,
}) => {
  const { login, registro } = useAuth();
  // Estado local: conserva esRegistro, setEsRegistro y permite actualizarlo con su setter.
  const [esRegistro, setEsRegistro] = useState<boolean>(modoInicial === 'registro');

  // Form states
  // Estado local: conserva email, setEmail y permite actualizarlo con su setter.
  const [email, setEmail] = useState('');
  // Estado local: conserva password, setPassword y permite actualizarlo con su setter.
  const [password, setPassword] = useState('');
  // Estado local: conserva nombre, setNombre y permite actualizarlo con su setter.
  const [nombre, setNombre] = useState('');
  // Estado local: conserva apellido, setApellido y permite actualizarlo con su setter.
  const [apellido, setApellido] = useState('');
  // Estado local: conserva loading, setLoading y permite actualizarlo con su setter.
  const [loading, setLoading] = useState(false);

  // Valida el formulario y ejecuta inicio de sesión o registro.
  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Atención', 'Por favor ingresá email y contraseña.');
      return;
    }

    setLoading(true);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      if (esRegistro) {
        if (!nombre.trim() || !apellido.trim()) {
          Alert.alert('Atención', 'Nombre y apellido son obligatorios.');
          setLoading(false);
          return;
        }
        await registro({ email, password, nombre, apellido });
        Alert.alert('¡Bienvenido!', 'Registro e inicio de sesión exitoso.');
      } else {
        await login({ email, password });
      }
      onNavigate('Catalogo');
    } catch (err: any) {
      Alert.alert('Error de Autenticación', err.message || 'Error al procesar solicitud');
    } finally {
      setLoading(false);
    }
  };

  // Construye el JSX visible que devuelve este componente.
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.titulo}>{esRegistro ? 'Crear Cuenta' : 'Iniciar Sesión'}</Text>

        {esRegistro && (
          <>
            <Text style={styles.label}>Nombre:</Text>
            <TextInput
              style={styles.input}
              placeholder="Ana"
              value={nombre}
              onChangeText={setNombre}
            />

            <Text style={styles.label}>Apellido:</Text>
            <TextInput
              style={styles.input}
              placeholder="Pérez"
              value={apellido}
              onChangeText={setApellido}
            />
          </>
        )}

        <Text style={styles.label}>Email:</Text>
        <TextInput
          style={styles.input}
          placeholder="ejemplo@tienda.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Contraseña:</Text>
        <TextInput
          style={styles.input}
          placeholder="******"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.btnSubmit} onPress={handleSubmit} disabled={loading}>
          <Text style={styles.btnSubmitText}>
            {loading ? 'Cargando...' : esRegistro ? 'Registrarse' : 'Ingresar'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.toggleBtn}
          onPress={() => setEsRegistro(!esRegistro)}
        >
          <Text style={styles.toggleText}>
            {esRegistro
              ? '¿Ya tenés cuenta? Iniciar sesión'
              : '¿No tenés cuenta? Registrate acá'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

// Estilos visuales del componente creados con StyleSheet.
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    padding: 20,
    justifyContent: 'center',
    minHeight: '100%',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 20,
    borderWidth: 1,
    borderColor: '#dee2e6',
    elevation: 3,
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#212529',
  },
  label: {
    fontSize: 14,
    color: '#495057',
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ced4da',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
  },
  btnSubmit: {
    backgroundColor: '#0d6efd',
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 10,
  },
  btnSubmitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  toggleBtn: {
    marginTop: 18,
    alignItems: 'center',
  },
  toggleText: {
    color: '#0d6efd',
    fontSize: 14,
  },
});
