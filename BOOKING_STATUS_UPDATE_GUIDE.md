# Руководство по обновлению статуса бронирования

## Описание

Для обновления статуса бронирования нужно использовать тот же API endpoint, что и на странице `/bookings`. Это `PATCH /api/client/bookings/:id/status`.

## API Endpoint

### Основной endpoint
```
PATCH /api/client/bookings/:id/status
```

### Заголовки
```
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
```

### Тело запроса
```json
{
  "status": "новый_статус",
  "cancel_reason": "причина_отмены" // опционально, только для отмены
}
```

## Доступные статусы

### Для клиентов:
- `draft` → `pending` (отправка на рассмотрение)
- `pending` → `cancelled` (отмена)
- `confirmed` → `cancelled` (отмена)
- `in_progress` → `completed` (завершение)

### Для продавцов:
- `pending` → `confirmed` (подтверждение)
- `pending` → `rejected` (отклонение)
- `confirmed` → `ready` (готов к выдаче)
- `ready` → `in_progress` (начало аренды)
- `in_progress` → `completed` (завершение)

## Примеры использования

### 1. Отправка бронирования на рассмотрение
```javascript
const response = await fetch('/api/client/bookings/123/status', {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    status: 'pending'
  })
});
```

### 2. Отмена бронирования
```javascript
const response = await fetch('/api/client/bookings/123/status', {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    status: 'cancelled',
    cancel_reason: 'Изменились планы'
  })
});
```

### 3. Завершение аренды
```javascript
const response = await fetch('/api/client/bookings/123/status', {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    status: 'completed'
  })
});
```

## Тестовые скрипты

### 1. Полный тест API (`test-client-bookings-api.js`)
```bash
cd api
node test-client-bookings-api.js
```

Этот скрипт тестирует:
- Авторизацию
- Получение списка бронирований
- Получение деталей бронирования
- Обновление статуса

### 2. Простой тест статуса (`test-booking-status-update-simple.js`)
```bash
cd api
node test-booking-status-update-simple.js
```

Этот скрипт тестирует только:
- Авторизацию
- Получение бронирований
- Обновление статуса

## Настройка тестовых скриптов

Перед запуском тестовых скриптов нужно:

1. **Установить зависимости:**
   ```bash
   cd api
   npm install axios
   ```

2. **Настроить учетные данные:**
   Отредактировать файлы тестов и указать реальные:
   ```javascript
   const TEST_EMAIL = 'ваш_email@example.com';
   const TEST_PASSWORD = 'ваш_пароль';
   ```

3. **Убедиться, что сервер запущен:**
   ```bash
   cd api
   npm start
   ```

## Структура ответа API

### Успешный ответ:
```json
{
  "success": true,
  "message": "Статус успешно изменен на \"pending\"",
  "booking": {
    "id": "123",
    "status": "pending",
    "updated_at": "2025-08-11T10:49:45.939Z",
    "cancel_reason": null
  }
}
```

### Ответ с ошибкой:
```json
{
  "success": false,
  "error": "Недопустимый переход статуса с \"completed\" на \"pending\" для роли \"client\""
}
```

## Валидация переходов статусов

API автоматически проверяет допустимость переходов между статусами:

1. **Проверка роли пользователя** - клиент может выполнять только разрешенные действия
2. **Проверка текущего статуса** - не все переходы разрешены
3. **Проверка обязательных полей** - для отмены требуется указать причину

## Обработка ошибок

### Основные типы ошибок:
- `400` - Недопустимый переход статуса
- `403` - Недостаточно прав
- `404` - Бронирование не найдено
- `500` - Внутренняя ошибка сервера

### Пример обработки:
```javascript
try {
  const response = await fetch('/api/client/bookings/123/status', {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ status: 'pending' })
  });
  
  const data = await response.json();
  
  if (data.success) {
    console.log('Статус обновлен:', data.booking);
  } else {
    console.error('Ошибка:', data.error);
  }
} catch (error) {
  console.error('Ошибка запроса:', error);
}
```

## Интеграция с фронтендом

### В React компоненте:
```javascript
import { clientAPI } from '../utils/api';

const updateStatus = async (bookingId, newStatus, cancelReason = null) => {
  try {
    const response = await clientAPI.updateBookingStatus(bookingId, {
      status: newStatus,
      ...(cancelReason && { cancel_reason: cancelReason })
    });
    
    if (response.success) {
      // Обновить UI
      setBookings(prev => prev.map(b => 
        b.id === bookingId ? response.booking : b
      ));
    }
  } catch (error) {
    console.error('Ошибка обновления статуса:', error);
  }
};
```

## Рекомендации

1. **Всегда проверяйте ответ API** на `success: true`
2. **Обрабатывайте ошибки** и показывайте пользователю понятные сообщения
3. **Обновляйте UI** только после успешного ответа от сервера
4. **Используйте валидацию** на фронтенде для улучшения UX
5. **Логируйте действия** для отладки и аудита
