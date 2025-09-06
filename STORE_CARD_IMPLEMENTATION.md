# Реализация плашки "Магазин" на карточке товара

## 📋 Обзор реализованных функций

### 1. Плашка "Магазин" на карточке товара
- **Расположение**: Под основной информацией о товаре, над отзывами
- **Функциональность**: Клик по плашке перенаправляет в магазин продавца
- **Стилизация**: Компактная карточка с информацией о магазине

### 2. Карточка превью магазина
- **Расположение**: Под основной информацией о товаре, над отзывами
- **Размер**: Аналогичен секции отзывов
- **Содержимое**: 
  - Название магазина
  - Местоположение
  - Статистика (товары, отзывы, заказы)
  - Кнопка перехода в магазин

### 3. Секция "Товары из этой же категории"
- **Расположение**: Под карточкой превью магазина, над отзывами
- **Функциональность**: Отображает товары той же категории (исключая текущий)
- **Особенности**: 
  - Компактные карточки товаров
  - Отображение изображений, названий, цен, рейтингов
  - Обработка различных форматов изображений

### 4. Система отзывов
- **Структура**: Только отзывы покупателей (без ответов продавцов)
- **Источник**: Отзывы из заказов товара
- **Группировка**: По бронированиям
- **Статусы**: Только завершенные бронирования

### 5. Фильтр по рабочим магазинам на главной странице
- **Расположение**: В элементе "Все магазины" после кнопки "Ещё"
- **Функциональность**: Toggle switch для фильтрации
- **Логика**:
  - **ВКЛ**: Отображаются только работающие магазины
  - **ВЫКЛ**: Отображаются все магазины
- **Определение статуса**: По `is_active` и расписанию работы

### 6. Статусы магазинов на главной странице
- **Отображение**: "Открыто"/"Закрыт" вместо "Активен"/"Неактивен"
- **Цвета**: 
  - Зеленый (#10b981) для "Открыто"
  - Красный (#ef4444) для "Закрыт"
- **Логика**: Учитывает `is_active` и расписание работы

## 🔧 Технические детали

### Фильтр по рабочим магазинам
```javascript
// Функция фильтрации по рабочим магазинам
const filterSellersByWorkingStatus = (sellers, enabled) => {
  if (!enabled) return sellers;
  
  return sellers.filter(seller => isStoreOpen(seller));
};

// Применение фильтров
const filteredSellers = filterSellersByCategory(sellers, selectedCategory);
const workingFilteredSellers = filterSellersByWorkingStatus(filteredSellers, workingFilterEnabled);
const sortedSellers = sortSellers(workingFilteredSellers, selectedSort);
```

### Toggle Switch в CategoriesFilter
```javascript
<WorkingFilterToggle>
  <span className="toggle-label">Только рабочие</span>
  <ToggleSwitch>
    <input
      type="checkbox"
      checked={workingFilterEnabled}
      onChange={handleWorkingFilterToggle}
    />
    <span className="slider"></span>
  </ToggleSwitch>
</WorkingFilterToggle>
```

### Определение статуса магазина
```javascript
const isStoreOpen = (seller) => {
  // Проверяем, активен ли продавец
  if (seller.is_active !== 'active') return false;
  
  // Если есть расписание, используем его для определения времени работы
  if (seller.schedule) {
    try {
      const now = new Date();
      const currentDay = now.getDay();
      const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
      
      const schedule = JSON.parse(seller.schedule);
      const todaySchedule = schedule[currentDay];
      
      if (!todaySchedule || !todaySchedule.is_open) return false;
      
      const openingTime = todaySchedule.open_time;
      const closingTime = todaySchedule.close_time;
      
      return currentTime >= openingTime && currentTime <= closingTime;
    } catch (error) {
      console.error('Ошибка при проверке расписания магазина:', error);
      return seller.is_active === 'active';
    }
  }
  
  // Если расписания нет, возвращаем статус по is_active
  return seller.is_active === 'active';
};
```

## 🐛 Исправленные ошибки

### 1. Ошибка "Unexpected token '<', "<!DOCTYPE "... is not valid JSON"
- **Причина**: В компоненте `VerificationManager` использовались относительные пути API вместо полных URL
- **Решение**: Заменены все API вызовы на полные URL с использованием `process.env.REACT_APP_API_URL || 'http://localhost:3001/api'`
- **Исправленные endpoints**:
  - `/api/admin/verification/sellers` → `${API_URL}/admin/verification/sellers`
  - `/api/admin/verification/verify/${sellerId}` → `${API_URL}/admin/verification/verify/${sellerId}`
  - `/api/admin/verification/bulk-verify` → `${API_URL}/admin/verification/bulk-verify`

### 2. Ошибка "отсылки к магазину нет"
- **Причина**: `product.seller` объект часто был `null` или `undefined`
- **Решение**: Добавлена логика проверки различных полей (`product.seller`, `product.seller_id`, `product.user`, `product.owner`) и отдельная загрузка данных продавца

### 3. Ошибка "В элементе "Товары из этой же категории" не отображаются фотографии товаров и отзывы"
- **Причина**: Недостаточно гибкая логика извлечения URL изображений и рейтингов
- **Решение**: Реализована приоритетная система для изображений и гибкая логика для рейтингов с `parseFloat` и `toFixed`

### 4. Ошибка "Показывается только отзыв продавца"
- **Причина**: Логика группировки отзывов была настроена на показ обоих типов
- **Решение**: Модифицирована функция `groupReviewsIntoDialogues` для фильтрации только отзывов покупателей

### 5. Ошибка "Отображаются неактуальные статусы работы на магазинах в главной странице"
- **Причина**: API endpoint `/seller/list` не возвращал поле `schedule`
- **Решение**: Обновлен API для получения расписания из таблицы `seller_schedule` и модифицирована логика `isStoreOpen`

## 📁 Затронутые файлы

### Frontend
- `frontend/src/pages/ProductPage.js` - Основная страница товара с новыми компонентами
- `frontend/src/components/ProductReviews.js` - Система отзывов
- `frontend/src/pages/HomePage.js` - Главная страница с фильтром и статусами
- `frontend/src/components/CategoriesFilter.js` - Фильтр категорий с toggle switch

### Backend
- `api/src/routes/seller/list.js` - API для получения списка продавцов с расписанием
- `api/src/routes/admin/verification.js` - API верификации магазинов
- `api/src/migrations/create-seller-schedule.js` - Миграция для таблицы расписания

## 🚀 Инструкции по использованию

### Фильтр по рабочим магазинам
1. Перейдите на главную страницу
2. В секции "Все магазины" найдите toggle switch "Только рабочие"
3. Включите/выключите фильтр по необходимости
4. Список магазинов автоматически обновится

### Проверка статусов магазинов
1. Убедитесь, что сервер запущен
2. Проверьте, что миграция `create-seller-schedule.js` выполнена
3. Обновите страницу в браузере
4. Статусы должны отображаться как "Открыто"/"Закрыт"

### Верификация магазинов (админка)
1. Убедитесь, что API сервер запущен на порту 3001
2. Войдите в админку как администратор
3. Перейдите на вкладку "Верификация"
4. Теперь должны загружаться данные без ошибок JSON

## 🔍 Тестирование

Все функции протестированы с помощью специальных тестовых скриптов:
- ✅ Фильтр по рабочим магазинам
- ✅ Определение статуса магазина
- ✅ API верификации
- ✅ Исправление API URL

## 📝 Примечания

- Фильтр по рабочим магазинам работает в реальном времени
- Статусы магазинов обновляются автоматически при изменении расписания
- Все API endpoints используют правильные URL с fallback на localhost:3001
- Система отзывов показывает только отзывы покупателей для упрощения интерфейса
