# Cosmetik | Tu belleza, tu esencia ✨

Cosmetik es una tienda en línea de productos de belleza y cuidado personal. Su objetivo es ofrecer una experiencia de compra sencilla, moderna y segura, permitiendo a los usuarios explorar productos, gestionar su carrito, realizar pedidos y efectuar pagos mediante Stripe.

## Tecnologías utilizadas

### Frontend
- Next.js 16 – App Router.
- React 19.
- TypeScript.
- Tailwind CSS.
- Stripe Elements.
- Context API para la gestión del carrito.

### Backend
- Laravel 12.
- PHP.
- MySQL.
- API REST.
- Autenticación mediante JWT.
- Swagger / OpenAPI.

### Pagos
- Stripe Payment Intents.
- Stripe Elements.
- Stripe Webhooks.

## Funcionalidades implementadas

- Catálogo de productos.
- Visualización de productos.
- Registro e inicio de sesión.
- Autenticación mediante JWT almacenado en cookie httpOnly.
- Cierre de sesión.
- Carrito de compras con persistencia local.
- Actualización de cantidades y eliminación de productos.
- Creación de órdenes.
- Procesamiento de pagos con Stripe.
- Confirmación de pagos mediante Webhooks.
- Historial de pedidos del usuario.
- Protección de rutas que requieren autenticación.
- Estados de carga y manejo de errores.
- Revalidación de datos del catálogo.

## Estructura del proyecto

```text
cosmetik/
├── public/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   ├── orders/
│   │   │   ├── payments/
│   │   │   └── products/
│   │   ├── carrito/
│   │   ├── login/
│   │   ├── mis-ordenes/
│   │   ├── pago/
│   │   ├── registro/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── loading.tsx
│   │   └── error.tsx
│   ├── components/
│   ├── context/
│   └── lib/
├── .env.example
├── package.json
└── README.md
```

## Requisitos previos

Para ejecutar el proyecto se necesita:

- Node.js y npm.
- PHP y Composer.
- MySQL.
- El backend Laravel configurado y en ejecución.
- Una cuenta de Stripe para utilizar las claves de prueba.

## Instalación y ejecución

### 1. Clonar el proyecto

```bash
git clone URL_DEL_REPOSITORIO
cd cosmetik
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Crear un archivo `.env.local` en la raíz del frontend:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8001/api
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_TU_CLAVE_PUBLICA
```

Sustituir la clave de Stripe por la clave pública de prueba correspondiente.

### 4. Ejecutar el frontend

```bash
npm run dev
```

Abrir en el navegador:

http://localhost:3000

## Backend Laravel

El backend se encuentra en un proyecto independiente.

Para ejecutarlo:

```bash
composer install
php artisan serve --port=8001
```

El backend utiliza MySQL y debe contar con sus propias variables de entorno y credenciales de Stripe.

### Documentación Swagger

La documentación de la API está disponible en:

http://127.0.0.1:8001/api/documentation

## Endpoints principales

| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/api/register` | Registro de usuarios |
| POST | `/api/login` | Inicio de sesión |
| GET | `/api/me` | Consultar usuario autenticado |
| POST | `/api/logout` | Cerrar sesión |
| GET | `/api/products` | Listar productos |
| PUT | `/api/products/{product}` | Actualizar producto |
| POST | `/api/orders` | Crear una orden |
| GET | `/api/orders` | Consultar pedidos |
| POST | `/api/payments/create-intent` | Crear intención de pago |
| POST | `/api/stripe/webhook` | Recibir eventos de Stripe |

Los endpoints protegidos requieren autenticación.

## Integración con Stripe

Cosmetik utiliza Stripe para procesar pagos de forma segura.

El flujo de compra funciona de la siguiente manera:

1. El usuario agrega productos al carrito.
2. Se crea una orden en el backend.
3. Se genera un PaymentIntent asociado a la orden.
4. El frontend muestra el formulario de pago mediante Stripe Elements.
5. Stripe procesa el pago.
6. Stripe envía un evento al webhook del backend.
7. Laravel actualiza el estado de la orden.
8. El usuario recibe la confirmación de su compra.

Para las pruebas se utilizan las tarjetas de prueba proporcionadas por Stripe.

**Tarjeta de prueba para pagos exitosos:**

- Número: `4242 4242 4242 4242`
- Fecha: cualquier fecha futura válida.
- CVC: cualquier código de tres dígitos.

No utilizar claves secretas en el frontend ni subir archivos `.env` al repositorio.

## Rendimiento y optimización

Se implementaron mejoras orientadas al rendimiento y a la experiencia de usuario:

- Carga de datos con estrategias de caché.
- Revalidación del catálogo después de modificaciones.
- Componentes de carga (`loading.tsx`).
- Manejo de errores (`error.tsx`).
- Uso de Server Components y Client Components según las necesidades.
- Optimización de la experiencia de navegación.

### Resultados de Lighthouse

Los resultados obtenidos durante las pruebas fueron:

| Métrica | Móvil | Escritorio |
|---|---:|---:|
| Performance | 95 | 100 |
| Accessibility | 95 | 95 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |

## Pruebas realizadas

Se verificaron los siguientes procesos:

- Registro e inicio de sesión.
- Cierre de sesión.
- Consulta del catálogo.
- Agregar y modificar productos en el carrito.
- Creación de órdenes.
- Procesamiento de pagos de prueba.
- Confirmación de pagos mediante webhook.
- Consulta del historial de pedidos.
- Protección de rutas privadas.

Se confirmó una compra de prueba de **$39.99**, cuyo pedido quedó registrado con estado `paid`.

## Autora

Proyecto académico desarrollado como parte del programa Full Stack Jr de Kódigo.
