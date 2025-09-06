# 🏪 Переделка карточек магазинов

## 📋 Задача
Переделать карточки магазинов на главной странице:
1. Убрать рейтинг со звездочками с основного места
2. Добавить плашку статуса (открыто/закрыто) - синяя для открыто, красная для закрыто
3. Переместить рейтинг на строку рядом с "товаров" и "заказов"

## ✅ Выполненные изменения

### 🎯 Основные изменения в `frontend/src/pages/HomePage.js`:

#### 1. **Новый компонент StatusBadge**
```javascript
const StatusBadge = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0;
  font-size: 14px;
  font-weight: 600;
  justify-content: flex-end;
  width: 100%;
  
  .status-indicator {
    padding: 4px 12px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  
  .status-open {
    background: #10b981;
    color: white;
  }
  
  .status-closed {
    background: #ef4444;
    color: white;
  }
`;
```

#### 2. **Обновленный компонент Rating**
```javascript
const Rating = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #999999;
`;

const Stars = styled.div`
  color: #fbbf24;
  font-size: 12px;
`;
```

#### 3. **Новая функция isStoreOpen**
```javascript
const isStoreOpen = (seller) => {
  if (!seller.schedule) return false;
  
  try {
    const now = new Date();
    const currentDay = now.getDay();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const schedule = JSON.parse(seller.schedule);
    const todaySchedule = schedule[currentDay];
    
    if (!todaySchedule || !todaySchedule.is_open) return false;
    
    const openingTime = todaySchedule.open_time;
    const closingTime = todaySchedule.close_time;
    
    const [openHours, openMinutes] = openingTime.split(':').map(Number);
    const [closeHours, closeMinutes] = closingTime.split(':').map(Number);
    
    const openingMinutes = openHours * 60 + openMinutes;
    const closingMinutes = closeHours * 60 + closeMinutes;
    
    return currentTime >= openingMinutes && currentTime < closingMinutes;
  } catch (error) {
    console.error('Ошибка при проверке статуса магазина:', error);
    return false;
  }
};
```

### 🎨 Новый макет карточки магазина:

```
┌─────────────────────────────────┐
│  [Баннер магазина 300x150]      │
│  или градиент с инициалами      │
├─────────────────────────────────┤
│ Название магазина               │
│                    [ОТКРЫТО]    │
│ 📦 15 товаров  📋 25 заказов    │
│ ⭐ ★★★★★ 4.5                    │
│                                 │
│ [        + Перейти          ]   │
└─────────────────────────────────┘
```

### 🔄 Обновленная логика рендеринга:

#### **До изменений:**
- Рейтинг со звездочками на отдельной строке
- Статистика: только товары и заказы
- Нет индикатора статуса магазина

#### **После изменений:**
- Плашка статуса "ОТКРЫТО"/"ЗАКРЫТО" вместо рейтинга
- Статистика: товары, заказы + рейтинг
- Динамическое определение статуса по расписанию

### 🎯 Ключевые особенности:

1. **Статус магазина** - зеленая плашка "ОТКРЫТО" или красная "ЗАКРЫТО"
2. **Динамическое определение** - статус рассчитывается на основе текущего времени и расписания
3. **Рейтинг в статистике** - перемещен в строку с товарами и заказами
4. **Улучшенная читаемость** - четкая иерархия информации
5. **Визуальная привлекательность** - цветные индикаторы статуса

### 🔧 Технические детали:

#### **Логика определения статуса:**
- Проверяется расписание магазина
- Учитывается текущий день недели
- Сравнивается текущее время с временем открытия/закрытия
- Обработка ошибок при некорректных данных

#### **Стили плашки:**
- **Открыто**: `#10b981` (зеленый)
- **Закрыто**: `#ef4444` (красный)
- Uppercase текст с увеличенным межбуквенным интервалом
- Скругленные углы и отступы

### 📱 Адаптивность:
- Плашка статуса адаптируется под размер карточки
- Сохранена responsive сетка
- Корректное отображение на мобильных устройствах

## 🌐 Результат

Теперь карточки магазинов на главной странице имеют:
- ✅ Плашку статуса вместо рейтинга
- ✅ Рейтинг в строке статистики
- ✅ Динамическое определение открыто/закрыто
- ✅ Улучшенный пользовательский опыт
- ✅ Современный и информативный дизайн

## 🔗 Ссылки для проверки:
- Главная страница: `http://localhost:3000/`

---

**🎉 Результат**: Карточки магазинов теперь показывают актуальный статус и имеют более логичную структуру информации!













