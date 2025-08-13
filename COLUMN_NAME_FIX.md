# Исправление ошибок с названиями столбцов

## Описание проблемы

В системе возникала ошибка при обновлении статуса бронирования:

```
❌ Ошибка обновления статуса бронирования: error: столбец p.name не существует
```

## Причина ошибки

В SQL-запросах использовалось неправильное название поля `p.name`, но в таблице `products` поле называется `title`, а не `name`.

## Исправленные файлы

### 1. `api/src/controllers/bookingController.js`
**Строка 1218:** Исправлен запрос в функции `updateBookingStatus`
```sql
-- Было:
SELECT b.*, p.name as product_name, p.seller_id

-- Стало:
SELECT b.*, p.title as product_name, p.seller_id
```

### 2. `api/src/routes/client.js`
**Строка 290:** Исправлен запрос для получения избранных товаров
```sql
-- Было:
p.name,

-- Стало:
p.title,
```

**Строка 414:** Исправлен запрос для получения диалогов
```sql
-- Было:
p.name as product_name,

-- Стало:
p.title as product_name,
```

**Строка 475:** Исправлен запрос для проверки заказа
```sql
-- Было:
SELECT b.id, p.name as product_name, CONCAT(u.first_name, ' ', u.last_name) as seller_name

-- Стало:
SELECT b.id, p.title as product_name, CONCAT(u.first_name, ' ', u.last_name) as seller_name
```

**Строка 568:** Исправлен запрос для получения отзывов
```sql
-- Было:
p.name as product_name,

-- Стало:
p.title as product_name,
```

**Строка 613:** Исправлен запрос для проверки бронирования
```sql
-- Было:
SELECT b.id, b.status, p.name as product_name, p.seller_id

-- Стало:
SELECT b.id, b.status, p.title as product_name, p.seller_id
```

**Строка 340:** Исправлен запрос для проверки существования товара
```sql
-- Было:
'SELECT id, name FROM products WHERE id = $1 AND status = $2'

-- Стало:
'SELECT id, title FROM products WHERE id = $1 AND status = $2'
```

## Структура таблицы products

В таблице `products` используется поле `title` для названия товара:

```sql
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,  -- Название товара
    description TEXT,
    -- ... другие поля
);
```

## Результат исправления

После применения исправлений:

1. ✅ **Обновление статуса бронирования** работает корректно
2. ✅ **Получение избранных товаров** работает без ошибок
3. ✅ **Получение диалогов** работает корректно
4. ✅ **Получение отзывов** работает без ошибок
5. ✅ **Проверка существования товаров** работает корректно

## Рекомендации

1. **Проверить все SQL-запросы** на предмет правильности названий полей
2. **Использовать алиасы** для ясности (например, `p.title as product_name`)
3. **Документировать структуру таблиц** для разработчиков
4. **Добавить валидацию** SQL-запросов в процессе разработки
