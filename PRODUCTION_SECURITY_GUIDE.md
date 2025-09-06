# 🚀 Руководство по безопасности для продакшена

## 📋 Обзор

Данный документ содержит пошаговые инструкции по настройке безопасности для запуска проекта Arenda в продакшене.

---

## 🔴 КРИТИЧЕСКИЕ ТРЕБОВАНИЯ

### 1. Переменные окружения

**Создайте файл `.env.production` с безопасными значениями:**

```bash
# Server
NODE_ENV=production
PORT=3001

# Database
DB_HOST=your-secure-db-host
DB_PORT=5432
DB_NAME=arenda_prod
DB_USER=arenda_app_user
DB_PASSWORD=your-super-strong-password-here
DB_MAX_CONNECTIONS=50
DB_MIN_CONNECTIONS=10

# JWT (минимум 32 символа!)
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long-change-this
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# Security
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
MAX_FILE_SIZE=5242880

# CORS
FRONTEND_URL=https://yourdomain.com

# Email
EMAIL_FROM=noreply@yourdomain.com
EMAIL_USER=your-email@yourdomain.com
EMAIL_PASSWORD=your-app-password

# File Storage
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password
```

### 2. База данных

**Создайте отдельного пользователя БД:**

```sql
-- Подключитесь как суперпользователь
CREATE USER arenda_app_user WITH PASSWORD 'your-super-strong-password-here';

-- Создайте базу данных
CREATE DATABASE arenda_prod OWNER arenda_app_user;

-- Предоставьте минимальные права
GRANT CONNECT ON DATABASE arenda_prod TO arenda_app_user;
GRANT USAGE ON SCHEMA public TO arenda_app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO arenda_app_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO arenda_app_user;

-- Включите SSL
ALTER DATABASE arenda_prod SET ssl = on;
```

**Настройте SSL соединения в PostgreSQL:**

```bash
# /etc/postgresql/14/main/postgresql.conf
ssl = on
ssl_cert_file = '/etc/ssl/certs/ssl-cert-snakeoil.pem'
ssl_key_file = '/etc/ssl/private/ssl-cert-snakeoil.key'

# /etc/postgresql/14/main/pg_hba.conf
hostssl arenda_prod arenda_app_user 0.0.0.0/0 md5
```

### 3. HTTPS/SSL

**Получите SSL сертификат:**

```bash
# Установка Certbot
sudo apt update
sudo apt install certbot python3-certbot-nginx

# Получение сертификата
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Автообновление
sudo crontab -e
# Добавьте строку:
0 12 * * * /usr/bin/certbot renew --quiet
```

**Настройте nginx:**

```nginx
# /etc/nginx/sites-available/arenda
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    # SSL настройки
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    add_header X-Frame-Options DENY always;
    add_header X-Content-Type-Options nosniff always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self';" always;

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=auth:10m rate=5r/m;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    location /api/auth/ {
        limit_req zone=auth burst=10 nodelay;
        proxy_pass http://localhost:3001;
        # ... остальные настройки proxy
    }

    location /api/ {
        limit_req zone=api burst=20 nodelay;
        proxy_pass http://localhost:3001;
        # ... остальные настройки proxy
    }

    # Статические файлы
    location /uploads/ {
        alias /var/uploads/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

---

## 🟠 ВЫСОКИЕ ТРЕБОВАНИЯ

### 4. Firewall

**Настройте UFW:**

```bash
# Установка
sudo apt install ufw

# Базовые правила
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Разрешенные порты
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 3001

# Включение
sudo ufw enable
sudo ufw status
```

### 5. Мониторинг и логирование

**Установите Winston для логирования:**

```bash
cd api
npm install winston winston-daily-rotate-file
```

**Создайте конфигурацию логирования:**

```javascript
// api/src/config/logger.js
const winston = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');
const path = require('path');

const logDir = process.env.LOG_PATH || './logs';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'arenda-api' },
  transports: [
    new DailyRotateFile({
      filename: path.join(logDir, 'application-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d'
    }),
    new DailyRotateFile({
      filename: path.join(logDir, 'error-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '30d',
      level: 'error'
    })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

module.exports = logger;
```

**Настройте ротацию логов:**

```bash
# /etc/logrotate.d/arenda
/var/log/arenda/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 arenda arenda
    postrotate
        systemctl reload arenda
    endscript
}
```

### 6. Backup

**Создайте скрипт backup:**

```bash
#!/bin/bash
# /usr/local/bin/backup-arenda.sh

BACKUP_DIR="/var/backups/arenda"
DB_NAME="arenda_prod"
DB_USER="arenda_app_user"
DATE=$(date +%Y%m%d_%H%M%S)

# Создание директории
mkdir -p $BACKUP_DIR

# Backup базы данных
pg_dump -U $DB_USER -h localhost $DB_NAME | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# Backup загруженных файлов
tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz /var/uploads/

# Удаление старых backup (старше 30 дней)
find $BACKUP_DIR -name "*.gz" -mtime +30 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +30 -delete

echo "Backup completed: $DATE"
```

**Настройте cron для автоматического backup:**

```bash
sudo crontab -e
# Добавьте строку:
0 2 * * * /usr/local/bin/backup-arenda.sh
```

---

## 🟡 СРЕДНИЕ ТРЕБОВАНИЯ

### 7. Мониторинг безопасности

**Установите fail2ban:**

```bash
sudo apt install fail2ban

# Создайте конфигурацию
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
```

**Настройте jail.local:**

```ini
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 3

[sshd]
enabled = true
port = ssh
filter = sshd
logpath = /var/log/auth.log
maxretry = 3

[nginx-http-auth]
enabled = true
filter = nginx-http-auth
logpath = /var/log/nginx/error.log
maxretry = 3

[nginx-limit-req]
enabled = true
filter = nginx-limit-req
logpath = /var/log/nginx/access.log
maxretry = 3
```

### 8. Обновления системы

**Настройте автоматические обновления безопасности:**

```bash
sudo apt install unattended-upgrades

# Настройка
sudo dpkg-reconfigure -plow unattended-upgrades

# Проверка статуса
sudo unattended-upgrade --dry-run --debug
```

---

## 🔵 НИЗКИЕ ТРЕБОВАНИЯ

### 9. Дополнительные заголовки безопасности

**Добавьте в nginx:**

```nginx
# Дополнительные заголовки
add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;
add_header X-Download-Options "noopen" always;
add_header X-Permitted-Cross-Domain-Policies "none" always;
```

### 10. Оптимизация производительности

**Настройте nginx для статических файлов:**

```nginx
# Gzip сжатие
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

# Кэширование
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

---

## 🧪 ТЕСТИРОВАНИЕ БЕЗОПАСНОСТИ

### 1. Проверка заголовков безопасности

```bash
# Проверка HTTPS
curl -I https://yourdomain.com

# Проверка заголовков безопасности
curl -I -H "Host: yourdomain.com" https://yourdomain.com
```

### 2. Проверка портов

```bash
# Сканирование портов
nmap -sS -O yourdomain.com

# Проверка открытых портов
sudo netstat -tlnp
```

### 3. Тестирование rate limiting

```bash
# Тест rate limiting
for i in {1..20}; do
  curl -X POST https://yourdomain.com/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@test.com","password":"test"}'
  echo "Request $i"
done
```

### 4. Проверка SSL

```bash
# Проверка SSL сертификата
openssl s_client -connect yourdomain.com:443 -servername yourdomain.com

# Проверка через SSL Labs
# https://www.ssllabs.com/ssltest/
```

---

## 📊 ЧЕКЛИСТ ПРОВЕРКИ

### Перед запуском в продакшен:

- [ ] Все критические уязвимости исправлены
- [ ] HTTPS настроен и работает
- [ ] Firewall настроен
- [ ] База данных защищена
- [ ] Rate limiting работает
- [ ] Логирование настроено
- [ ] Backup настроен
- [ ] Мониторинг работает
- [ ] SSL сертификат действителен
- [ ] Все пароли изменены
- [ ] JWT_SECRET уникален и длинный
- [ ] CORS настроен правильно
- [ ] Файлы загружаются безопасно
- [ ] Валидация работает везде
- [ ] Обработка ошибок безопасна

---

## 🚨 АВАРИЙНЫЕ ПРОЦЕДУРЫ

### При обнаружении атаки:

1. **Немедленно** заблокируйте подозрительные IP
2. Проверьте логи на предмет компрометации
3. Остановите сервис если необходимо
4. Проанализируйте масштаб атаки
5. Восстановите из backup если нужно
6. Обновите все пароли и ключи
7. Уведомите команду безопасности

### Контакты для экстренных случаев:

- **DevOps команда**: [контакты]
- **Безопасность**: [контакты]
- **Менеджер проекта**: [контакты]

---

## 📚 ДОПОЛНИТЕЛЬНЫЕ РЕСУРСЫ

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practices-security.html)
- [PostgreSQL Security](https://www.postgresql.org/docs/current/security.html)
- [Nginx Security](https://nginx.org/en/docs/http/ngx_http_core_module.html)

---

## 🎯 ЗАКЛЮЧЕНИЕ

Безопасность - это не разовое мероприятие, а постоянный процесс. Регулярно:

1. Обновляйте зависимости
2. Проводите аудит безопасности
3. Мониторьте логи
4. Тестируйте backup
5. Обновляйте SSL сертификаты
6. Проводите penetration testing

**Помните**: Лучше потратить время на безопасность сейчас, чем потом разбираться с последствиями атаки.


