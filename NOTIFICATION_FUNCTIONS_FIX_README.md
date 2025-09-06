# Исправление функций уведомлений в базе данных

## Проблема

После исправления полей подписи договора возникла новая ошибка при обновлении статуса бронирования:

```
❌ Ошибка обновления статуса бронирования: error: столбец u.name не существует
```

## Причина

В функциях уведомлений PostgreSQL использовались неправильные названия полей:

1. **В функциях проверялось**: `u.name` (не существует)
2. **В таблице users есть**: `first_name` и `last_name`

Аналогичная проблема была с полем товара:
1. **В функциях проверялось**: `p.name` (не существует)
2. **В таблице products есть**: `title`

## Исправления

### 1. Функция create_booking_lifecycle_notification

```sql
-- БЫЛО:
SELECT u.name INTO client_name FROM users u WHERE u.id = NEW.client_id;
SELECT u.name INTO seller_name FROM users u WHERE u.id = NEW.seller_id;
SELECT p.name INTO product_name FROM products p WHERE p.id = NEW.product_id;

-- СТАЛО:
SELECT CONCAT(u.first_name, ' ', u.last_name) INTO client_name FROM users u WHERE u.id = NEW.client_id;
SELECT CONCAT(u.first_name, ' ', u.last_name) INTO seller_name FROM users u WHERE u.id = NEW.seller_id;
SELECT p.title INTO product_name FROM products p WHERE p.id = NEW.product_id;
```

### 2. Функция create_booking_confirmation_notification

```sql
-- БЫЛО:
SELECT u.name INTO client_name FROM users u WHERE u.id = NEW.client_id;
SELECT u.name INTO seller_name FROM users u WHERE u.id = NEW.seller_id;
SELECT p.name INTO product_name FROM products p WHERE p.id = NEW.product_id;

-- СТАЛО:
SELECT CONCAT(u.first_name, ' ', u.last_name) INTO client_name FROM users u WHERE u.id = NEW.client_id;
SELECT CONCAT(u.first_name, ' ', u.last_name) INTO seller_name FROM users u WHERE u.id = NEW.seller_id;
SELECT p.title INTO product_name FROM products p WHERE p.id = NEW.product_id;
```

### 3. Функция create_rental_completion_notification

```sql
-- БЫЛО:
SELECT u.name INTO client_name FROM users u WHERE u.id = NEW.client_id;
SELECT u.name INTO seller_name FROM users u WHERE u.id = NEW.seller_id;
SELECT p.name INTO product_name FROM products p WHERE p.id = NEW.product_id;

-- СТАЛО:
SELECT CONCAT(u.first_name, ' ', u.last_name) INTO client_name FROM users u WHERE u.id = NEW.client_id;
SELECT CONCAT(u.first_name, ' ', u.last_name) INTO seller_name FROM users u WHERE u.id = NEW.seller_id;
SELECT p.title INTO product_name FROM products p WHERE p.id = NEW.product_id;
```

## Применение исправлений

### 1. Применить исправленную миграцию
```bash
node apply-notification-fix.js
```

### 2. Перезапустить сервер
```bash
npm run dev
```

## Результат

После исправления:
- ✅ Функции уведомлений используют правильные названия полей
- ✅ Обновление статуса бронирования работает без ошибок
- ✅ Триггеры уведомлений срабатывают корректно
- ✅ Система подписания договоров работает полностью

## Проверка

1. Клиент подписывает договор → статус меняется на "pending" ✅
2. Продавец подписывает договор → статус меняется на "confirmed" ✅
3. Создаются уведомления через триггеры ✅
4. Ошибка 500 больше не возникает ✅

## Файлы изменены

- `database/migrations/037_integrate_notification_templates.sql` - исправлены функции уведомлений
- `apply-notification-fix.js` - скрипт применения исправлений

## Технические детали

### Исправленные функции PostgreSQL:
- `create_booking_lifecycle_notification()`
- `create_booking_confirmation_notification()`
- `create_rental_completion_notification()`

### Исправленные поля:
- `u.name` → `CONCAT(u.first_name, ' ', u.last_name)`
- `p.name` → `p.title`

### Триггеры:
- `trigger_booking_confirmation_notification` - срабатывает при изменении статуса на "confirmed"
- `trigger_rental_completion_notification` - срабатывает при изменении статуса на "completed"



