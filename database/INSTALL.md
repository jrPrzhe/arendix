# Установка и настройка базы данных

## Требования

- PostgreSQL 12 или выше
- Расширения: `uuid-ossp`, `pg_trgm`, `earthdistance`
- Минимум 2GB свободного места на диске
- Рекомендуется: 4GB RAM для PostgreSQL

## Пошаговая установка

### 1. Установка PostgreSQL

#### Ubuntu/Debian:
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib postgresql-12-postgis-3
```

#### CentOS/RHEL:
```bash
sudo yum install postgresql-server postgresql-contrib postgis
sudo postgresql-setup initdb
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

#### Windows:
1. Скачайте PostgreSQL с официального сайта: https://www.postgresql.org/download/windows/
2. Установите с помощью установщика
3. Добавьте PostgreSQL в PATH

#### macOS:
```bash
brew install postgresql postgis
brew services start postgresql
```

### 2. Создание базы данных

```bash
# Подключение к PostgreSQL
sudo -u postgres psql

# Создание базы данных
CREATE DATABASE arenda_platform;

# Создание пользователя (опционально)
CREATE USER arenda_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE arenda_platform TO arenda_user;

# Выход из psql
\q
```

### 3. Применение миграций

```bash
# Подключение к базе данных
psql -U postgres -d arenda_platform

# Применение начальной схемы
\i database/migrations/001_initial_schema.sql

# Применение расширенных функций
\i database/migrations/002_advanced_features.sql
```

### 4. Проверка установки

```sql
-- Проверка таблиц
\dt

-- Проверка расширений
SELECT * FROM pg_extension;

-- Проверка тестовых данных
SELECT COUNT(*) FROM categories;
SELECT COUNT(*) FROM users WHERE role = 'admin';
```

## Настройка производительности

### 1. Конфигурация PostgreSQL

Отредактируйте файл `postgresql.conf`:

```ini
# Память
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 4MB
maintenance_work_mem = 64MB

# Проверки
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100

# Логирование
log_destination = 'stderr'
logging_collector = on
log_directory = 'log'
log_filename = 'postgresql-%Y-%m-%d_%H%M%S.log'
log_rotation_age = 1d
log_rotation_size = 100MB
log_min_duration_statement = 1000

# Автовакуум
autovacuum = on
autovacuum_max_workers = 3
autovacuum_naptime = 1min
```

### 2. Настройка подключений

Отредактируйте файл `pg_hba.conf`:

```ini
# Локальные подключения
local   all             postgres                                peer
local   all             all                                     md5
host    all             all             127.0.0.1/32            md5
host    all             all             ::1/128                 md5

# Удаленные подключения (настройте по необходимости)
host    arenda_platform arenda_user     192.168.1.0/24         md5
```

### 3. Перезапуск PostgreSQL

```bash
sudo systemctl restart postgresql
```

## Резервное копирование

### 1. Создание бэкапа

```bash
# Полный бэкап
pg_dump -U postgres -d arenda_platform > backup_$(date +%Y%m%d_%H%M%S).sql

# Сжатый бэкап
pg_dump -U postgres -d arenda_platform | gzip > backup_$(date +%Y%m%d_%H%M%S).sql.gz

# Только схема
pg_dump -U postgres -d arenda_platform --schema-only > schema_backup.sql

# Только данные
pg_dump -U postgres -d arenda_platform --data-only > data_backup.sql
```

### 2. Восстановление из бэкапа

```bash
# Восстановление полного бэкапа
psql -U postgres -d arenda_platform < backup_20240101_120000.sql

# Восстановление сжатого бэкапа
gunzip -c backup_20240101_120000.sql.gz | psql -U postgres -d arenda_platform
```

### 3. Автоматическое резервное копирование

Создайте скрипт `backup.sh`:

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/postgresql"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="arenda_platform"

# Создание директории для бэкапов
mkdir -p $BACKUP_DIR

# Создание бэкапа
pg_dump -U postgres -d $DB_NAME | gzip > $BACKUP_DIR/backup_$DATE.sql.gz

# Удаление старых бэкапов (старше 30 дней)
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +30 -delete

echo "Backup completed: backup_$DATE.sql.gz"
```

Добавьте в crontab:

```bash
# Ежедневный бэкап в 2:00
0 2 * * * /path/to/backup.sh
```

## Мониторинг

### 1. Установка расширений для мониторинга

```sql
-- Расширение для статистики запросов
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

-- Расширение для мониторинга блокировок
CREATE EXTENSION IF NOT EXISTS pg_stat_monitor;
```

### 2. Полезные запросы для мониторинга

```sql
-- Размер базы данных
SELECT 
    pg_size_pretty(pg_database_size('arenda_platform')) as db_size;

-- Размер таблиц
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Медленные запросы
SELECT 
    query,
    calls,
    total_time,
    mean_time,
    rows
FROM pg_stat_statements
WHERE mean_time > 100
ORDER BY mean_time DESC
LIMIT 10;

-- Активные подключения
SELECT 
    count(*) as active_connections,
    state
FROM pg_stat_activity 
WHERE state IS NOT NULL
GROUP BY state;
```

## Безопасность

### 1. Настройка SSL

```ini
# В postgresql.conf
ssl = on
ssl_cert_file = '/path/to/server.crt'
ssl_key_file = '/path/to/server.key'
```

### 2. Шифрование паролей

```sql
-- Создание пользователя с шифрованным паролем
CREATE USER app_user WITH PASSWORD 'encrypted_password';

-- Предоставление минимальных прав
GRANT CONNECT ON DATABASE arenda_platform TO app_user;
GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
```

### 3. Аудит

```sql
-- Включение аудита (требует расширение pgaudit)
CREATE EXTENSION pgaudit;

-- Настройка в postgresql.conf
pgaudit.log = 'all'
pgaudit.log_relation = on
```

## Устранение неполадок

### 1. Проблемы с подключением

```bash
# Проверка статуса PostgreSQL
sudo systemctl status postgresql

# Проверка логов
sudo tail -f /var/log/postgresql/postgresql-*.log

# Проверка портов
sudo netstat -tlnp | grep 5432
```

### 2. Проблемы с производительностью

```sql
-- Проверка блокировок
SELECT 
    pid,
    usename,
    application_name,
    client_addr,
    state,
    query
FROM pg_stat_activity
WHERE state = 'active';

-- Проверка индексов
SELECT 
    schemaname,
    tablename,
    indexname,
    idx_scan,
    idx_tup_read,
    idx_tup_fetch
FROM pg_stat_user_indexes
ORDER BY idx_scan DESC;
```

### 3. Проблемы с дисковым пространством

```sql
-- Проверка размера таблиц
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Очистка старых данных
VACUUM ANALYZE;
```

## Обновление схемы

### 1. Создание новой миграции

```bash
# Создание файла миграции
touch database/migrations/003_new_feature.sql
```

### 2. Применение миграции

```bash
# Резервное копирование перед миграцией
pg_dump -U postgres -d arenda_platform > pre_migration_backup.sql

# Применение миграции
psql -U postgres -d arenda_platform -f database/migrations/003_new_feature.sql
```

### 3. Откат миграции

```bash
# Восстановление из бэкапа
psql -U postgres -d arenda_platform < pre_migration_backup.sql
```

## Заключение

После выполнения всех шагов у вас будет полностью настроенная база данных для платформы аренды декоративных элементов. База данных готова к использованию в продакшене и включает все необходимые функции для масштабирования и мониторинга. 