# ==========================================
# ETAPA 1: BUILD
# ==========================================
FROM php:8.2-fpm-alpine AS builder

WORKDIR /var/www/html

RUN apk add --no-cache \
    libxml2-dev \
    oniguruma-dev

RUN docker-php-ext-install -j$(nproc) \
    pdo_mysql \
    mbstring \
    xml \
    fileinfo

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Aprovechar la caché de Docker
COPY composer.json composer.lock ./

RUN composer install \
    --no-dev \
    --no-interaction \
    --no-progress \
    --prefer-dist \
    --optimize-autoloader \
    --no-scripts

COPY . .

RUN composer dump-autoload \
    --no-dev \
    --optimize \
    --no-scripts


# ==========================================
# ETAPA 2: PRODUCCIÓN
# ==========================================
FROM php:8.2-fpm-alpine AS production

WORKDIR /var/www/html

RUN apk add --no-cache \
    libxml2 \
    oniguruma

RUN docker-php-ext-install -j$(nproc) \
    pdo_mysql \
    mbstring \
    xml \
    fileinfo

# Copiar únicamente las dependencias generadas
COPY --from=builder /var/www/html/vendor ./vendor

# Copiar código fuente
COPY . .

# Generar manifiestos de paquetes Laravel
RUN php artisan package:discover --ansi

# Configurar permisos
RUN chown -R www-data:www-data \
    storage \
    bootstrap/cache

USER www-data

EXPOSE 9000

CMD ["php-fpm", "-F"]
