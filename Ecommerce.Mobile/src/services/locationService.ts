// Servicio de ubicación: solicita permisos, obtiene GPS y convierte coordenadas en dirección.

import * as Location from 'expo-location';
import { Linking } from 'react-native';

// Precisión máxima aceptada para considerar válida una ubicación.
export const MAX_ACCURACY_METERS = 50;

// Datos de ubicación obtenidos desde el dispositivo.
export interface DeviceLocation {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  capturedAt: string;
}

// Dirección construida a partir de coordenadas GPS.
export interface DireccionGeocodificada {
  calle: string;
  numero: string;
  ciudad: string;
  departamento: string;
  codigoPostal: string;
  direccionCompleta: string;
}

// Resultado discriminado de la solicitud de ubicación.
export type ResultadoUbicacion =
  | {
      ok: true;
      ubicacion: DeviceLocation;
      direccion?: DireccionGeocodificada;
    }
  | {
      ok: false;
      code: 'permission_denied' | 'location_unavailable' | 'unknown_error';
      canAskAgain: boolean;
      message: string;
    };

// Solicita permiso, valida el GPS y obtiene ubicación con geocodificación.
export async function obtenerUbicacionActual(): Promise<ResultadoUbicacion> {
  let permission = await Location.getForegroundPermissionsAsync();

  if (!permission.granted) {
    permission = await Location.requestForegroundPermissionsAsync();
  }

  if (!permission.granted) {
    return {
      ok: false,
      code: 'permission_denied',
      canAskAgain: permission.canAskAgain,
      message: 'La aplicación no tiene permiso para acceder a la ubicación.',
    };
  }

  const servicesEnabled = await Location.hasServicesEnabledAsync();

  if (!servicesEnabled) {
    return {
      ok: false,
      code: 'location_unavailable',
      canAskAgain: true,
      message: 'Activá la ubicación o el GPS del teléfono e intentá nuevamente.',
    };
  }

  // Bloque protegido: intenta la operación y controla cualquier error.
  try {
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    const ubicacion: DeviceLocation = {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
      capturedAt: new Date().toISOString(),
    };

    let direccion: DireccionGeocodificada | undefined;

    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      const geocoded = await Location.reverseGeocodeAsync({
        latitude: ubicacion.latitude,
        longitude: ubicacion.longitude,
      });

      if (geocoded && geocoded.length > 0) {
        const item = geocoded[0];
        const calle = item.street || item.name || '';
        const numero = item.streetNumber || '';
        const ciudad = item.city || item.subregion || item.district || '';
        const departamento = item.region || item.subregion || '';
        const codigoPostal = item.postalCode || '';

        const partes = [
          calle ? `${calle} ${numero}`.trim() : '',
          ciudad,
          departamento,
        ].filter(Boolean);

        direccion = {
          calle,
          numero,
          ciudad,
          departamento,
          codigoPostal,
          direccionCompleta: partes.join(', ') || `${ubicacion.latitude.toFixed(6)}, ${ubicacion.longitude.toFixed(6)}`,
        };
      }
    } catch {
      // Reverse geocode fallo pero la ubicacion GPS es valida
    }

    return {
      ok: true,
      ubicacion,
      direccion,
    };
  } catch {
    return {
      ok: false,
      code: 'unknown_error',
      canAskAgain: true,
      message: 'No fue posible obtener la ubicación GPS. Probá nuevamente en unos segundos.',
    };
  }
}

// Abre la configuración del sistema para habilitar permisos de ubicación.
export function abrirAjustesUbicacion(): void {
  Linking.openSettings();
}
