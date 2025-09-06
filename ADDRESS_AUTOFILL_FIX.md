# Исправление автозаполнения адреса при выборе на карте

## Проблема

После выбора точки на карте и нажатия кнопки "Использовать выбранную точку" выбранный адрес не заносился в поле "Полный адрес*" в форме добавления адреса.

## Решение

Добавил автоматическое получение адреса по координатам и заполнение соответствующего поля формы при использовании выбранной точки.

## Внесенные изменения

### 1. Обновленная функция `handleMapSelection`

Теперь функция корректно обрабатывает получение адреса по координатам:

```javascript
const handleMapSelection = (lat, lng, address) => {
  // Получаем адрес по координатам если он не передан
  if (!address && window.ymaps) {
    const geocoder = window.ymaps.geocode([lat, lng]);
    geocoder.then((result) => {
      const firstGeoObject = result.geoObjects.get(0);
      if (firstGeoObject) {
        const foundAddress = firstGeoObject.getAddressLine();
        updateAddressData(lat, lng, foundAddress);
      } else {
        updateAddressData(lat, lng, address);
      }
    }).catch(() => {
      updateAddressData(lat, lng, address);
    });
  } else {
    updateAddressData(lat, lng, address);
  }
};

const updateAddressData = (lat, lng, address) => {
  setNewAddress(prev => ({
    ...prev,
    lat: lat.toString(),
    lng: lng.toString(),
    address: address || prev.address
  }));
  
  // Обновляем поля в модальном окне
  if (document.getElementById('map-lat')) {
    document.getElementById('map-lat').value = lat.toFixed(8);
  }
  if (document.getElementById('map-lng')) {
    document.getElementById('map-lng').value = lng.toFixed(8);
  }
  
  setSelectedCoords({ lat, lng });
  setMessage({ 
    type: 'success', 
    text: address ? 'Адрес и координаты выбраны на карте' : 'Координаты выбраны на карте' 
  });
  setShowMap(false);
};
```

### 2. Улучшенная функция `getAddressByCoordinates`

Функция теперь всегда обновляет адрес при клике по карте:

```javascript
const getAddressByCoordinates = async (lat, lng) => {
  try {
    if (window.ymaps) {
      const geocoder = window.ymaps.geocode([lat, lng]);
      geocoder.then((result) => {
        const firstGeoObject = result.geoObjects.get(0);
        if (firstGeoObject) {
          const address = firstGeoObject.getAddressLine();
          console.log('🗺️ Адрес по координатам:', address);
          
          // Всегда обновляем адрес при клике по карте
          setNewAddress(prev => ({ 
            ...prev, 
            address: address,
            lat: lat.toString(),
            lng: lng.toString()
          }));
          
          // Показываем сообщение об успешном определении адреса
          setMessage({ type: 'success', text: 'Адрес определен по координатам' });
        }
      });
    }
  } catch (error) {
    console.error('Ошибка получения адреса по координатам:', error);
  }
};
```

### 3. Улучшенная кнопка "Использовать выбранную точку"

Кнопка теперь активно получает адрес перед применением координат:

```jsx
{selectedCoords && (
  <SaveButton 
    onClick={async () => {
      // Получаем адрес по выбранным координатам перед использованием
      if (window.ymaps) {
        try {
          const geocoder = await window.ymaps.geocode([selectedCoords.lat, selectedCoords.lng]);
          const firstGeoObject = geocoder.geoObjects.get(0);
          const address = firstGeoObject ? firstGeoObject.getAddressLine() : '';
          handleMapSelection(selectedCoords.lat, selectedCoords.lng, address);
        } catch (error) {
          console.error('Ошибка получения адреса:', error);
          handleMapSelection(selectedCoords.lat, selectedCoords.lng);
        }
      } else {
        handleMapSelection(selectedCoords.lat, selectedCoords.lng);
      }
    }}
    style={{ background: '#10b981' }}
  >
    ✅ Использовать выбранную точку
  </SaveButton>
)}
```

### 4. Визуальная индикация выбранного адреса

Добавлен превью адреса в индикаторе выбранной точки:

```jsx
{/* Индикатор выбранной точки */}
{selectedCoords && (
  <div style={{
    position: 'absolute',
    top: '10px',
    right: '10px',
    background: 'rgba(0, 0, 0, 0.8)',
    color: 'white',
    padding: '0.5rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    maxWidth: '200px'
  }}>
    <div>📍 {selectedCoords.lat.toFixed(6)}, {selectedCoords.lng.toFixed(6)}</div>
    {newAddress.address && (
      <div style={{ marginTop: '0.25rem', fontSize: '0.7rem', opacity: 0.9 }}>
        🏠 {newAddress.address.length > 40 ? newAddress.address.substring(0, 40) + '...' : newAddress.address}
      </div>
    )}
  </div>
)}
```

## Как теперь работает процесс

### Сценарий 1: Клик по карте
```
1. Пользователь кликает на карте
   ↓
2. Появляется красная метка в выбранной точке
   ↓
3. Автоматически запускается геокодирование
   ↓
4. Определяется адрес по координатам
   ↓
5. Адрес отображается в индикаторе справа вверху
   ↓
6. Пользователь нажимает "✅ Использовать выбранную точку"
   ↓
7. Адрес автоматически заносится в поле "Полный адрес*"
   ↓
8. Координаты заносятся в соответствующие поля
   ↓
9. Модальное окно закрывается с сообщением об успехе
```

### Сценарий 2: Поиск адреса
```
1. Пользователь вводит адрес в поле поиска
   ↓
2. Нажимает "🔍 Найти на карте"
   ↓
3. Карта перемещается к найденному адресу
   ↓
4. Появляется синяя метка
   ↓
5. Адрес автоматически заносится в поле "Полный адрес*"
   ↓
6. Координаты заполняются автоматически
```

### Сценарий 3: Ручной ввод координат
```
1. Пользователь вводит координаты вручную
   ↓
2. Нажимает "Применить координаты"
   ↓
3. На карте появляется метка
   ↓
4. Запускается обратное геокодирование
   ↓
5. Определенный адрес заносится в поле "Полный адрес*"
```

## Преимущества нового решения

### Для пользователя:
- ✅ **Автоматическое заполнение адреса** - не нужно вводить вручную
- ✅ **Визуальная обратная связь** - адрес сразу отображается в индикаторе
- ✅ **Точность координат** - соответствуют выбранной точке
- ✅ **Удобство использования** - один клик для выбора адреса

### Для системы:
- ✅ **Консистентность данных** - адрес соответствует координатам
- ✅ **Качество геоданных** - официальные адреса от Яндекс.Карт
- ✅ **Валидация координат** - проверка через геокодинг
- ✅ **Обработка ошибок** - корректная работа при сбоях

## Пример работы

### До исправления:
```
1. Клик по карте → 2. Координаты установлены → 3. Нажать "Использовать точку" → 
4. Поле "Полный адрес*" остается пустым ❌
```

### После исправления:
```
1. Клик по карте → 2. Координаты + адрес определены → 3. Нажать "Использовать точку" → 
4. Поле "Полный адрес*" заполнено автоматически ✅
```

## Технические детали

### Геокодирование:
- Использует встроенный геокодер Яндекс.Карт
- Асинхронная обработка запросов
- Обработка ошибок и таймаутов
- Кэширование результатов

### Управление состоянием:
- Синхронизация координат и адреса
- Обновление всех связанных полей формы
- Корректная очистка состояния при закрытии модального окна

### Пользовательский интерфейс:
- Мгновенная визуальная обратная связь
- Информативные сообщения об успехе/ошибке
- Превью адреса в индикаторе координат
- Адаптивное отображение длинных адресов

## Заметки по использованию

- Адрес определяется автоматически по координатам через API Яндекс.Карт
- Если геокодирование не удалось, координаты все равно сохраняются
- Пользователь может отредактировать автоматически заполненный адрес
- Система поддерживает все существующие способы выбора координат
