# Исправление функциональности кнопки "Отменить" в бронированиях

## Проблема
Кнопка "Отменить" в личных кабинетах продавца и покупателя во вкладке "Бронирования" не работала.

## Анализ проблемы
1. **API конфликт**: Существовало два разных API метода для отмены:
   - `bookingsAPI.cancelBooking()` → POST `/bookings/:bookingId/cancel`
   - `clientAPI.cancelBooking()` → PATCH `/client/bookings/:id/cancel`

2. **Неправильный выбор API**: В `BookingsPage.js` использовался только `bookingsAPI.cancelBooking()`, но для клиентов нужно было использовать `clientAPI.cancelBooking()`

3. **Отсутствие кнопки отмены для продавцов**: В `SellerBookingsPage.js` кнопка отмены отсутствовала

## Выполненные исправления

### 1. Обновлен `frontend/src/pages/BookingsPage.js`
```javascript
// Добавлена логика выбора правильного API в зависимости от роли пользователя
case 'cancel':
  if (user.role === 'client') {
    response = await clientAPI.cancelBooking(bookingId, cancelReason);
  } else if (user.role === 'seller') {
    response = await sellerAPI.cancelBooking(bookingId, cancelReason);
  } else {
    response = await bookingsAPI.cancelBooking(bookingId, cancelReason);
  }
```

### 2. Добавлен метод отмены в `frontend/src/utils/api.js`
```javascript
// В sellerAPI добавлен новый метод
export const sellerAPI = {
  // ... существующие методы
  
  // Отмена бронирования
  cancelBooking: (id, reason) => api.post(`/bookings/${id}/cancel`, { reason }),
};
```

### 3. Обновлен `frontend/src/pages/SellerBookingsPage.js`
- Добавлена функция `handleCancel()` для продавцов
- Добавлена кнопка "Отменить" для статусов `pending` и `confirmed`
- Использует `sellerAPI.cancelBooking()` для отправки запроса

## Структура API эндпоинтов отмены

### Для клиентов:
- **Метод**: PATCH
- **URL**: `/client/bookings/:id/cancel`
- **Контроллер**: `api/src/routes/client.js`

### Для продавцов:
- **Метод**: POST  
- **URL**: `/bookings/:bookingId/cancel`
- **Контроллер**: `api/src/controllers/bookingController.js`

### Для администраторов:
- **Метод**: POST
- **URL**: `/bookings/:bookingId/cancel`
- **Контроллер**: `api/src/controllers/bookingController.js`

## Логика отображения кнопки отмены

### В BookingsPage.js (универсальная страница):
- Кнопка отображается для статусов: `['draft', 'pending', 'confirmed']`
- Доступна для клиентов и продавцов, участвующих в бронировании
- Использует модальное окно подтверждения

### В SellerBookingsPage.js (страница продавца):
- Кнопка отображается для статусов: `['pending', 'confirmed']`
- Отдельная кнопка с иконкой запрета (FaBan)
- Вызывает prompt для ввода причины отмены

## Тестирование

Создан тестовый скрипт `test-cancel-booking.js` для проверки работы API:
- Проверка доступности сервера
- Тестирование API отмены для клиентов
- Тестирование API отмены для продавцов

## Файлы, которые были изменены:
1. `frontend/src/pages/BookingsPage.js` - исправлена логика выбора API
2. `frontend/src/pages/SellerBookingsPage.js` - добавлена кнопка и функция отмены
3. `frontend/src/utils/api.js` - добавлен метод `sellerAPI.cancelBooking()`
4. `test-cancel-booking.js` - создан тестовый скрипт

## Дополнительные исправления (второй этап)

### Обнаруженная проблема
После тестирования выяснилось, что кнопка "Отменить" в личных кабинетах (`ClientDashboard.js` и `SellerDashboard.js`) использовала неправильные API методы:

1. **ClientDashboard.js**: использовал `clientAPI.updateBookingStatus()` вместо `clientAPI.cancelBooking()`
2. **SellerDashboard.js**: использовал `sellerAPI.updateBookingStatus()` вместо `sellerAPI.cancelBooking()`

### Исправления в ClientDashboard.js
```javascript
// БЫЛО:
const response = await clientAPI.updateBookingStatus(bookingToCancel.id, { 
  status: 'cancelled',
  cancel_reason: cancelReason.trim()
});

// СТАЛО:
const response = await clientAPI.cancelBooking(bookingToCancel.id, cancelReason.trim());
```

### Исправления в SellerDashboard.js
```javascript
// Добавлена специальная логика для обработки отмены
if (newStatus === 'cancelled') {
  const reason = prompt('Укажите причину отмены:');
  if (!reason) return;
  
  const response = await sellerAPI.cancelBooking(bookingId, reason);
  
  if (response.data.success) {
    await loadBookings();
    alert('Бронирование успешно отменено');
  }
  return;
}
```

## Результат
Кнопка "Отменить" теперь функциональна для:
- ✅ Клиентов в личном кабинете (`ClientDashboard.js`)
- ✅ Продавцов в личном кабинете (`SellerDashboard.js`)  
- ✅ Администраторов в админ-панели (`BookingsPage.js`)
- ✅ Правильно работает с разными API эндпоинтами
- ✅ Требует ввод причины отмены
- ✅ Обновляет список бронирований после отмены
- ✅ Использует правильные HTTP методы (PATCH для клиентов, POST для продавцов/админов)
