# Cosmetik — E-commerce Dockerizado

Aplicación de comercio electrónico de productos de belleza y cuidado personal, desarrollada con Next.js y Laravel, y desplegada localmente mediante Docker Compose.

## Tecnologías

- **Frontend:** Next.js 16+, React y TypeScript.
- **Backend:** Laravel 12 y PHP 8.4.
- **Servidor web:** Nginx.
- **Base de datos:** MySQL 8.0.
- **Contenedores:** Docker y Docker Compose.
- **Pagos:** Integración con Stripe.

## Arquitectura

El proyecto utiliza una arquitectura de servicios contenerizados. El frontend se comunica con el backend mediante Nginx, que funciona como proxy inverso. Laravel se conecta a MySQL mediante la red interna de Docker.

```mermaid
flowchart TD
    U[Usuario]
    F[Frontend - Next.js :3000]
    N[Nginx - :8080]
    B[Backend - Laravel PHP-FPM :9000]
    D[(MySQL 8.0)]

    U --> F
    F --> N
    N --> B
    B --> D
```

## Estructura del proyecto

```text
cosmetik-docker/
├── frontend/
│   ├── Dockerfile
│   └── .dockerignore
├── backend/
│   ├── Dockerfile
│   └── .dockerignore
├── nginx/
│   └── default.conf
├── database/
│   └── init.sql
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## Requisitos

- Docker Desktop.
- Docker Compose.
- Git.

## Configuración e instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/kvpleitez/cosmetik-docker.git
cd cosmetik-docker
```

### 2. Configurar las variables de entorno

Crear el archivo `.env` a partir de la plantilla:

```bash
cp .env.example .env
```

En Windows PowerShell también se puede utilizar:

```powershell
Copy-Item .env.example .env
```

Configurar los valores necesarios en `.env`:

- `APP_KEY`
- `JWT_SECRET`
- `MYSQL_ROOT_PASSWORD`
- `MYSQL_DATABASE`
- `MYSQL_USER`
- `MYSQL_PASSWORD`
- Credenciales de Stripe, cuando se requiera utilizar la funcionalidad de pagos.

No compartir el archivo `.env` ni publicar credenciales reales.

### 3. Construir las imágenes

```bash
docker compose build
```

### 4. Levantar los servicios

```bash
docker compose up -d
```

### 5. Ejecutar las migraciones

```bash
docker compose exec backend php artisan migrate --force
```

### 6. Cargar los productos de demostración

```bash
docker compose exec backend php artisan db:seed --class=ProductSeeder --force
```

### 7. Verificar los contenedores

```bash
docker compose ps
```

## Acceso a la aplicación

| Servicio | Dirección |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8080 |
| MySQL | Disponible únicamente dentro de la red Docker |

## Decisiones técnicas y optimización

### Frontend
- Dockerfile multi-stage con etapas de dependencias, construcción y producción.
- Uso de `node:20-alpine` para reducir el tamaño de la imagen.
- Next.js configurado con `output: standalone`.
- La imagen final contiene únicamente los archivos necesarios para ejecutar la aplicación.

### Backend
- Dockerfile multi-stage con etapas de construcción y producción.
- PHP 8.4-FPM sobre Alpine Linux.
- Instalación de dependencias mediante Composer.
- Copia de `vendor/` desde la etapa de construcción.
- Ejecución de Laravel con permisos adecuados para almacenamiento y caché.

#### Extensiones PHP

El contenedor instala explícitamente las extensiones necesarias para la aplicación:

- `pdo_mysql`: conexión con MySQL.
- `mbstring`: manejo de cadenas multibyte.
- `xml`: procesamiento de documentos XML.
- `fileinfo`: identificación de tipos de archivo.

Otras extensiones requeridas por Laravel, como `openssl`, `tokenizer`, `ctype` y `json`, están disponibles en la imagen oficial de PHP utilizada.

Se puede verificar la disponibilidad de los módulos con:

```bash
docker compose exec backend php -m
```

La instalación explícita evita compilar nuevamente extensiones que ya están disponibles en la imagen base.


### Nginx
- Servidor web independiente.
- Configuración como proxy hacia PHP-FPM.
- Exposición del backend mediante el puerto 8080.

### Base de datos
- MySQL 8.0.
- Volumen persistente `mysql_data`.
- Inicialización mediante `database/init.sql`.
- Puerto 3306 disponible únicamente dentro de la red interna de Docker.

### Seguridad
- Variables sensibles gestionadas mediante `.env`.
- Archivo `.env` excluido del control de versiones.
- Plantilla `.env.example` para facilitar la configuración.
- Dependencias y archivos temporales excluidos mediante `.dockerignore`.

## Comandos útiles

Ver los servicios:

```bash
docker compose ps
```

Consultar los registros:

```bash
docker compose logs -f
```

Detener los servicios conservando los datos:

```bash
docker compose down
```

Reconstruir y levantar los servicios:

```bash
docker compose up -d --build
```

---

**Proyecto:** Cosmetik  
**Tipo:** E-commerce dockerizado  
**Propósito:** Demostrar optimización de imágenes Docker mediante builds multi-stage, separación de servicios y persistencia de datos.
