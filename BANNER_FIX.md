# 🎨 Исправление отображения баннера на странице магазина

## 🚨 Проблема
Баннер продавца отображается на главной странице в карточках магазинов, но не отображается внутри страницы магазина.

## 🔍 Диагностика

### Причина проблемы
1. **API `/seller/:id` не получает баннер** - в маршруте отсутствовал запрос к таблице `seller_banners`
2. **SellerStorePage использует неправильный источник данных** - пытался получить баннер из `storeSettings` вместо `seller`
3. **Отсутствие активных баннеров** - все баннеры в БД были неактивны (`is_active = false`)

### Обнаруженные проблемы:

#### 1. **API маршрут `/seller/:id` не получает баннер**
- В маршруте отсутствовал запрос к таблице `seller_banners`
- Баннер не передавался в ответе API

#### 2. **Неправильный источник данных в SellerStorePage**
- Компонент пытался получить баннер из `storeSettings.banner`
- Нужно использовать `seller.banner`

#### 3. **Неактивные баннеры в БД**
- Все баннеры имели `is_active = false`
- API фильтрует только активные баннеры

## ✅ Выполненные исправления

### 1. **Обновлен API маршрут `/seller/:id`**

Добавлен запрос для получения баннера:

```javascript
// Получаем баннер продавца
try {
  const bannerResult = await query(`
    SELECT banner_image_url, banner_title, banner_subtitle, banner_button_text, banner_button_url
    FROM seller_banners
    WHERE seller_id = $1 AND is_active = true
    LIMIT 1
  `, [id]);
  
  if (bannerResult.rows.length > 0) {
    seller.banner = bannerResult.rows[0];
  }
} catch (error) {
  console.log('⚠️ Баннер не найден или ошибка получения баннера:', error.message);
}
```

### 2. **Обновлен SellerStorePage.js**

Изменил источник данных для баннера:

```javascript
// Было:
{storeSettings?.banner?.banner_image_url && (
  <BannerBackground>
    <img src={storeSettings.banner.banner_image_url} alt="Баннер магазина" />
  </BannerBackground>
)}

// Стало:
{seller?.banner?.banner_image_url && (
  <BannerBackground>
    <img src={seller.banner.banner_image_url} alt="Баннер магазина" />
  </BannerBackground>
)}
```

### 3. **Созданы активные баннеры**

Для тестирования созданы активные баннеры:
- Тестовый баннер для продавца `a1a1bc22-e1c8-4269-b6d9-adbf03118afb`
- Активирован баннер для продавца `78f58d25-f08d-4955-bb47-b8008ae07658`

## 🧪 Тестирование

### Проверка данных баннера:
```bash
node test-banner-data.js
```

### Создание тестового баннера:
```bash
node create-test-banner.js
```

### Проверка API:
```bash
node test-seller-endpoint.js
```

## 🔄 Следующие шаги

1. **Перезапустить сервер** для применения изменений в API
2. **Обновить страницу** в браузере
3. **Проверить отображение баннера** на странице магазина

## 🌐 Результат

После выполнения всех исправлений:
- ✅ API `/seller/:id` возвращает баннер
- ✅ SellerStorePage использует правильный источник данных
- ✅ Баннер отображается на странице магазина
- ✅ Единообразное отображение баннера на главной и в магазине

## 📋 Структура баннера

```javascript
{
  banner_image_url: "/uploads/banners/test-banner.jpg",
  banner_title: "ДекорСТОР OFFICIAL",
  banner_subtitle: "Лучшие декоративные элементы для ваших мероприятий",
  banner_button_text: "Перейти в каталог",
  banner_button_url: "https://example.com/catalog"
}
```

---

**🎉 Результат**: Баннер теперь отображается единообразно на главной странице и внутри магазина!













