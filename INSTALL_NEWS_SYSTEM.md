# 🚀 Установка системы новостей

## Предварительные требования

- ✅ PostgreSQL сервер запущен
- ✅ Node.js 16+ установлен
- ✅ Переменные окружения настроены

## Быстрая установка

### 1. Установка зависимостей

```bash
# В папке api
cd api
npm install

# В корневой папке (для тестирования)
cd ..
npm install pg
```

### 2. Создание таблиц

```bash
# Запуск миграции
cd api/src/migrations
node create_news_tables.js
```

### 3. Запуск системы

```bash
# Терминал 1: API сервер
cd api
npm start

# Терминал 2: Фронтенд
cd frontend
npm start
```

### 4. Тестирование

```bash
# В корневой папке
node test-news-system-postgres.js
```

## Проверка установки

1. **Frontend**: http://localhost:3000/news
2. **API**: http://localhost:3001/api/news
3. **Админ**: http://localhost:3000/admin

## Переменные окружения

Создайте `.env` в папке `api`:

```env
# База данных
DB_HOST=localhost
DB_PORT=5433
DB_NAME=arenda_platform
DB_USER=postgres
DB_PASSWORD=your_password

# Telegram бот для новостей
TELEGRAM_NEWS_BOT_TOKEN=your_bot_token
TELEGRAM_NEWS_CHAT_ID=@arendix_decor
SITE_URL=http://localhost:3000
```

## Возможные проблемы

- **Ошибка pg модуля**: `npm install pg`
- **База не подключается**: проверьте PostgreSQL и .env
- **Telegram не работает**: проверьте токен и права бота

## Подробная документация

- `NEWS_SYSTEM_README.md` - полное описание системы
- `QUICK_START_NEWS.md` - быстрый старт
- `test-news-system-postgres.js` - тестирование
