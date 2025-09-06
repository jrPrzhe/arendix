# Руководство по развертыванию на Render.com

## Обзор

Этот проект настроен для развертывания на Render.com с использованием Docker контейнеров. Проект состоит из трех основных компонентов:

1. **API сервер** (Node.js + Express)
2. **Frontend приложение** (React)
3. **База данных** (PostgreSQL)

## Предварительные требования

1. Аккаунт на [Render.com](https://render.com)
2. Репозиторий на GitHub с вашим кодом
3. Настроенные сервисы (Cloudinary, Telegram Bot, Email)

## Пошаговое развертывание

### Шаг 1: Подготовка репозитория

Убедитесь, что все файлы находятся в корне репозитория:
- `api/Dockerfile`
- `frontend/Dockerfile`
- `frontend/nginx.conf`
- `database/Dockerfile`
- `database/init.sql`
- `render.yaml`
- `docker-compose.yml`

### Шаг 2: Создание сервисов на Render.com

#### 2.1. Создание базы данных PostgreSQL

1. Войдите в панель Render.com
2. Нажмите "New +" → "PostgreSQL"
3. Заполните настройки:
   - **Name**: `arenda-db`
   - **Database**: `arenda_db`
   - **User**: `arenda_user`
   - **Region**: Выберите ближайший регион
   - **Plan**: Starter (для тестирования)

#### 2.2. Создание API сервера

1. Нажмите "New +" → "Web Service"
2. Подключите ваш GitHub репозиторий
3. Настройте сервис:
   - **Name**: `arenda-api`
   - **Environment**: `Docker`
   - **Dockerfile Path**: `./api/Dockerfile`
   - **Docker Context**: `./api`
   - **Port**: `3001`

4. Добавьте переменные окружения:
   ```
   NODE_ENV=production
   PORT=3001
   JWT_SECRET=<сгенерированный секретный ключ>
   CLOUDINARY_CLOUD_NAME=<ваш cloudinary cloud name>
   CLOUDINARY_API_KEY=<ваш cloudinary api key>
   CLOUDINARY_API_SECRET=<ваш cloudinary api secret>
   TELEGRAM_BOT_TOKEN=<ваш telegram bot token>
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=<ваш email>
   EMAIL_PASS=<ваш app password>
   ```

5. Подключите базу данных:
   - В разделе "Environment" выберите созданную базу данных
   - Render автоматически добавит переменные DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD

#### 2.3. Создание Frontend приложения

1. Нажмите "New +" → "Web Service"
2. Подключите ваш GitHub репозиторий
3. Настройте сервис:
   - **Name**: `arenda-frontend`
   - **Environment**: `Docker`
   - **Dockerfile Path**: `./frontend/Dockerfile`
   - **Docker Context**: `./frontend`
   - **Port**: `80`

4. Добавьте переменную окружения:
   ```
   REACT_APP_API_URL=https://arenda-api.onrender.com
   ```

### Шаг 3: Настройка доменов и CORS

1. В настройках API сервера добавьте в CORS разрешенные домены:
   - Ваш frontend URL
   - Локальные домены для разработки

2. Обновите настройки CORS в `api/src/server.js`:
   ```javascript
   app.use(cors({
     origin: [
       'https://arenda-frontend.onrender.com',
       'http://localhost:3000'
     ],
     credentials: true,
     methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
     allowedHeaders: ['Content-Type', 'Authorization'],
   }));
   ```

### Шаг 4: Настройка статических файлов

1. В API сервере настройте загрузку файлов в Cloudinary
2. Обновите настройки multer в `api/src/server.js`
3. Убедитесь, что все изображения загружаются в Cloudinary

### Шаг 5: Тестирование

1. Проверьте работу API: `https://arenda-api.onrender.com/health`
2. Проверьте работу frontend: `https://arenda-frontend.onrender.com`
3. Протестируйте основные функции:
   - Регистрация пользователей
   - Создание товаров
   - Бронирование
   - Загрузка изображений

## Локальная разработка с Docker

Для локальной разработки используйте docker-compose:

```bash
# Клонируйте репозиторий
git clone <your-repo-url>
cd arenda

# Запустите все сервисы
docker-compose up -d

# Проверьте статус
docker-compose ps

# Остановите сервисы
docker-compose down
```

Сервисы будут доступны по адресам:
- Frontend: http://localhost
- API: http://localhost:3001
- PostgreSQL: localhost:5432

## Мониторинг и логи

1. В панели Render.com перейдите в раздел "Logs"
2. Мониторьте логи API и frontend сервисов
3. Настройте уведомления об ошибках

## Обновление приложения

1. Внесите изменения в код
2. Зафиксируйте изменения в Git
3. Запушьте в репозиторий
4. Render автоматически пересоберет и развернет обновления

## Резервное копирование

1. Настройте автоматическое резервное копирование базы данных
2. Регулярно экспортируйте данные
3. Храните резервные копии в безопасном месте

## Безопасность

1. Используйте сильные пароли для всех сервисов
2. Регулярно обновляйте зависимости
3. Мониторьте логи на предмет подозрительной активности
4. Настройте HTTPS (автоматически предоставляется Render.com)

## Устранение неполадок

### Проблемы с базой данных
- Проверьте подключение в логах API
- Убедитесь, что переменные окружения настроены правильно

### Проблемы с CORS
- Проверьте настройки CORS в API
- Убедитесь, что frontend URL добавлен в разрешенные домены

### Проблемы с загрузкой файлов
- Проверьте настройки Cloudinary
- Убедитесь, что API ключи настроены правильно

### Проблемы с Docker
- Проверьте логи сборки в Render
- Убедитесь, что Dockerfile корректны
- Проверьте, что все файлы присутствуют в репозитории

## Поддержка

При возникновении проблем:
1. Проверьте логи в панели Render.com
2. Убедитесь, что все переменные окружения настроены
3. Проверьте статус сервисов
4. Обратитесь в поддержку Render.com при необходимости
