# Исправление отсутствующего столбца cancel_reason

## Описание проблемы

При тестировании обновления статуса бронирования возникла ошибка:

```
❌ Ошибка в запросе 3: столбец "cancel_reason" не существует
```

## Причина ошибки

В таблице `bookings` отсутствует столбец `cancel_reason`, который необходим для хранения причины отмены бронирования. Этот столбец используется в:

1. **Контроллере бронирований** - для обновления статуса на 'cancelled'
2. **Фронтенде** - для отображения причины отмены
3. **Тестовых скриптах** - для проверки функциональности

## Структура таблицы bookings

В текущей схеме базы данных таблица `bookings` содержит:

```sql
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Даты аренды
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days INTEGER NOT NULL,
    
    -- Стоимость
    daily_rate DECIMAL(10,2) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    deposit_amount DECIMAL(10,2) DEFAULT 0,
    service_fee DECIMAL(10,2) DEFAULT 0,
    
    -- Количество и статус
    quantity INTEGER DEFAULT 1,
    status booking_status NOT NULL DEFAULT 'pending',
    pickup_notes TEXT,
    return_notes TEXT,
    
    -- Время
    pickup_time TIME,
    return_time TIME,
    
    -- Метаданные
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    confirmed_at TIMESTAMP WITH TIME ZONE,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    
    -- Ограничения
    CONSTRAINT bookings_dates_check CHECK (start_date < end_date),
    CONSTRAINT bookings_total_days_check CHECK (total_days > 0),
    CONSTRAINT bookings_amount_check CHECK (total_amount > 0),
    CONSTRAINT bookings_quantity_check CHECK (quantity > 0)
);
```

## Решение

### 1. Создана миграция для добавления столбца

**Файл:** `api/add-cancel-reason-column.sql`

```sql
-- Миграция для добавления столбца cancel_reason в таблицу bookings
-- Этот столбец необходим для хранения причины отмены бронирования

-- Добавляем столбец cancel_reason
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancel_reason TEXT;

-- Добавляем комментарий к столбцу
COMMENT ON COLUMN bookings.cancel_reason IS 'Причина отмены бронирования';

-- Проверяем, что столбец добавлен
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'bookings' AND column_name = 'cancel_reason';
```

### 2. Создан скрипт для применения миграции

**Файл:** `api/add-cancel-reason-column.js`

Скрипт автоматически:
- Применяет SQL-миграцию
- Проверяет структуру таблицы
- Подтверждает добавление столбца

### 3. Обновлен тестовый скрипт

**Файл:** `api/test-booking-status-update.js`

Добавлена подсказка при ошибке:
```javascript
console.log('💡 Возможно, нужно добавить столбец cancel_reason. Запустите: node add-cancel-reason-column.js');
```

## Порядок применения исправления

### Шаг 1: Добавить столбец cancel_reason
```bash
cd api
node add-cancel-reason-column.js
```

### Шаг 2: Проверить исправление
```bash
cd api
node test-booking-status-update.js
```

### Шаг 3: Перезапустить сервер
```bash
cd api
npm start
```

## Результат исправления

После применения исправления:

1. ✅ **Столбец cancel_reason** добавлен в таблицу bookings
2. ✅ **Отмена бронирований** работает корректно
3. ✅ **Тестирование** проходит без ошибок
4. ✅ **Фронтенд** может отображать причину отмены
5. ✅ **API** корректно обрабатывает отмену бронирований

## Использование столбца cancel_reason

### В контроллере бронирований:
```javascript
if (status === 'cancelled') {
  updateQuery = `
    UPDATE bookings 
    SET status = $1, cancel_reason = $2, cancelled_at = NOW(), updated_at = NOW()
    WHERE id = $3
    RETURNING *
  `;
  updateParams = [status, cancel_reason, id];
}
```

### В валидации:
```javascript
if (newStatus === 'cancelled') {
  if (!body.cancel_reason?.trim()) {
    return {
      isValid: false,
      error: 'При отмене бронирования необходимо указать причину'
    };
  }
}
```

### В уведомлениях:
```javascript
await createBookingStatusNotification(id, status, {
  changedBy: userRole,
  previousStatus: currentStatus,
  cancel_reason: cancel_reason
});
```

## Рекомендации

1. **Всегда проверять структуру таблиц** перед написанием SQL-запросов
2. **Создавать миграции** для изменений схемы базы данных
3. **Тестировать функциональность** после применения миграций
4. **Документировать изменения** в схеме базы данных
5. **Использовать IF NOT EXISTS** для безопасного добавления столбцов
