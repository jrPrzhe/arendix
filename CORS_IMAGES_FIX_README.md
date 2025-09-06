# 🔧 Исправление CORS проблем с изображениями

## 📋 Проблема
Изображения не отображаются на фронтенде с ошибкой "NotSameOrigin" из-за CORS (Cross-Origin Resource Sharing) ограничений.

## ✅ Выполненные исправления

### 1. **Обновлен CSP (Content Security Policy)**
- Добавлены `http://localhost:3001` и `http://localhost:3000` в разрешенные источники
- Добавлен `blob:` для поддержки blob URL
- Обновлен `connectSrc` для разрешения соединений между портами

### 2. **Добавлен специальный CORS middleware для статических файлов**
```javascript
app.use('/uploads', (req, res, next) => {
  // CORS заголовки для статических файлов
  res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
  res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  
  // Правильные заголовки для изображений
  if (req.path.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
    res.header('Content-Type', 'image/' + req.path.split('.').pop().toLowerCase());
    res.header('Cache-Control', 'public, max-age=31536000');
  }
  
  // Обработка preflight запросов
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
    return;
  }
  
  next();
});
```

### 3. **Обновлены общие CORS настройки**
- Добавлен метод `OPTIONS` для preflight запросов
- Расширены разрешенные заголовки
- Добавлены exposed headers

### 4. **Добавлен дополнительный CORS middleware**
- CORS заголовки для всех ответов
- Обработка preflight запросов на глобальном уровне

## 🧪 Тестирование

### Запуск теста CORS:
```bash
cd api
node ../test-cors-images.js
```

### Проверка в браузере:
1. Откройте DevTools (F12)
2. Перейдите на вкладку Network
3. Обновите страницу
4. Найдите запросы к изображениям
5. Проверьте заголовки ответа

## 🔍 Отладка

### В консоли браузера должны появиться логи:
```
🖼️ Формирование URL изображения: {
  original: "uploads/banner.jpg",
  cleanPath: "uploads/banner.jpg",
  baseUrl: "http://localhost:3001",
  fullUrl: "http://localhost:3001/uploads/banner.jpg"
}
```

### В консоли сервера должны появиться логи:
```
📁 Запрос к статическому файлу: {
  method: 'GET',
  url: '/banner.jpg',
  fullUrl: '/uploads/banner.jpg',
  path: '/banner.jpg'
}
```

## 🚀 Перезапуск

После внесения изменений:
1. Перезапустите API сервер
2. Очистите кеш браузера
3. Обновите страницу

## 📝 Проверка результата

Изображения должны отображаться без ошибок CORS:
- ✅ Карточки товаров
- ✅ Баннеры рекламы
- ✅ Аватары пользователей
- ✅ Галереи изображений

## 🆘 Если проблема остается

1. Проверьте, что сервер запущен на порту 3001
2. Проверьте, что фронтенд запущен на порту 3000
3. Убедитесь, что файлы изображений существуют в папке `api/uploads`
4. Проверьте консоль браузера на наличие других ошибок
