namespace Ecommerce.Api.Entities;

public enum EstadoPedido { Pendiente, Pagado, Enviado, Entregado, Cancelado }

public enum MetodoPago { TarjetaSimulada, Transferencia }

public enum MetodoEnvio { RetiroEnLocal, Estandar, Express }

public enum TipoMovimiento { Ingreso, Ajuste, Venta, Devolucion }

public enum TipoDescuento { Porcentaje, MontoFijo }
