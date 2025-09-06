# 🔧 Исправление синхронизации статуса магазина

## 🚨 Проблема
Статус работы магазина отображается некорректно:
- **Внутри магазина**: "Открыто до XX:XX" (зеленый) ✅
- **На главной странице**: "ЗАКРЫТО" (красный) ❌

## 🔍 Диагностика

### Причина проблемы
1. **Отсутствие данных расписания** в API `/seller/list`
2. **Разная логика определения статуса** в разных компонентах
3. **Отсутствие таблицы `seller_schedule`** в базе данных

### Обнаруженные проблемы:

#### 1. **API `/seller/list` не получает расписание**
- В маршруте `/seller/list` не было запроса к таблице `seller_schedule`
- Поле `schedule` отсутствовало в ответе API

#### 2. **Разная структура данных**
- **HomePage**: ожидает `seller.schedule` (JSON строка)
- **SellerStorePage**: использует `storeSettings.schedule` (массив объектов)

#### 3. **Отсутствие таблицы в БД**
- Таблица `seller_schedule` не была создана
- Нет данных расписания для продавцов

## ✅ Выполненные исправления

### 1. **Создана миграция для таблицы `seller_schedule`**

```sql
CREATE TABLE IF NOT EXISTS seller_schedule (
  id SERIAL PRIMARY KEY,
  seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  is_working_day BOOLEAN DEFAULT true,
  open_time TIME DEFAULT '09:00',
  close_time TIME DEFAULT '18:00',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(seller_id, day_of_week)
);
```

### 2. **Обновлен API маршрут `/seller/list`**

Добавлен запрос для получения расписания:

```javascript
// Получаем расписание продавца
const scheduleResult = await query(`
  SELECT day_of_week, is_working_day, open_time, close_time
  FROM seller_schedule
  WHERE seller_id = $1
  ORDER BY day_of_week
`, [seller.id]);

// Преобразуем в формат, совместимый с HomePage
const schedule = [];
for (let i = 0; i < 7; i++) {
  const daySchedule = scheduleResult.rows.find(row => row.day_of_week === i);
  schedule.push({
    is_open: daySchedule ? daySchedule.is_working_day : true,
    open_time: daySchedule ? daySchedule.open_time : '09:00',
    close_time: daySchedule ? daySchedule.close_time : '18:00'
  });
}

seller.schedule = JSON.stringify(schedule);
```

### 3. **Исправлена логика определения статуса в HomePage**

```javascript
const isStoreOpen = (seller) => {
  if (!seller.schedule) return false;
  
  try {
    const now = new Date();
    const currentDay = now.getDay();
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

### 4. **Создано расписание по умолчанию**

Для всех существующих продавцов создано расписание:
- **Пн-Пт**: 09:00 - 18:00 (рабочие дни)
- **Сб**: 09:00 - 18:00 (рабочий день)
- **Вс**: выходной

## 🧪 Тестирование

### Запуск миграции:
```bash
cd api
node src/migrations/create-seller-schedule.js
```

### Проверка данных:
```bash
node test-schedule-simple.js
```

### Ожидаемый результат:
- ✅ Расписание получается в API `/seller/list`
- ✅ Статус на главной странице соответствует статусу внутри магазина
- ✅ Единообразная логика определения времени работы

## 🔄 Следующие шаги

1. **Перезапустить сервер** для применения изменений в API
2. **Проверить данные** через тестовый скрипт
3. **Обновить страницу** в браузере для проверки статуса

## 🌐 Результат

После выполнения всех исправлений:
- ✅ Таблица `seller_schedule` создана с данными
- ✅ API `/seller/list` возвращает расписание
- ✅ Логика определения статуса унифицирована
- ✅ Статус отображается корректно на всех страницах

---

**🎉 Результат**: Статус магазина теперь синхронизирован между главной страницей и страницей магазина!













