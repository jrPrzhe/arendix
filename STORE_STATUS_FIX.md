# 🔧 Исправление статуса магазина

## 🚨 Проблема
Статус работы магазина отображается некорректно:
- **Внутри магазина**: "Открыто до XX:XX" (зеленый) ✅
- **На главной странице**: "ЗАКРЫТО" (красный) ❌

## 🔍 Диагностика

### Причина проблемы
Разная логика определения статуса в разных компонентах:

#### **Внутри магазина** (`SellerStorePage.js`):
```javascript
const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
return currentTime >= todaySchedule.open_time && currentTime <= todaySchedule.close_time;
```

#### **На главной странице** (`HomePage.js`) - было:
```javascript
const currentTime = now.getHours() * 60 + now.getMinutes(); // время в минутах
const openingMinutes = openHours * 60 + openMinutes;
const closingMinutes = closeHours * 60 + closeMinutes;
return currentTime >= openingMinutes && currentTime < closingMinutes;
```

### Ключевые различия:
1. **Формат времени**: строки vs минуты
2. **Сравнение**: `<=` vs `<` для времени закрытия
3. **Логика**: разная обработка граничных случаев

## ✅ Исправление

### Обновленная функция `isStoreOpen` в `HomePage.js`:

```javascript
const isStoreOpen = (seller) => {
  if (!seller.schedule) return false;
  
  try {
    const now = new Date();
    const currentDay = now.getDay(); // 0 = воскресенье, 1 = понедельник
    const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
    
    const schedule = JSON.parse(seller.schedule);
    const todaySchedule = schedule[currentDay];
    
    if (!todaySchedule || !todaySchedule.is_open) return false;
    
    const openingTime = todaySchedule.open_time;
    const closingTime = todaySchedule.close_time;
    
    // Сравниваем время как строки (как в SellerStorePage)
    return currentTime >= openingTime && currentTime <= closingTime;
  } catch (error) {
    console.error('Ошибка при проверке статуса магазина:', error);
    return false;
  }
};
```

### Ключевые изменения:

1. **Формат времени**: `currentTime` теперь строка в формате "HH:MM"
2. **Сравнение**: используется `<=` для времени закрытия (включительно)
3. **Убрано преобразование в минуты**: прямое сравнение строк времени

## 🧪 Тестирование

### Сценарии для проверки:

1. **Магазин открыт**:
   - Время: 14:30
   - Расписание: 09:00 - 18:00
   - Ожидаемый результат: ✅ "ОТКРЫТО" (зеленый)

2. **Магазин закрыт**:
   - Время: 20:00
   - Расписание: 09:00 - 18:00
   - Ожидаемый результат: ❌ "ЗАКРЫТО" (красный)

3. **Граничные случаи**:
   - Время открытия: 09:00 → должно быть "ОТКРЫТО"
   - Время закрытия: 18:00 → должно быть "ОТКРЫТО"
   - Время после закрытия: 18:01 → должно быть "ЗАКРЫТО"

## 🌐 Результат

После исправления:
- ✅ Статус на главной странице соответствует статусу внутри магазина
- ✅ Единообразная логика определения времени работы
- ✅ Корректное отображение плашек "ОТКРЫТО"/"ЗАКРЫТО"

## 🔗 Ссылки для проверки:
- Главная страница: `http://localhost:3000/`
- Магазин продавца: `http://localhost:3000/seller/{id}`

---

**🎉 Результат**: Статус магазина теперь отображается корректно и единообразно на всех страницах!













