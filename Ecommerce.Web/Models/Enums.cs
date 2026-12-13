namespace Ecommerce.Web.Models;

// Copias de los enums de la API (viajan como números en el JSON)
public enum EstadoPedido { Pendiente, Pagado, Enviado, Entregado, Cancelado }
public enum MetodoPago { TarjetaSimulada, Transferencia }
public enum MetodoEnvio { RetiroEnLocal, Estandar, Express }
public enum TipoMovimiento { Ingreso, Ajuste, Venta, Devolucion }
public enum TipoDescuento { Porcentaje, MontoFijo }
