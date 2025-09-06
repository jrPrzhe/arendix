# Исправление ошибки подписания договора продавцом

## Проблема

У продавца возникала ошибка 500 при попытке подписать договор:
```
Ошибка сохранения договора: Request failed with status code 500
```

## Причина

В коде контроллера использовались неправильные названия полей базы данных:

1. **В коде проверялось**: `booking.client_signed_at`
2. **В базе данных существовало**: `booking.client_agreement_accepted`

Аналогичная проблема была с полем продавца:
1. **В коде обновлялось**: `seller_signed_at`
2. **В базе данных существовало**: `seller_agreement_accepted`

## Исправления

### 1. Контроллер bookingController.js

#### Метод signContractAndSubmit (клиент подписывает)
```javascript
// БЫЛО:
SET client_signed_at = NOW()

// СТАЛО:
SET client_agreement_accepted = true,
    client_agreement_accepted_at = NOW()
```

#### Метод signContractAndConfirm (продавец подписывает)
```javascript
// БЫЛО:
if (!booking.client_signed_at) {
  return res.status(400).json({
    error: 'Клиент еще не подписал договор'
  });
}

// СТАЛО:
if (!booking.client_agreement_accepted) {
  return res.status(400).json({
    error: 'Клиент еще не подписал договор'
  });
}

// БЫЛО:
SET seller_signed_at = NOW()

// СТАЛО:
SET seller_agreement_accepted = true,
    seller_agreement_accepted_at = NOW()
```

### 2. SQL запросы

Исправлены SQL запросы для использования правильных названий полей.

### 3. Миграция базы данных

Создана миграция `034_fix_contract_signing_fields.sql` для добавления недостающих полей:

```sql
-- Поля согласий
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS client_agreement_accepted BOOLEAN DEFAULT FALSE;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS client_agreement_accepted_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS seller_agreement_accepted BOOLEAN DEFAULT FALSE;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS seller_agreement_accepted_at TIMESTAMP WITH TIME ZONE;

-- Данные договора
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS client_contract_data JSONB;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS seller_contract_data JSONB;

-- Дополнительные поля
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS contract_type VARCHAR(50) DEFAULT 'pickup';
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS delivery_type VARCHAR(50) DEFAULT 'pickup';
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS delivery_address TEXT;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS delivery_cost DECIMAL(10,2) DEFAULT 0;
```

## Применение исправлений

### 1. Применить миграцию базы данных
```bash
node apply-contract-signing-fix.js
```

### 2. Перезапустить сервер
```bash
npm run dev
```

## Результат

После исправления:
- ✅ Продавец может подписывать договор без ошибок
- ✅ Статус бронирования корректно обновляется на "confirmed"
- ✅ Все поля подписи синхронизированы между кодом и базой данных
- ✅ Система подписания договоров работает корректно

## Проверка

1. Клиент подписывает договор → статус меняется на "pending"
2. Продавец подписывает договор → статус меняется на "confirmed"
3. Ошибка 500 больше не возникает

## Файлы изменены

- `api/src/controllers/bookingController.js` - исправлены названия полей
- `database/migrations/034_fix_contract_signing_fields.sql` - новая миграция
- `apply-contract-signing-fix.js` - скрипт применения миграции



