# Исправление удаления товаров: сохранение отзывов и статистики

## Проблема

При удалении товара от магазина удалялись:
- ❌ Все отзывы о товаре (и соответственно о продавце)
- ❌ Вся статистика продавца (рейтинг, количество отзывов)

Это происходило из-за:
1. В админской панели: явное удаление отзывов `DELETE FROM reviews WHERE product_id = $1`
2. В продавческой панели: каскадное удаление через `ON DELETE CASCADE`
3. Триггеры не срабатывали при каскадном удалении для пересчета рейтинга

## Решение

### Изменения в базе данных

1. **Изменен внешний ключ** `reviews.product_id`:
   ```sql
   -- Было: ON DELETE CASCADE
   -- Стало: ON DELETE SET NULL
   ALTER TABLE reviews DROP CONSTRAINT reviews_product_id_fkey;
   ALTER TABLE reviews ADD CONSTRAINT reviews_product_id_fkey 
       FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL;
   ```

2. **Создана функция безопасного удаления**:
   ```sql
   CREATE OR REPLACE FUNCTION safe_delete_product(product_uuid UUID)
   ```
   - Устанавливает `product_id = NULL` в отзывах
   - Удаляет связанные данные (изображения, избранное, просмотры)
   - Удаляет сам товар
   - Сохраняет отзывы о продавце

3. **Обновлены триггеры** для корректного пересчета рейтингов

### Изменения в коде

1. **Админская панель** (`api/src/routes/admin.js`):
   ```javascript
   // Было:
   await query('DELETE FROM reviews WHERE product_id = $1', [id]);
   
   // Стало:
   await query('SELECT safe_delete_product($1)', [id]);
   ```

2. **Продавческая панель** (`api/src/routes/seller/products.js`):
   ```javascript
   // Было:
   DELETE FROM products WHERE id = $1 AND seller_id = $2
   
   // Стало:
   SELECT safe_delete_product($1)
   ```

## Результат

После исправления при удалении товара:
- ✅ Отзывы о продавце сохраняются
- ✅ Рейтинг и статистика продавца остаются
- ✅ `product_id` в отзывах устанавливается в `NULL`
- ✅ Связанные данные (изображения, избранное) удаляются корректно

## Применение исправления

### 1. Автоматическое применение

Запустите скрипт миграции:
```bash
node simple-product-deletion-fix.js
```

Скрипт:
- Проверит подключение к БД
- Применит безопасную миграцию
- Протестирует функциональность

### 2. Проверка результата

Запустите скрипт проверки:
```bash
node test-deletion-fix.js
```

Скрипт покажет:
- Статус функции и триггеров
- Количество "сиротских" отзывов
- Общую статистику системы

### 3. Ручное применение

1. Подключитесь к PostgreSQL:
   ```bash
   psql -h localhost -U postgres -d arenda_platform
   ```

2. Выполните миграцию:
   ```sql
   \i database/migrations/010_fix_product_deletion_preserve_reviews_safe.sql
   ```

## Проверка работоспособности

### Тест 1: Проверка функции
```sql
-- Создать тестовый товар с отзывом
-- Удалить товар через safe_delete_product()
-- Проверить, что отзыв остался с product_id = NULL
```

### Тест 2: Проверка рейтинга
```sql
-- Проверить рейтинг продавца до удаления товара
SELECT rating, total_reviews FROM users WHERE id = 'seller_id';

-- Удалить товар
SELECT safe_delete_product('product_id');

-- Проверить, что рейтинг не изменился
SELECT rating, total_reviews FROM users WHERE id = 'seller_id';
```

## Влияние на существующие данные

- **Существующие отзывы**: Остаются без изменений
- **Существующие товары**: Удаляются по новой логике
- **Обратная совместимость**: Полная

## Файлы изменений

- `database/migrations/010_fix_product_deletion_preserve_reviews_safe.sql` - безопасная миграция БД
- `api/src/routes/admin.js` - обновленная логика удаления (админ)
- `api/src/routes/seller/products.js` - обновленная логика удаления (продавец)
- `simple-product-deletion-fix.js` - скрипт применения миграции
- `test-deletion-fix.js` - скрипт проверки и тестирования
- `test-db-connection.js` - скрипт проверки подключения к БД

## Дополнительные улучшения

В будущем можно рассмотреть:
1. Добавление поля `deleted_product_title` в отзывы для сохранения информации о товаре
2. Архивирование товаров вместо физического удаления
3. Интерфейс для просмотра "сиротских" отзывов (с `product_id = NULL`)

## Мониторинг

Отслеживайте количество отзывов с `product_id = NULL`:
```sql
SELECT COUNT(*) as orphaned_reviews 
FROM reviews 
WHERE product_id IS NULL;
```
