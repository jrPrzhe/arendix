# 🔧 Исправление ошибки загрузки настроек

## 🚨 Проблема
При открытии страницы настроек магазина (`http://localhost:3000/seller/settings`) возникает ошибка "Ошибка загрузки настроек".

## 🔍 Диагностика

### 1. Проверка бэкенда
✅ Бэкенд работает на порту 3001
✅ Health check доступен: `http://localhost:3001/health`

### 2. Проверка API маршрутов
✅ Все необходимые маршруты существуют:
- `/api/seller/stats` - статистика продавца
- `/api/seller-settings/categories` - настройки категорий
- `/api/seller-settings/schedule` - расписание работы
- `/api/seller-settings/banner` - баннер магазина
- `/api/seller-settings/location` - геолокация
- `/api/seller-settings/addresses` - адреса магазина

### 3. Исправления в коде

#### ✅ Исправлено в `frontend/src/utils/api.js`:
```javascript
// Добавлены недостающие методы
getStats: () => api.get('/seller/stats'),
getCategories: () => api.get('/seller-settings/categories'),
getSchedule: () => api.get('/seller-settings/schedule'),
getBanner: () => api.get('/seller-settings/banner'),
getLocation: () => api.get('/seller-settings/location'),
getAddresses: () => api.get('/seller-settings/addresses'),
```

#### ✅ Исправлено в `frontend/src/pages/SellerSettingsPage.js`:
```javascript
// Исправлен вызов API
const [categoriesRes, scheduleRes, bannerRes, locationRes, addressesRes, statsRes] = await Promise.all([
  sellersAPI.getCategorySettings(), // было getCategories()
  sellersAPI.getSchedule(),
  sellersAPI.getBanner(),
  sellersAPI.getLocation(),
  sellersAPI.getAddresses(),
  sellersAPI.getStats()
]);

// Исправлена обработка ответов
setCategories(categoriesRes.data?.categories || []);
setSchedule(scheduleRes.data?.schedule || []);
setBanner(bannerRes.data?.banner || {});
setLocation(locationRes.data?.location || null);
setAddresses(addressesRes.data?.addresses || []);
setStats(statsRes.data?.stats || {});
```

## 🧪 Тестирование

### 1. Проверка аутентификации
Убедитесь, что вы вошли в систему как продавец:
- Email: `seller@test.com`
- Password: `password123`

### 2. Проверка токена
В консоли браузера проверьте наличие токена:
```javascript
localStorage.getItem('token')
```

### 3. Проверка API запросов
В Network вкладке браузера проверьте:
- Статус запросов (должен быть 200)
- Заголовки Authorization
- Ответы от сервера

## 🚀 Решение

### Шаг 1: Перезапустите фронтенд
```bash
cd frontend
npm start
```

### Шаг 2: Очистите кэш браузера
- Нажмите Ctrl+Shift+R для жесткой перезагрузки
- Или очистите кэш в настройках браузера

### Шаг 3: Проверьте аутентификацию
- Выйдите из системы
- Войдите заново как продавец
- Перейдите на страницу настроек

### Шаг 4: Проверьте консоль браузера
Откройте Developer Tools (F12) и проверьте:
- Ошибки в Console
- Запросы в Network
- Состояние в Application > Local Storage

## 📋 Возможные причины ошибки

1. **Неверный токен аутентификации**
   - Решение: Войдите заново в систему

2. **Неправильные API вызовы**
   - ✅ Исправлено в коде

3. **Проблемы с CORS**
   - ✅ Настроено в бэкенде

4. **Ошибки в базе данных**
   - Проверьте подключение к PostgreSQL

5. **Проблемы с правами доступа**
   - Убедитесь, что пользователь имеет роль 'seller'

## 🎯 Ожидаемый результат

После исправлений страница настроек должна:
- ✅ Загружаться без ошибок
- ✅ Отображать все вкладки
- ✅ Показывать статистику в вкладке "Общие"
- ✅ Загружать данные категорий, расписания, баннера и т.д.
- ✅ Позволять редактировать все настройки

## 📞 Если проблема остается

1. Проверьте логи бэкенда в консоли
2. Проверьте логи фронтенда в браузере
3. Убедитесь, что база данных содержит тестовые данные
4. Проверьте, что все миграции выполнены

---

**🌐 Ссылки для проверки:**
- Фронтенд: `http://localhost:3000/seller/settings`
- Бэкенд: `http://localhost:3001/health`
- API статистики: `http://localhost:3001/api/seller/stats`













