# Исправления фронтенда для ошибки "toFixed is not a function"

## Проблема
При выборе категории (кроме "Все") возникала ошибка:
```
ERROR
(seller.category_rating || numericRating).toFixed is not a function
TypeError: (seller.category_rating || numericRating).toFixed is not a function
```

## Причина
Поля `category_rating`, `category_products`, `category_bookings`, `category_revenue` приходят с API как строки (`string`), а не как числа (`number`). Метод `.toFixed()` работает только с числами.

## Исправления

### 1. Отображение рейтинга
**Было:**
```javascript
{selectedCategory ? 
  (typeof seller.category_rating === 'number' ? seller.category_rating.toFixed(1) : numericRating.toFixed(1)) : 
  numericRating.toFixed(1)
}
```

**Стало:**
```javascript
{selectedCategory ? 
  (parseFloat(seller.category_rating) || numericRating).toFixed(1) : 
  numericRating.toFixed(1)
}
```

### 2. Отображение количества товаров
**Было:**
```javascript
{selectedCategory ? (seller.category_products || 0) : (seller.active_products || 0)}
```

**Стало:**
```javascript
{selectedCategory ? (parseFloat(seller.category_products) || 0) : (parseFloat(seller.active_products) || 0)}
```

### 3. Отображение количества заказов
**Было:**
```javascript
{selectedCategory ? (seller.category_bookings || 0) : (seller.completed_bookings || 0)}
```

**Стало:**
```javascript
{selectedCategory ? (parseFloat(seller.category_bookings) || 0) : (parseFloat(seller.completed_bookings) || 0)}
```

### 4. Отображение выручки
**Было:**
```javascript
{selectedCategory && seller.category_revenue > 0 && (
  {(seller.category_revenue || 0).toLocaleString()} ₽
)}
```

**Стало:**
```javascript
{selectedCategory && (parseFloat(seller.category_revenue) || 0) > 0 && (
  {(parseFloat(seller.category_revenue) || 0).toLocaleString()} ₽
)}
```

### 5. Отображение звезд рейтинга
**Было:**
```javascript
{renderStars(selectedCategory ? (seller.category_rating || seller.rating) : seller.rating)}
```

**Стало:**
```javascript
{renderStars(selectedCategory ? (parseFloat(seller.category_rating) || parseFloat(seller.rating) || 0) : (parseFloat(seller.rating) || 0))}
```

## Результат
- ✅ Ошибка "toFixed is not a function" исправлена
- ✅ Все числовые поля корректно отображаются
- ✅ Функция `parseFloat()` безопасно преобразует строки в числа
- ✅ Fallback на `|| 0` обеспечивает корректное отображение при отсутствии данных

## Тестирование
1. Запустите фронтенд: `npm start` в папке `frontend`
2. Откройте http://localhost:3000
3. Выберите любую категорию в фильтре
4. Убедитесь, что ошибка больше не появляется
5. Проверьте корректное отображение данных по категории
