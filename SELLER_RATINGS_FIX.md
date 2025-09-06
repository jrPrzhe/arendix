# Исправление рейтингов продавцов в разных категориях

## Проблема

Магазин отображался с разными данными в разных категориях:
- **В категории "Все"**: рейтинг 0, 1 заказ
- **В категории "Свадебный декор"**: рейтинг 3, 0 отзывов в категории

При этом у магазина есть 1 отзыв, который должен учитываться в категории "Все".

## Причина

Проблема была в логике API для получения списка продавцов:

1. **В категории "Все"** (когда `category_id = null`) использовались данные из `cat_stats`, которые рассчитывались только по товарам конкретной категории
2. **В конкретной категории** также использовались данные из `cat_stats`, но уже с фильтром по категории

Это приводило к тому, что в категории "Все" показывались некорректные данные.

## Решение

Исправлена логика в файле `api/src/routes/seller.js`:

### До исправления:
```sql
COALESCE(cat_stats.category_products, 0) as category_products,
COALESCE(cat_stats.category_bookings, 0) as category_bookings,
COALESCE(cat_stats.category_revenue, 0) as category_revenue,
COALESCE(cat_stats.category_rating, 0) as category_rating
```

### После исправления:
```sql
CASE 
  WHEN $${catStatsParamIndex} IS NULL THEN COALESCE(p_stats.total_products, 0)
  ELSE COALESCE(cat_stats.category_products, 0)
END as category_products,
CASE 
  WHEN $${catStatsParamIndex} IS NULL THEN COALESCE(b_stats.total_bookings, 0)
  ELSE COALESCE(cat_stats.category_bookings, 0)
END as category_bookings,
CASE 
  WHEN $${catStatsParamIndex} IS NULL THEN COALESCE(b_stats.total_revenue, 0)
  ELSE COALESCE(cat_stats.category_revenue, 0)
END as category_revenue,
CASE 
  WHEN $${catStatsParamIndex} IS NULL THEN u.rating
  ELSE COALESCE(cat_stats.category_rating, 0)
END as category_rating
```

## Логика работы после исправления

### Категория "Все" (`category_id = null`):
- **Товары**: `p_stats.total_products` (общее количество товаров продавца)
- **Заказы**: `b_stats.total_bookings` (общее количество заказов продавца)
- **Выручка**: `b_stats.total_revenue` (общая выручка продавца)
- **Рейтинг**: `u.rating` (общий рейтинг продавца по всем отзывам)

### Конкретная категория (`category_id = конкретное_значение`):
- **Товары**: `cat_stats.category_products` (количество товаров в этой категории)
- **Заказы**: `cat_stats.category_bookings` (количество заказов в этой категории)
- **Выручка**: `cat_stats.category_revenue` (выручка по этой категории)
- **Рейтинг**: `cat_stats.category_rating` (рейтинг только по товарам этой категории)

## Файлы изменений

1. **`api/src/routes/seller.js`** - основное исправление логики
2. **`api/test-seller-ratings-fix.js`** - тестовый скрипт для проверки
3. **`api/fix-seller-ratings.js`** - скрипт для исправления рейтингов в БД

## Тестирование

Для проверки исправления запустите:

```bash
# Тест API
node api/test-seller-ratings-fix.js

# Исправление рейтингов в БД
node api/fix-seller-ratings.js
```

## Результат

После исправления:
- В категории "Все" будут отображаться агрегированные данные со всех категорий
- В конкретной категории будут отображаться данные только по этой категории
- Рейтинги и количество заказов будут корректными в обеих категориях







