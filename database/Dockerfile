FROM postgres:15-alpine

# Копируем скрипты инициализации
COPY init.sql /docker-entrypoint-initdb.d/

# Устанавливаем права на выполнение
RUN chmod 755 /docker-entrypoint-initdb.d/init.sql
