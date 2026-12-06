# ==========================================
# ETAPA 1: BUILD
# ==========================================
FROM php:8.4-fpm-alpine AS builder

WORKDIR /var/www/html

RUN apk add --no-cache \
    libxml2-dev \
    oniguruma-dev

RUN docker-php-ext-install -j"$(nproc)" \
    pdo_mysql \
    mbstring \
    xml \
    fileinfo

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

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
FROM php:8.4-fpm-alpine AS production

WORKDIR /var/www/html

RUN apk add --no-cache --virtual .build-deps \
    $PHPIZE_DEPS \
    libxml2-dev \
    oniguruma-dev \
    && apk add --no-cache \
    libxml2 \
    oniguruma \
    && docker-php-ext-install -j"$(nproc)" \
    pdo_mysql \
    mbstring \
    xml \
    fileinfo \
    && apk del .build-deps

COPY --from=builder /var/www/html/vendor ./vendor

COPY . .

# Limpiar manifiestos antiguos de Laravel
RUN rm -f bootstrap/cache/*.php \
    && php artisan package:discover --ansi

RUN chown -R www-data:www-data \
    storage \
    bootstrap/cache

USER www-data

EXPOSE 9000

CMD ["php-fpm", "-F"]
