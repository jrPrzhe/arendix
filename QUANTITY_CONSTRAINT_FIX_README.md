# Исправление ограничения количества товаров

## Проблема

При обновлении товара возникала ошибка нарушения ограничения базы данных:

```
Ошибка обновления товара: error: новая строка в отношении "products" нарушает ограничение-проверку "products_available_quantity_limit"
```

## Причина

В базе данных существует ограничение `products_available_quantity_limit`, которое требует:
```sql
CONSTRAINT products_available_quantity_limit CHECK (available_quantity <= quantity)
```

Это означает, что доступное количество товара (`available_quantity`) не может превышать общее количество (`quantity`).

При обновлении товара через API продавца, если новое значение `quantity` меньше текущего `available_quantity`, ограничение нарушается.

## Решение

### 1. Исправление API обновления товара

В файле `api/src/routes/seller/products.js` изменен SQL-запрос UPDATE:

**Было:**
```sql
UPDATE products 
SET title = $1, description = $2, price_per_day = $3, category_id = $4, 
    quantity = $5, status = 'moderation', updated_at = NOW()
WHERE id = $6 AND seller_id = $7
```

**Стало:**
```sql
UPDATE products 
SET title = $1, description = $2, price_per_day = $3, category_id = $4, 
    quantity = $5, available_quantity = LEAST($5, available_quantity), status = 'moderation', updated_at = NOW()
WHERE id = $6 AND seller_id = $7
```

Функция `LEAST($5, available_quantity)` автоматически устанавливает `available_quantity` равным меньшему из значений: новое количество или текущее доступное количество.

### 2. Обновление возвращаемых полей

Также добавлено поле `available_quantity` в RETURNING для проверки результата:
```sql
RETURNING id, title, description, price_per_day, category_id, status, quantity, available_quantity, updated_at
```

## Файлы для исправления

- `api/src/routes/seller/products.js` - основной файл с исправлением

## Скрипты для тестирования и исправления

### Тестирование исправления
```bash
node test-quantity-constraint-fix.js
```

Этот скрипт:
1. Входит в систему как продавец
2. Получает список товаров
3. Пытается обновить товар с новым количеством
4. Проверяет, что ограничение соблюдено

### Исправление существующих нарушений
```bash
node fix-quantity-constraint-violations.js
```

Этот скрипт:
1. Находит все товары с нарушением ограничения
2. Исправляет их, устанавливая `available_quantity = quantity`
3. Проверяет результат

## Логика работы

1. **При обновлении товара:**
   - Если новое `quantity` >= текущего `available_quantity` → `available_quantity` остается без изменений
   - Если новое `quantity` < текущего `available_quantity` → `available_quantity` устанавливается равным новому `quantity`

2. **Пример:**
   - Товар: `quantity = 100`, `available_quantity = 80`
   - Обновляем: `quantity = 50`
   - Результат: `quantity = 50`, `available_quantity = 50` (автоматически скорректировано)

## Преимущества решения

✅ **Автоматическое исправление** - не требует ручного вмешательства
✅ **Соблюдение ограничений** - всегда выполняет `available_quantity <= quantity`
✅ **Обратная совместимость** - не ломает существующую логику
✅ **Безопасность** - предотвращает ошибки обновления

## Проверка работы

После применения исправления:
1. Запустите скрипт исправления существующих нарушений
2. Протестируйте обновление товара через API
3. Убедитесь, что ошибка `products_available_quantity_limit` больше не возникает

