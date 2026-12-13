# Tienda DDA — Obligatorio de Diseño y Desarrollo de Aplicaciones

Sistema de e-commerce con **Blazor Web App** y una **API REST** separada, en C# / .NET 10, con Entity Framework Core, SQL Server (LocalDB) y ASP.NET Core Identity.

## Requisitos

- Visual Studio 2026 con la carga de trabajo **ASP.NET y desarrollo web** (incluye el SDK de .NET 10 y SQL Server LocalDB).
- No hay que crear la base a mano: la API aplica la migración y carga los datos de ejemplo al iniciar.

## Cómo ejecutarlo

**Desde Visual Studio**

1. Abrir `Ecommerce.slnx`.
2. En la barra de herramientas, elegir el perfil de inicio **"Api + Web"** (viene en `Ecommerce.slnLaunch` y levanta los dos proyectos juntos).
3. Presionar **F5**. La primera vez, Visual Studio pregunta si confiar en el certificado HTTPS de desarrollo: responder **Sí**.
4. Se abre la tienda en `https://localhost:7002`. La API queda en `https://localhost:7001`.

## Usuarios de ejemplo

| Rol | Email | Contraseña |
|---|---|---|
| Administrador | `admin@tienda.com` | `Admin123!` |
| Cliente | `cliente@tienda.com` | `Cliente123!` |
| Cliente | `laura@tienda.com` | `Cliente123!` |

Datos que se cargan al crear la base: 4 categorías, 14 productos (uno inactivo), el cupón **`BIENVENIDA10`** (10 % en compras desde $ 1.000), direcciones para los dos clientes, 7 pedidos de los últimos meses en todos los estados (uno con cupón y uno cancelado), sus movimientos de stock y algunas reseñas. Así el historial y el panel de estadísticas tienen datos desde el principio.

## Arquitectura

```
Componente Blazor  →  Service web (HttpClient)  →  Controller  →  Service de la API  →  Repository (EF Core)  →  SQL Server
  Ecommerce.Web          Ecommerce.Web/Services      Ecommerce.Api/...
```

```
Ecommerce.slnx
├── Ecommerce.Api/                 API REST (dueña de la base de datos)
│   ├── Entities/                  Entidades de EF Core (nunca salen de la API)
│   ├── Dtos/                      Lo único que reciben y devuelven los controllers
│   ├── Data/                      AppDbContext, datos iniciales y de ejemplo
│   ├── Migrations/
│   ├── Repositories/              Acceso a datos con EF Core (IQueryable para filtros y paginación)
│   ├── Services/                  Validaciones y reglas de negocio
│   ├── Controllers/               Endpoints; [Authorize(Roles = ...)] en los sensibles
│   └── wwwroot/imagenes/          Imágenes de productos subidas por el administrador
└── Ecommerce.Web/                 Blazor Web App (Interactive Server)
    ├── Components/Pages/          Páginas del cliente; Administracion/ para el administrador
    ├── Components/Shared/         Componentes reutilizables (paginación, reseñas, gráfico…)
    ├── Services/                  Un service por recurso: llaman a la API por HTTP
    ├── Models/                    Copias de los DTOs + modelos de formularios (DataAnnotations)
    └── Auth/                      Sesión del usuario (token y roles)
```

Detalles para la defensa:

- **Dos proyectos, como pide la consigna.** Por eso los DTOs están en la API (`Dtos/`) y sus copias en la Web (`Models/`).
- **Inyección de dependencias** en las dos capas. Todo se registra en cada `Program.cs`: repositories y services como `Scoped`, services web con `AddHttpClient`.
- **Autenticación.** Identity vive en la API. El login devuelve un *bearer token* de Identity y la Web lo guarda cifrado en el navegador (`ProtectedLocalStorage`). Además, la Web lo envía en cada llamada (`ApiServiceBase`). En la Web, `ApiAuthStateProvider` le informa a Blazor el usuario y sus roles para `<AuthorizeView>`. **La API vuelve a validar el rol en cada endpoint.**
- **Errores.** Cuando no se cumple una regla, el service lanza `ReglaNegocioException` (o `NoEncontradoException`). Un único manejador en `Program.cs` la convierte en `400` (o `404`) con `{ "mensaje": "..." }`, y la Web muestra ese mensaje en pantalla.
- **Validaciones en pantalla.** Los formularios usan `EditForm` + `DataAnnotationsValidator`, con mensajes en español. La API valida lo mismo con `[ApiController]`.

## Dónde está cada regla de negocio

| Regla | Dónde |
|---|---|
| Stock validado en transacción, solo una compra se queda con la última unidad | `CheckoutService.ConfirmarAsync`: transacción + `RowVersion` en `Producto` (`DbUpdateConcurrencyException`) |
| Compra en una sola transacción: pedido con copia de dirección y precios, stock, movimientos, cupón, carrito vacío | `CheckoutService.ConfirmarAsync` |
| Estados pendiente → pagado → enviado → entregado; no se retrocede | `PedidoService.CambiarEstadoAsync` |
| Solo se cancela pendiente o pagado; el cliente solo cancela | `PedidoService.CancelarAsync` y `PedidosController` (roles) |
| Al cancelar: vuelve el stock (movimiento de devolución) y se libera el cupón | `PedidoService.CancelarAsync` |
| SKU único; producto inactivo no se compra | Índice único + `ProductoService`; `CarritoService` y `CheckoutService` |
| Cupón: vencido, monto mínimo, usos agotados, inactivo, uno por pedido; se guarda usuario y pedido | `CheckoutService.CalcularDescuento`, `UsoCupon` (índice único por pedido) |
| Reseña solo de productos entregados, una por usuario y producto, 1–5, hasta 500 caracteres | `ResenaService` + índice único + DTO |
| Dirección copiada en el pedido | Columnas `Envio*` de `Pedido` (no es FK) |
| Movimientos de stock: ingresos y ajustes manuales; ventas y devoluciones automáticas; nunca stock negativo | `StockService` |
| Estadísticas sin pedidos cancelados | `EstadisticasRepository` (consultas `GroupBy` + `Sum` en SQL) |
| Nada se borra en cascada (no se pierde historial) | `AppDbContext.OnModelCreating` (`DeleteBehavior.Restrict`) |

Otras decisiones:

- **Pago simulado.** Con "tarjeta" el pedido queda pagado; con "transferencia" queda pendiente hasta que el administrador lo confirma.
- **Envíos.** Retiro en el local $ 0, estándar $ 250, express $ 450 (`CheckoutService.CostoEnvio`).
- **Bajas.** La baja de un producto es lógica (queda inactivo). Una categoría con productos y un cupón ya usado no se pueden borrar.

## Endpoints principales

| Método y ruta | Acceso |
|---|---|
| `POST api/auth/registro`, `POST api/auth/login`, `GET api/auth/yo` | público / logueado |
| `GET api/productos?texto=&categoriaId=&precioMin=&precioMax=&pagina=` | público |
| `GET api/productos/{id}`, `GET api/categorias`, `GET api/productos/{id}/resenas` | público |
| `GET/PUT api/perfil`, `api/perfil/direcciones` | logueado |
| `api/carrito`, `POST api/checkout/resumen`, `POST api/checkout/confirmar` | cliente |
| `GET api/pedidos`, `GET api/pedidos/{id}`, `POST api/pedidos/{id}/cancelar` | cliente (los suyos) / admin |
| `POST api/productos/{id}/resenas` | cliente |
| `api/productos/admin`, `POST/PUT/DELETE api/productos`, `POST api/productos/{id}/imagen` | admin |
| `api/productos/{id}/movimientos`, `api/categorias` (ABM), `api/cupones` | admin |
| `GET api/pedidos/admin`, `PUT api/pedidos/{id}/estado`, `PUT api/pedidos/{id}/envio` | admin |
| `GET api/estadisticas?desde=&hasta=` | admin |

## Pruebas

Se recorrieron las pantallas en el navegador con los tres roles: visitante, cliente (catálogo, carrito, checkout con cupón, pedidos, perfil, reseñas) y administrador (productos, stock, categorías, cupones, pedidos y envíos, estadísticas). También se probaron en tamaño celular.
