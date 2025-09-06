# 🐛 Отладка проблемы с подписанием договора

## Проблема
Клиент нажимает "Подписать договор", но статус в базе данных остается `draft` и `client_signed_at` остается пустым.

## Пошаговая отладка

### 1. Проверьте консоль браузера
1. Откройте `http://localhost:3000/client?tab=bookings`
2. Нажмите F12 → Console
3. Попробуйте подписать договор
4. **Ищите ошибки JavaScript в красном цвете**

### 2. Проверьте Network вкладку
1. F12 → Network tab
2. Попробуйте подписать договор
3. **Ищите запросы к `/api/bookings/*/sign-and-submit`**
4. Проверьте статус ответа (должен быть 200, не 400/401/500)

### 3. Проверьте логи backend
В терминале где запущен backend ищите сообщения:
```
🔥 === НОВАЯ ФУНКЦИЯ: signContractAndSubmit ВЫЗВАНА ===
📝 Клиент подписывает договор и отправляет продавцу...
```

**Если этих логов НЕТ** → проблема на фронтенде
**Если логи ЕСТЬ, но ошибка** → проблема в backend

### 4. Возможные проблемы и решения

#### A) Фронтенд не вызывает правильный API
**Симптомы**: Нет логов в backend
**Решение**: Проверить Network tab, возможно вызывается старый endpoint

#### B) Проблема с аутентификацией
**Симптомы**: 401 Unauthorized в Network tab
**Решение**: Перезайти в систему

#### C) Данные договора неправильные
**Симптомы**: 400 Bad Request в Network tab  
**Решение**: Проверить структуру contractData

#### D) ContractModal не передает данные
**Симптомы**: API вызывается, но без contractData
**Решение**: Проверить handleAgree в ContractModal

### 5. Принудительный тест (если ничего не работает)

Выполните в консоли браузера на странице клиента:
```javascript
// Получить ID черновика
const booking = document.querySelector('[data-booking-id]')?.dataset?.bookingId;
console.log('Booking ID:', booking);

// Принудительно вызвать API
fetch(`/api/bookings/${booking}/sign-and-submit`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + localStorage.getItem('token')
  },
  body: JSON.stringify({
    contractData: {
      test: 'manual test',
      date: new Date().toISOString()
    }
  })
})
.then(res => res.json())
.then(data => console.log('Результат:', data))
.catch(err => console.error('Ошибка:', err));
```

### 6. Проверка в базе данных

После попытки подписания:
```sql
SELECT id, status, client_signed_at, client_contract_data 
FROM bookings 
WHERE id = 'ваш-booking-id';
```

Если `client_signed_at` все еще NULL → API не вызывался или упал с ошибкой.

## Ожидаемое поведение

1. **Клиент**: Нажимает "Подписать договор"
2. **ContractModal**: Открывается, клиент ставит галочку, нажимает "Согласиться"  
3. **Frontend**: Вызывает `bookingsAPI.signContractAndSubmit(bookingId, contractData)`
4. **Backend**: Логи показывают вызов функции
5. **Database**: `status` → `pending`, `client_signed_at` → NOW()
6. **Frontend**: UI обновляется, показывает новый статус
7. **Продавец**: Видит бронирование в статусе "Ожидает подтверждения"

## Быстрое исправление

Если проблема критическая, можно временно обновить статус вручную:
```sql
UPDATE bookings 
SET 
  status = 'pending',
  client_signed_at = NOW(),
  client_contract_data = '{"manual": "test", "date": "2025-08-18"}',
  updated_at = NOW()
WHERE status = 'draft' 
  AND id = 'проблемный-booking-id';
```





