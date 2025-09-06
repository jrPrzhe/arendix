# Исправление проверки минимального срока аренды

## Проблема

Логика проверки минимального срока аренды (поле `min_rental_days` в товарах) **не работала**. 

**Пример проблемы:**
- Товар ID: `c79eaa52-19dc-4f9a-b7a9-809534c4d18f` (Светильник)
- Установлен минимальный срок: **10 дней**
- Но система разрешала бронирование на **2-3 дня**

## Причина

1. **На бэкенде** в функции `createDraft` (`api/src/controllers/bookingController.js`) **отсутствовала** проверка `min_rental_days`
2. **На фронтенде** в `ProductPage.js` валидация дат была неполной

## Решение

### 1. Исправление бэкенда

Добавлена проверка в `api/src/controllers/bookingController.js` в функции `createDraft`:

```javascript
// Рассчитываем количество дней аренды
const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

// Проверяем минимальный срок аренды
if (product.min_rental_days && days < product.min_rental_days) {
  return res.status(400).json({
    success: false,
    error: `Минимальный срок аренды для этого товара: ${product.min_rental_days} дней. Вы выбрали: ${days} дней.`
  });
}

// Проверяем максимальный срок аренды (если установлен)
if (product.max_rental_days && days > product.max_rental_days) {
  return res.status(400).json({
    success: false,
    error: `Максимальный срок аренды для этого товара: ${product.max_rental_days} дней. Вы выбрали: ${days} дней.`
  });
}
```

### 2. Исправление фронтенда

Добавлена валидация в `frontend/src/pages/ProductPage.js` в функции `handleBooking`:

```javascript
// Проверяем минимальный срок аренды
const startDate = new Date(rentalData.startDate);
const endDate = new Date(rentalData.endDate);
const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));

if (product.min_rental_days && days < product.min_rental_days) {
  alert(`Минимальный срок аренды для этого товара: ${product.min_rental_days} дней. Вы выбрали: ${days} дней.`);
  return;
}

// Проверяем максимальный срок аренды (если установлен)
if (product.max_rental_days && days > product.max_rental_days) {
  alert(`Максимальный срок аренды для этого товара: ${product.max_rental_days} дней. Вы выбрали: ${days} дней.`);
  return;
}
```

## Результат тестирования

### Существующие нарушения
Найдено **2 бронирования** с нарушением минимального срока для товара `c79eaa52-19dc-4f9a-b7a9-809534c4d18f`:
- 2 дня аренды при минимуме 10 дней
- Статусы: `draft` и `completed`

### Симуляция API
✅ **Все тесты прошли успешно:**
- 2 дня: ❌ ЗАБЛОКИРОВАНО (корректно)
- 5 дней: ❌ ЗАБЛОКИРОВАНО (корректно)
- 10 дней: ✅ РАЗРЕШЕНО (корректно)
- 15 дней: ✅ РАЗРЕШЕНО (корректно)

## Применение исправления

Исправление уже применено в файлах:
- `api/src/controllers/bookingController.js`
- `frontend/src/pages/ProductPage.js`

## Тестирование

Запустите проверку:
```bash
node test-min-rental-fix.js
```

Скрипт покажет:
- Данные проблемного товара
- Существующие нарушения в БД
- Результаты симуляции API

## Влияние на существующие данные

- **Существующие бронирования**: Остаются без изменений
- **Новые бронирования**: Проверяются на минимальный/максимальный срок
- **Обратная совместимость**: Полная

## Файлы изменений

- `api/src/controllers/bookingController.js` - валидация на бэкенде
- `frontend/src/pages/ProductPage.js` - валидация на фронтенде
- `test-min-rental-fix.js` - скрипт проверки
- `check-product-min-rental.js` - скрипт диагностики

## Дополнительные проверки

### Для товаров с min_rental_days:
```sql
SELECT 
  p.title,
  p.min_rental_days,
  COUNT(b.id) as violations_count
FROM products p
LEFT JOIN bookings b ON p.id = b.product_id 
  AND b.total_days < p.min_rental_days
WHERE p.min_rental_days IS NOT NULL
GROUP BY p.id, p.title, p.min_rental_days
HAVING COUNT(b.id) > 0;
```

### Для просмотра всех нарушений:
```sql
SELECT 
  p.title,
  p.min_rental_days,
  b.total_days,
  b.status,
  u.first_name,
  u.last_name
FROM bookings b
JOIN products p ON b.product_id = p.id
JOIN users u ON b.client_id = u.id
WHERE p.min_rental_days IS NOT NULL 
  AND b.total_days < p.min_rental_days
ORDER BY b.created_at DESC;
```

---

**Проблема решена!** Теперь система корректно проверяет минимальный и максимальный срок аренды как на бэкенде, так и на фронтенде.
