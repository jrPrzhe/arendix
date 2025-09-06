# Arendix API

API для платформы аренды декоративных элементов.

## 🚀 Быстрый старт

### Установка зависимостей
```bash
npm install
```

### Настройка окружения
1. Скопируйте файл `env.example` в `.env`
2. Заполните необходимые переменные окружения

### Настройка базы данных
1. Установите PostgreSQL
2. Создайте базу данных и пользователя
3. Запустите миграции:
```bash
npm run migrate
```

### Заполнение тестовыми данными
```bash
npm run seed
```

### Запуск сервера
```bash
# Режим разработки
npm run dev

# Продакшн режим
npm start
```

## 📋 Тестовые аккаунты

После выполнения `npm run seed` будут созданы следующие аккаунты:

- **Администратор**: admin@arenda.com / admin123
- **Продавец**: seller@arenda.com / seller123  
- **Клиент**: client@arenda.com / client123

## 🔧 Технологии

- **Node.js** - среда выполнения
- **Express.js** - веб-фреймворк
- **PostgreSQL** - база данных
- **JWT** - аутентификация
- **bcryptjs** - хеширование паролей
- **nodemailer** - отправка email
- **multer** - загрузка файлов
- **express-validator** - валидация данных

## 📚 API Endpoints

### Аутентификация
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход
- `GET /api/auth/verify-email/:token` - Подтверждение email
- `POST /api/auth/forgot-password` - Запрос сброса пароля
- `POST /api/auth/reset-password` - Сброс пароля
- `GET /api/auth/me` - Получение текущего пользователя

### Пользователи (в разработке)
- `GET /api/users` - Список пользователей
- `GET /api/users/:id` - Получение пользователя
- `PUT /api/users/:id` - Обновление пользователя
- `DELETE /api/users/:id` - Удаление пользователя

### Товары (в разработке)
- `GET /api/products` - Список товаров
- `POST /api/products` - Создание товара
- `GET /api/products/:id` - Получение товара
- `PUT /api/products/:id` - Обновление товара
- `DELETE /api/products/:id` - Удаление товара

### Бронирования (в разработке)
- `GET /api/bookings` - Список бронирований
- `POST /api/bookings` - Создание бронирования
- `GET /api/bookings/:id` - Получение бронирования
- `PUT /api/bookings/:id` - Обновление бронирования

### Сообщения (в разработке)
- `GET /api/messages` - Список сообщений
- `POST /api/messages` - Отправка сообщения
- `GET /api/messages/:id` - Получение сообщения

## 🔐 Аутентификация

API использует JWT токены для аутентификации. Включите токен в заголовок запроса:

```
Authorization: Bearer <your-jwt-token>
```

## 📊 Структура базы данных

### Основные таблицы:
- `users` - Пользователи
- `categories` - Категории товаров
- `products` - Товары
- `bookings` - Бронирования
- `payments` - Платежи
- `reviews` - Отзывы
- `messages` - Сообщения
- `favorites` - Избранное
- `admin_logs` - Логи администратора

## 🛠️ Разработка

### Структура проекта
```
src/
├── config/          # Конфигурация
├── controllers/     # Контроллеры
├── middleware/      # Middleware
├── models/          # Модели данных
├── routes/          # Маршруты
├── services/        # Бизнес-логика
├── utils/           # Утилиты
└── migrations/      # Миграции БД
```

### Добавление новых маршрутов
1. Создайте контроллер в `src/controllers/`
2. Создайте маршруты в `src/routes/`
3. Подключите маршруты в `src/server.js`

## 🚀 Деплой

### Переменные окружения для продакшена:
- `NODE_ENV=production`
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `JWT_SECRET` - секретный ключ для JWT
- `EMAIL_USER`, `EMAIL_PASSWORD` - настройки SMTP
- `CLOUDINARY_*` - настройки Cloudinary для загрузки файлов

## 📝 Лицензия

MIT 