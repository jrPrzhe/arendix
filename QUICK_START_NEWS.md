# 🚀 Быстрый запуск системы новостей

## 1. Установка зависимостей

```bash
# В папке api
cd api
npm install node-telegram-bot-api

# В папке frontend
cd frontend
npm install
```

## 2. Настройка переменных окружения

Создайте файл `.env` в папке `api`:

```env
# Telegram бот для новостей
TELEGRAM_NEWS_BOT_TOKEN=ваш_токен_бота
TELEGRAM_NEWS_CHAT_ID=@arendix_decor
SITE_URL=http://localhost:3000
```

## 3. Создание базы данных

```bash
# Запустите миграцию для PostgreSQL
cd api/src/migrations
node create_news_tables.js

# Или запустите скрипт тестирования
cd ../..
node test-news-system-postgres.js
```

## 4. Запуск серверов

```bash
# Терминал 1: API сервер
cd api
npm start

# Терминал 2: Фронтенд
cd frontend
npm start
```

## 5. Проверка работы

1. Откройте http://localhost:3000
2. Перейдите в раздел "Новости" в главном меню
3. Для админ панели используйте роль `admin`

## 🎯 Основные функции

- ✅ **Просмотр новостей** - RSS лента в стиле Pinterest
- ✅ **Фильтрация** - по категориям, тегам, дате
- ✅ **Поиск** - по заголовку и содержанию
- ✅ **Лайки** - для авторизованных пользователей
- ✅ **Telegram** - автоматическая публикация в группу
- ✅ **SEO** - мета-теги, slug, категории
- ✅ **Админ панель** - управление новостями

## 🔧 Создание Telegram бота

1. Напишите @BotFather в Telegram
2. Команда: `/newbot`
3. Название: `News Bot`
4. Username: `your_news_bot`
5. Получите токен и добавьте в `.env`
6. Добавьте бота в группу `@arendix_decor`

## 📱 Тестирование

- **Фронтенд**: http://localhost:3000/news
- **API**: http://localhost:3001/api/news
- **Админ**: http://localhost:3000/admin (требует роль admin)
- **Тест системы**: `node test-news-system-postgres.js`

## 🚨 Возможные проблемы

1. **База данных не создается** - проверьте подключение к PostgreSQL и права доступа
2. **Telegram не отправляет** - проверьте токен и права бота
3. **API не отвечает** - убедитесь, что сервер запущен на порту 3001
4. **Ошибка модуля pg** - установите `npm install pg` в корневой папке

## 📚 Подробная документация

См. файл `NEWS_SYSTEM_README.md` для полного описания системы.
