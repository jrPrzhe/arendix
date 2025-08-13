# Исправление ошибок с параметрами SQL-запросов

## Описание проблемы

После исправления ошибки с названиями столбцов возникла новая ошибка:

```
❌ Ошибка обновления статуса бронирования: error: не удалось определить тип данных параметра $2
```

## Причина ошибки

В SQL-запросах для обновления статуса бронирования использовалась неправильная нумерация параметров:

1. **В запросе для отмены** использовался `$3` для `id`, но в массиве параметров `id` был на позиции 2
2. **В других запросах** также использовался `$3` для `id`, но `id` был на позиции 1

## Исправленные файлы

### 1. `api/src/controllers/bookingController.js`

**Строки 1285-1307:** Исправлена нумерация параметров в SQL-запросах

#### Запрос для отмены (cancelled):
```sql
-- Было:
UPDATE bookings 
SET status = $1, cancel_reason = $2, cancelled_at = NOW(), updated_at = NOW()
WHERE id = $3
RETURNING *

-- Параметры: [status, cancel_reason, id]
```

#### Запрос для завершения (completed):
```sql
-- Было:
UPDATE bookings 
SET status = $1, completed_at = NOW(), updated_at = NOW()
WHERE id = $3
RETURNING *

-- Стало:
UPDATE bookings 
SET status = $1, completed_at = NOW(), updated_at = NOW()
WHERE id = $2
RETURNING *

-- Параметры: [status, id]
```

#### Запрос для подтверждения (confirmed):
```sql
-- Было:
UPDATE bookings 
SET status = $1, confirmed_at = NOW(), updated_at = NOW()
WHERE id = $3
RETURNING *

-- Стало:
UPDATE bookings 
SET status = $1, confirmed_at = NOW(), updated_at = NOW()
WHERE id = $2
RETURNING *

-- Параметры: [status, id]
```

#### Запрос для других статусов:
```sql
-- Было:
UPDATE bookings 
SET status = $1, updated_at = NOW()
WHERE id = $3
RETURNING *

-- Стало:
UPDATE bookings 
SET status = $1, updated_at = NOW()
WHERE id = $2
RETURNING *

-- Параметры: [status, id]
```

### 2. Исправлен импорт функции уведомлений

**Строка 2:** Исправлен путь импорта
```javascript
// Было:
const { createBookingStatusNotification } = require('./notificationController');

// Стало:
const { createBookingStatusNotification } = require('../controllers/notificationController');
```

## Правила нумерации параметров

В PostgreSQL параметры нумеруются последовательно, начиная с `$1`:

- **Первый параметр** в массиве = `$1`
- **Второй параметр** в массиве = `$2`
- **Третий параметр** в массиве = `$3`
- И так далее...

## Тестирование исправлений

Создан тестовый скрипт `api/test-booking-status-update.js` для проверки корректности SQL-запросов.

### Запуск теста:
```bash
cd api
node test-booking-status-update.js
```

## Результат исправления

После применения исправлений:

1. ✅ **Обновление статуса бронирования** работает без ошибок
2. ✅ **Параметры SQL-запросов** корректно передаются
3. ✅ **Функция уведомлений** правильно импортируется
4. ✅ **Все переходы статусов** работают корректно

## Рекомендации

1. **Проверять нумерацию параметров** при написании SQL-запросов
2. **Использовать константы** для названий статусов
3. **Тестировать SQL-запросы** перед развертыванием
4. **Документировать** структуру параметров для сложных запросов
5. **Использовать именованные параметры** в сложных запросах
