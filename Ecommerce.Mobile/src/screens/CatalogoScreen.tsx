// Pantalla de catálogo con búsqueda, filtros y paginación.

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Image,
} from 'react-native';
import { apiService, BASE_URL } from '../services/api.service';
import { ProductoDto, CategoriaDto, FiltroProductos } from '../types/api.types';

// Contrato de propiedades recibidas por el componente CatalogoScreen.
interface CatalogoScreenProps {
  onNavigate: (pantalla: string, params?: any) => void;
}

// Pantalla de catálogo: controla filtros, productos y paginación.
export const CatalogoScreen: React.FC<CatalogoScreenProps> = ({ onNavigate }) => {
  // Estado local: conserva productos, setProductos y permite actualizarlo con su setter.
  const [productos, setProductos] = useState<ProductoDto[]>([]);
  // Estado local: conserva categorias, setCategorias y permite actualizarlo con su setter.
  const [categorias, setCategorias] = useState<CategoriaDto[]>([]);
  // Estado local: conserva loading, setLoading y permite actualizarlo con su setter.
  const [loading, setLoading] = useState<boolean>(true);
  // Estado local: conserva error, setError y permite actualizarlo con su setter.
  const [error, setError] = useState<string | null>(null);
  // Estado local: conserva totalPaginas, setTotalPaginas y permite actualizarlo con su setter.
  const [totalPaginas, setTotalPaginas] = useState<number>(1);

  // Referencia mutable: conserva flatListRef sin provocar un render adicional.
  const flatListRef = useRef<FlatList>(null);

  // Estado local: conserva filtro, setFiltro y permite actualizarlo con su setter.
  const [filtro, setFiltro] = useState<FiltroProductos>({
    texto: '',
    categoriaId: undefined,
    pagina: 1,
    tamanioPagina: 8,
  });

  // Carga desde la API los datos necesarios para la pantalla actual.
  const cargarDatos = async (filtroAUsar: FiltroProductos = filtro) => {
    setLoading(true);
    setError(null);
    // Bloque protegido: intenta la operación y controla cualquier error.
    try {
      const [cats, resProd] = await Promise.all([
        apiService.listarCategorias(),
        apiService.listarProductos(filtroAUsar),
      ]);
      setCategorias(cats);
      setProductos(resProd.items);
      setTotalPaginas(resProd.totalPaginas || 1);
    } catch (err: any) {
      setError(err.message || 'Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  // Efecto de React: ejecuta la lógica indicada al montar o cuando cambian las dependencias.
  useEffect(() => {
    cargarDatos();
  }, [filtro.categoriaId, filtro.pagina]);

  // Aplica el texto y los filtros actuales desde la primera página.
  const handleBuscar = () => {
    const nuevoFiltro = { ...filtro, pagina: 1 };
    setFiltro(nuevoFiltro);
    cargarDatos(nuevoFiltro);
  };

  // Cambia la página seleccionada y solicita ese conjunto de productos.
  const irAPagina = (nuevaPagina: number) => {
    if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas && nuevaPagina !== filtro.pagina) {
      setFiltro((prev) => ({ ...prev, pagina: nuevaPagina }));
      flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    }
  };

  // Construye los botones de páginas visibles y sus estados.
  const renderPaginacion = () => {
    if (totalPaginas <= 1) return null;

    const maxVisibles = 5;
    let inicio = Math.max(1, filtro.pagina - Math.floor(maxVisibles / 2));
    let fin = inicio + maxVisibles - 1;
    if (fin > totalPaginas) {
      fin = totalPaginas;
      inicio = Math.max(1, fin - maxVisibles + 1);
    }
    const paginas = Array.from({ length: fin - inicio + 1 }, (_, i) => inicio + i);

    const puedeRetroceder = filtro.pagina > 1;
    const puedeAvanzar = filtro.pagina < totalPaginas;

    // Construye el bloque de navegación de páginas.
    // Construye el bloque de navegación de páginas.
    return (
      <View style={styles.paginacionContainer}>
        <TouchableOpacity
          disabled={!puedeRetroceder}
          onPress={() => irAPagina(filtro.pagina - 1)}
          style={[styles.paginacionBtnNav, !puedeRetroceder && styles.paginacionBtnNavDisabled]}
          activeOpacity={0.7}
        >
          <Text style={[styles.paginacionBtnNavText, !puedeRetroceder && styles.paginacionTextDisabled]}>
            ‹ Anterior
          </Text>
        </TouchableOpacity>

        <View style={styles.paginacionNumerosRow}>
          {paginas.map((p) => {
            const esActiva = p === filtro.pagina;
            return (
              <TouchableOpacity
                key={`pag-${p}`}
                onPress={() => irAPagina(p)}
                style={[styles.paginacionNumeroBtn, esActiva && styles.paginacionNumeroBtnActivo]}
                activeOpacity={0.7}
              >
                <Text style={[styles.paginacionNumeroText, esActiva && styles.paginacionNumeroTextActivo]}>
                  {p}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          disabled={!puedeAvanzar}
          onPress={() => irAPagina(filtro.pagina + 1)}
          style={[styles.paginacionBtnNav, !puedeAvanzar && styles.paginacionBtnNavDisabled]}
          activeOpacity={0.7}
        >
          <Text style={[styles.paginacionBtnNavText, !puedeAvanzar && styles.paginacionTextDisabled]}>
            Siguiente ›
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  // Construye el JSX visible que devuelve este componente.
  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Catálogo de Productos</Text>

      <View style={styles.filtroContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar producto..."
          value={filtro.texto}
          onChangeText={(val) => setFiltro({ ...filtro, texto: val })}
          onSubmitEditing={handleBuscar}
        />
        <TouchableOpacity style={styles.btnBuscar} onPress={handleBuscar}>
          <Text style={styles.btnBuscarText}>Buscar</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.catContainer}
        contentContainerStyle={styles.catContentContainer}
      >
        <TouchableOpacity
          style={[styles.catChip, !filtro.categoriaId && styles.catChipActive]}
          onPress={() => setFiltro({ ...filtro, categoriaId: undefined, pagina: 1 })}
        >
          <Text style={[styles.catChipText, !filtro.categoriaId && styles.catChipTextActive]}>
            Todas
          </Text>
        </TouchableOpacity>

        {categorias.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.catChip, filtro.categoriaId === cat.id && styles.catChipActive]}
            onPress={() => setFiltro({ ...filtro, categoriaId: cat.id, pagina: 1 })}
          >
            <Text style={[styles.catChipText, filtro.categoriaId === cat.id && styles.catChipTextActive]}>
              {cat.nombre}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {error && <Text style={styles.errorText}>{error}</Text>}

      {loading ? (
        <ActivityIndicator size="large" color="#0d6efd" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          ref={flatListRef}
          data={productos}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => onNavigate('ProductoDetalle', { productoId: item.id })}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.skuText}>{item.sku}</Text>
                <Text style={styles.categoriaBadge}>{item.categoria}</Text>
              </View>

              {item.imagenUrl ? (
                <Image
                  source={{
                    uri: item.imagenUrl.startsWith('http')
                      ? item.imagenUrl
                      : `${BASE_URL}/${item.imagenUrl.replace(/^\//, '')}`,
                  }}
                  style={styles.cardImage}
                  resizeMode="cover"
                />
              ) : null}

              <Text style={styles.prodNombre}>{item.nombre}</Text>
              <Text style={styles.prodDesc} numberOfLines={2}>
                {item.descripcion}
              </Text>

              <View style={styles.cardFooter}>
                <Text style={styles.precioText}>$ {item.precio.toLocaleString('es-UY')}</Text>
                <Text style={item.stock > 0 ? styles.stockOk : styles.stockOut}>
                  {item.stock > 0 ? `Stock: ${item.stock}` : 'Sin stock'}
                </Text>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No se encontraron productos.</Text>
          }
          ListFooterComponent={renderPaginacion}
        />
      )}
    </View>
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
  filtroContainer: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ced4da',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
  },
  btnBuscar: {
    backgroundColor: '#0d6efd',
    paddingHorizontal: 16,
    borderRadius: 6,
    justifyContent: 'center',
  },
  btnBuscarText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  catContainer: {
    height: 44,
    flexGrow: 0,
    marginBottom: 15,
  },
  catContentContainer: {
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  catChip: {
    backgroundColor: '#e9ecef',
    paddingHorizontal: 16,
    height: 36,
    borderRadius: 18,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  catChipActive: {
    backgroundColor: '#0d6efd',
  },
  catChipText: {
    color: '#495057',
    fontSize: 14,
    fontWeight: '500',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  catChipTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#dee2e6',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  skuText: {
    fontSize: 12,
    color: '#6c757d',
  },
  cardImage: {
    width: '100%',
    height: 150,
    borderRadius: 6,
    marginBottom: 8,
    backgroundColor: '#f8f9fa',
  },
  categoriaBadge: {
    fontSize: 12,
    backgroundColor: '#e2e3e5',
    color: '#383d41',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  prodNombre: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 4,
  },
  prodDesc: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  precioText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#198754',
  },
  stockOk: {
    color: '#0d6efd',
    fontSize: 13,
  },
  stockOut: {
    color: '#dc3545',
    fontSize: 13,
    fontWeight: 'bold',
  },
  errorText: {
    color: '#dc3545',
    marginBottom: 10,
  },
  emptyText: {
    textAlign: 'center',
    color: '#6c757d',
    marginTop: 20,
  },
  paginacionContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 8,
    marginTop: 10,
    marginBottom: 24,
  },
  paginacionBtnNav: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ced4da',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  paginacionBtnNavDisabled: {
    backgroundColor: '#f8f9fa',
    borderColor: '#e9ecef',
    opacity: 0.6,
  },
  paginacionBtnNavText: {
    color: '#0d6efd',
    fontSize: 14,
    fontWeight: '600',
  },
  paginacionTextDisabled: {
    color: '#adb5bd',
  },
  paginacionNumerosRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  paginacionNumeroBtn: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ced4da',
    width: 36,
    height: 36,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 3,
  },
  paginacionNumeroBtnActivo: {
    backgroundColor: '#0d6efd',
    borderColor: '#0d6efd',
  },
  paginacionNumeroText: {
    color: '#212529',
    fontSize: 14,
    fontWeight: '600',
  },
  paginacionNumeroTextActivo: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
