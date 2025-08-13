# Система просмотров товаров и магазинов

## Обзор

Система просмотров предоставляет возможность отслеживать количество просмотров товаров и магазинов с защитой от накрутки. Система автоматически учитывает просмотры, предоставляет детальную статистику и предотвращает искусственное увеличение счетчиков.

## 🚀 Возможности

- **Автоматический подсчет просмотров** товаров и магазинов
- **Защита от накрутки** через IP, User-Agent и временные ограничения
- **Детальная статистика** по периодам (день, неделя, месяц)
- **Топ товаров и магазинов** по просмотрам
- **Аналитика подозрительной активности** для администраторов
- **Автоматическая блокировка** подозрительных IP адресов

## 🏗️ Архитектура

### База данных

#### Основные таблицы:
- `product_views` - просмотры товаров
- `seller_views` - просмотры магазинов  
- `view_analytics` - аналитика просмотров
- `blocked_ips` - заблокированные IP адреса

#### Ключевые функции:
- `add_product_view_safe()` - безопасное добавление просмотра товара
- `add_seller_view_safe()` - безопасное добавление просмотра магазина
- `get_product_views_stats()` - статистика просмотров товара
- `get_seller_views_stats()` - статистика просмотров магазина

### API Endpoints

#### Просмотры товаров:
```
POST /api/views/products/:id/view     # Добавить просмотр товара
GET  /api/views/products/:id/views/stats  # Статистика товара
```

#### Просмотры магазинов:
```
POST /api/views/sellers/:id/view      # Добавить просмотр магазина
GET  /api/views/sellers/:id/views/stats   # Статистика магазина
```

#### Топ по просмотрам:
```
GET /api/views/top/products?period=month&limit=10  # Топ товаров
GET /api/views/top/sellers?period=month&limit=10   # Топ магазинов
```

#### Административные функции:
```
GET  /api/views/admin/suspicious-activity  # Подозрительная активность
POST /api/views/admin/block-ip             # Блокировка IP
```

## 🔒 Защита от накрутки

### Лимиты просмотров:
- **Товары**: максимум 20 просмотров в час с одного IP
- **Магазины**: максимум 10 просмотров в час с одного IP
- **API запросы**: максимум 100 запросов в час с одного IP

### Механизмы защиты:
1. **IP ограничения** - подсчет просмотров по IP адресу
2. **Временные ограничения** - почасовые лимиты
3. **User-Agent анализ** - выявление ботов и скриптов
4. **Сессионные ограничения** - предотвращение дублирования
5. **Автоматическая блокировка** - блокировка подозрительных IP

### Redis кэширование:
- Быстрая проверка лимитов
- Кэширование заблокированных IP
- Автоматическая очистка устаревших записей

## 📊 Статистика просмотров

### Для товаров:
- Общее количество просмотров
- Количество уникальных посетителей
- Просмотры за сегодня, неделю, месяц
- Автоматическое обновление счетчика в таблице `products`

### Для магазинов:
- Общее количество просмотров
- Количество уникальных посетителей  
- Просмотры за сегодня, неделю, месяц
- Количество активных товаров

## 🛠️ Установка и настройка

### 1. Применение миграций

```bash
# Перейти в папку api
cd api

# Применить миграции
node apply-views-migrations.js
```

### 2. Установка зависимостей

```bash
# Установить Redis (если не установлен)
npm install ioredis express-rate-limit

# Или добавить в package.json:
{
  "dependencies": {
    "ioredis": "^5.3.2",
    "express-rate-limit": "^7.1.5"
  }
}
```

### 3. Настройка переменных окружения

```env
# Redis
REDIS_URL=redis://localhost:6379

# База данных
DB_HOST=localhost
DB_PORT=5432
DB_NAME=arenda_platform
DB_USER=postgres
DB_PASSWORD=password
```

## 💻 Использование

### Frontend компоненты

#### ViewsCounter - счетчик просмотров:

```jsx
import ViewsCounter from './components/ViewsCounter';

// Для товара
<ViewsCounter 
  type="product"
  id={productId}
  initialViews={product.views_count}
  size="medium"
  theme="light"
/>

// Для магазина
<ViewsCounter 
  type="seller"
  id={sellerId}
  initialViews={0}
  size="large"
  theme="dark"
/>
```

#### TopViewsSection - топ по просмотрам:

```jsx
import TopViewsSection from './components/TopViewsSection';

<TopViewsSection 
  theme="light"
  className="my-top-section"
/>
```

### API интеграция

#### Добавление просмотра товара:

```javascript
const addProductView = async (productId) => {
  try {
    const response = await fetch(`/api/views/products/${productId}/view`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include'
    });

    if (response.ok) {
      const data = await response.json();
      console.log('Просмотр добавлен:', data.stats);
    } else if (response.status === 429) {
      console.log('Лимит просмотров превышен');
    }
  } catch (error) {
    console.error('Ошибка добавления просмотра:', error);
  }
};
```

#### Получение статистики:

```javascript
const getProductStats = async (productId) => {
  try {
    const response = await fetch(`/api/views/products/${productId}/views/stats`);
    if (response.ok) {
      const data = await response.json();
      return data.stats;
    }
  } catch (error) {
    console.error('Ошибка получения статистики:', error);
  }
};
```

## 📈 Административные функции

### Мониторинг подозрительной активности:

```javascript
// Получение подозрительной активности (только для админов)
const getSuspiciousActivity = async () => {
  const response = await fetch('/api/views/admin/suspicious-activity', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  if (response.ok) {
    const data = await response.json();
    return data.suspicious_activity;
  }
};
```

### Блокировка IP:

```javascript
// Блокировка подозрительного IP (только для админов)
const blockIP = async (ipAddress, reason) => {
  const response = await fetch('/api/views/admin/block-ip', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ ipAddress, reason })
  });
  
  if (response.ok) {
    console.log('IP заблокирован успешно');
  }
};
```

## 🔍 Мониторинг и аналитика

### Redis метрики:
- Количество заблокированных IP
- Часовые лимиты просмотров
- Подозрительная активность

### База данных:
- Детальная статистика просмотров
- История блокировок
- Аналитика по периодам

### Логирование:
- Подозрительная активность
- Превышение лимитов
- Ошибки системы

## 🚨 Обработка ошибок

### HTTP статусы:
- `200` - успешное выполнение
- `400` - некорректные параметры
- `404` - товар/магазин не найден
- `429` - превышен лимит просмотров
- `500` - внутренняя ошибка сервера

### Типичные ошибки:
```json
{
  "error": "View limit exceeded for this product",
  "retryAfter": 3600
}
```

## 🧪 Тестирование

### Тестовые endpoints (только в development):

```bash
# Проверка системы защиты
GET /api/views/test/protection

# Симуляция просмотра
POST /api/views/test/simulate-view
{
  "type": "product",
  "id": "uuid",
  "ip": "127.0.0.1"
}
```

### Автоматические тесты:
```bash
# Запуск тестов миграций
node apply-views-migrations.js
```

## 📝 Примеры использования

### Интеграция в страницу товара:

```jsx
import React, { useState, useEffect } from 'react';
import ViewsCounter from '../components/ViewsCounter';

const ProductPage = ({ productId }) => {
  const [product, setProduct] = useState(null);

  useEffect(() => {
    // Загрузка данных товара
    fetchProduct(productId);
  }, [productId]);

  return (
    <div className="product-page">
      <h1>{product?.title}</h1>
      
      {/* Счетчик просмотров */}
      <ViewsCounter 
        type="product"
        id={productId}
        initialViews={product?.views_count || 0}
        size="large"
        theme="light"
      />
      
      {/* Остальной контент */}
    </div>
  );
};
```

### Интеграция в страницу магазина:

```jsx
import React from 'react';
import ViewsCounter from '../components/ViewsCounter';

const SellerStorePage = ({ sellerId }) => {
  return (
    <div className="seller-store">
      <div className="store-header">
        <h1>Магазин продавца</h1>
        
        {/* Счетчик просмотров магазина */}
        <ViewsCounter 
          type="seller"
          id={sellerId}
          size="medium"
          theme="light"
        />
      </div>
      
      {/* Остальной контент */}
    </div>
  );
};
```

## 🔧 Настройка и кастомизация

### Изменение лимитов:

```sql
-- В функции add_product_view_safe изменить:
IF v_views_in_hour < 20 THEN  -- Изменить на нужное значение
```

### Настройка периодов блокировки:

```sql
-- В функции auto_block_suspicious_ip изменить:
p_duration_hours INTEGER DEFAULT 24  -- Изменить на нужное значение
```

### Кастомизация компонентов:

```jsx
// Создание кастомного счетчика просмотров
const CustomViewsCounter = ({ type, id, theme }) => {
  return (
    <ViewsCounter 
      type={type}
      id={id}
      size="custom"
      theme={theme}
      showTooltip={false}
      className="custom-views-counter"
    />
  );
};
```

## 📚 Дополнительные ресурсы

- [Документация PostgreSQL](https://www.postgresql.org/docs/)
- [Redis документация](https://redis.io/documentation)
- [Express Rate Limit](https://github.com/nfriedly/express-rate-limit)
- [IoRedis](https://github.com/luin/ioredis)

## 🤝 Поддержка

При возникновении проблем или вопросов:

1. Проверьте логи сервера
2. Убедитесь в корректности миграций
3. Проверьте подключение к Redis
4. Обратитесь к администратору системы

---

**Система просмотров готова к использованию!** 🎉
