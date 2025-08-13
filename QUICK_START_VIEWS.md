# 🚀 Быстрый запуск системы просмотров

## 📋 Что нужно сделать

### 1. Установить зависимости
```bash
cd api
npm install ioredis
```

### 2. Применить миграции базы данных
```bash
cd api
node apply-views-migrations.js
```

### 3. Запустить Redis (если не запущен)
```bash
# Windows
redis-server

# Linux/Mac
sudo service redis start
# или
redis-server
```

### 4. Запустить API сервер
```bash
cd api
npm run dev
```

### 5. Протестировать систему
```bash
cd api
node test-views-system.js
```

## 🔧 Интеграция в существующие страницы

### Добавить счетчик просмотров в ProductPage.js:
```jsx
import ViewsCounter from '../components/ViewsCounter';

// В компоненте добавить:
<ViewsCounter 
  type="product"
  id={productId}
  initialViews={product?.views_count || 0}
  size="medium"
  theme="light"
/>
```

### Добавить счетчик просмотров в SellerStorePage.js:
```jsx
import ViewsCounter from '../components/ViewsCounter';

// В компоненте добавить:
<ViewsCounter 
  type="seller"
  id={sellerId}
  size="medium"
  theme="light"
/>
```

### Добавить топ по просмотрам на главную страницу:
```jsx
import TopViewsSection from '../components/TopViewsSection';

// В компоненте добавить:
<TopViewsSection theme="light" />
```

## ✅ Готово!

Система просмотров автоматически:
- Считает просмотры товаров и магазинов
- Защищает от накрутки
- Предоставляет статистику
- Обновляет счетчики в реальном времени

## 🆘 Если что-то не работает

1. Проверьте, что Redis запущен
2. Убедитесь, что миграции применены
3. Проверьте логи сервера
4. Запустите тесты: `node test-views-system.js`

---

**Система просмотров готова к использованию!** 🎉
