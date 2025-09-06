# Исправление интерактивности карты - Реализация кликов и меток

## Проблема

При использовании iframe для Яндекс.Карт не работала функциональность клика по карте для выбора точки и размещения меток. Iframe не позволяет обрабатывать события клика из-за ограничений безопасности браузера.

## Решение

Заменил iframe на полноценную интеграцию с API Яндекс.Карт 2.1, что позволило:
- ✅ Обрабатывать клики по карте
- ✅ Размещать интерактивные метки
- ✅ Получать координаты и адреса
- ✅ Использовать все возможности API

## Внесенные изменения

### 1. Импорт useRef и состояния для карты

```javascript
// Добавлен useRef для работы с DOM элементами карты
import React, { useState, useEffect, useRef } from 'react';

// Новые состояния для работы с картой
const mapRef = useRef(null);
const yandexMapRef = useRef(null);
const [mapLoaded, setMapLoaded] = useState(false);
const [selectedCoords, setSelectedCoords] = useState(null);
```

### 2. Функции для работы с Яндекс.Картами

#### Загрузка API Яндекс.Карт:
```javascript
const loadYandexMapScript = () => {
  if (window.ymaps) {
    initYandexMap();
    return;
  }

  const script = document.createElement('script');
  script.src = 'https://api-maps.yandex.ru/2.1/?apikey=&lang=ru_RU';
  script.async = true;
  script.onload = () => initYandexMap();
  document.head.appendChild(script);
};
```

#### Инициализация карты:
```javascript
const initYandexMap = () => {
  if (window.ymaps && mapRef.current && !yandexMapRef.current) {
    window.ymaps.ready(() => {
      const map = new window.ymaps.Map(mapRef.current, {
        center: [55.7558, 37.6176], // Москва по умолчанию
        zoom: 10,
        controls: ['zoomControl', 'searchControl', 'typeSelector', 'fullscreenControl']
      });

      yandexMapRef.current = map;
      setMapLoaded(true);

      // Обработчик клика по карте
      map.events.add('click', (event) => {
        const coords = event.get('coords');
        const lat = coords[0];
        const lng = coords[1];
        
        // Удаляем предыдущую метку
        map.geoObjects.removeAll();
        
        // Добавляем новую метку
        const placemark = new window.ymaps.Placemark(coords, {
          balloonContent: 'Выбранная точка'
        }, {
          preset: 'islands#redDotIcon',
          draggable: true
        });
        
        map.geoObjects.add(placemark);
        
        // Обновляем координаты в форме
        document.getElementById('map-lat').value = lat.toFixed(8);
        document.getElementById('map-lng').value = lng.toFixed(8);
        
        setSelectedCoords({ lat, lng });
        
        // Получаем адрес по координатам
        getAddressByCoordinates(lat, lng);
      });
    });
  }
};
```

#### Обратное геокодирование:
```javascript
const getAddressByCoordinates = async (lat, lng) => {
  try {
    if (window.ymaps) {
      const geocoder = window.ymaps.geocode([lat, lng]);
      geocoder.then((result) => {
        const firstGeoObject = result.geoObjects.get(0);
        if (firstGeoObject) {
          const address = firstGeoObject.getAddressLine();
          // Автоматически заполняем адрес в форме
          if (!newAddress.address) {
            setNewAddress(prev => ({ 
              ...prev, 
              address: address,
              lat: lat.toString(),
              lng: lng.toString()
            }));
          }
        }
      });
    }
  } catch (error) {
    console.error('Ошибка получения адреса по координатам:', error);
  }
};
```

#### Перемещение карты к координатам:
```javascript
const moveMapToCoordinates = (lat, lng, address = '') => {
  if (yandexMapRef.current) {
    const coords = [lat, lng];
    
    // Перемещаем карту
    yandexMapRef.current.setCenter(coords, 15);
    
    // Удаляем предыдущие метки
    yandexMapRef.current.geoObjects.removeAll();
    
    // Добавляем метку
    const placemark = new window.ymaps.Placemark(coords, {
      balloonContent: address || 'Найденная точка'
    }, {
      preset: 'islands#blueDotIcon',
      draggable: true
    });
    
    yandexMapRef.current.geoObjects.add(placemark);
    setSelectedCoords({ lat, lng });
  }
};
```

### 3. useEffect для управления картой

```javascript
// Эффект для загрузки карты при открытии модального окна
useEffect(() => {
  if (showMap && !mapLoaded) {
    // Небольшая задержка для рендера DOM элемента
    setTimeout(() => {
      loadYandexMapScript();
    }, 100);
  }
}, [showMap]);

// Очистка карты при закрытии модального окна
useEffect(() => {
  if (!showMap && yandexMapRef.current) {
    yandexMapRef.current = null;
    setMapLoaded(false);
    setSelectedCoords(null);
  }
}, [showMap]);
```

### 4. Обновленный интерфейс карты

#### Замена iframe на div контейнер:
```jsx
{/* Яндекс.Карта */}
<div style={{ height: '450px', border: '1px solid #d1d5db', borderRadius: '6px', marginBottom: '1rem', position: 'relative' }}>
  <div 
    ref={mapRef}
    id="yandex-map" 
    style={{ 
      width: '100%', 
      height: '100%', 
      borderRadius: '6px',
      background: '#f5f5f5'
    }}
  >
    {!mapLoaded && (
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        textAlign: 'center',
        color: '#6b7280'
      }}>
        <div style={{ marginBottom: '0.5rem' }}>🗺️</div>
        <div>Загрузка карты...</div>
      </div>
    )}
  </div>
  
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
      fontSize: '0.75rem'
    }}>
      📍 {selectedCoords.lat.toFixed(6)}, {selectedCoords.lng.toFixed(6)}
    </div>
  )}
</div>
```

#### Кнопка для использования выбранных координат:
```jsx
<MapActions>
  <SaveButton onClick={() => setShowMap(false)}>
    Отмена
  </SaveButton>
  {selectedCoords && (
    <SaveButton 
      onClick={() => {
        handleMapSelection(selectedCoords.lat, selectedCoords.lng);
      }}
      style={{ background: '#10b981' }}
    >
      ✅ Использовать выбранную точку
    </SaveButton>
  )}
  <SaveButton onClick={() => {
    handleMapSelection(55.7558, 37.6176, 'Москва, центр');
  }}>
    Использовать пример (Москва)
  </SaveButton>
</MapActions>
```

### 5. Интеграция с поиском адресов

Обновлена функция `searchAddressOnMap` для синхронизации с картой:

```javascript
// Обновляем карту если она загружена
if (mapLoaded && yandexMapRef.current) {
  moveMapToCoordinates(lat, lng, address);
}
```

## Новая функциональность

### Интерактивность карты:
- ✅ **Клик по карте** - размещает красную метку и получает координаты
- ✅ **Перетаскивание меток** - метки можно перетаскивать для точной настройки
- ✅ **Автоматическое получение адреса** - по координатам автоматически определяется адрес
- ✅ **Индикатор координат** - в правом верхнем углу показываются выбранные координаты

### Элементы управления:
- ✅ **Масштабирование** - кнопки + и - для изменения масштаба
- ✅ **Поиск** - встроенный поиск Яндекс.Карт
- ✅ **Тип карты** - переключение между схемой, спутником и гибридным видом
- ✅ **Полноэкранный режим** - кнопка для развертывания карты

### Пользовательский интерфейс:
- ✅ **Индикатор загрузки** - показывает процесс загрузки карты
- ✅ **Индикатор выбранной точки** - координаты в углу карты
- ✅ **Кнопка подтверждения** - появляется только при выборе точки
- ✅ **Обновленные инструкции** - четкие указания для пользователя

## Как использовать новую карту

### Способ 1: Клик по карте
1. Откройте модальное окно с картой
2. Дождитесь загрузки карты
3. Кликните в любом месте карты
4. Появится красная метка
5. В правом углу отобразятся координаты
6. Нажмите "✅ Использовать выбранную точку"

### Способ 2: Поиск адреса
1. Введите адрес в поле поиска
2. Нажмите "🔍 Найти на карте"
3. Карта переместится к найденному адресу
4. Появится синяя метка
5. Координаты автоматически заполнятся

### Способ 3: Ручной ввод координат
1. Введите широту и долготу в соответствующие поля
2. Нажмите "Применить координаты"
3. На карте появится метка в указанной точке

## Технические особенности

### API Яндекс.Карт 2.1:
- Загружается динамически при первом открытии карты
- Поддерживает все современные браузеры
- Работает без API ключа (с ограничениями по запросам)
- Русская локализация

### Производительность:
- Карта загружается только при необходимости
- Очистка ресурсов при закрытии модального окна
- Кэширование экземпляра карты
- Минимальное потребление памяти

### Совместимость:
- ✅ Работает с существующим API адресов
- ✅ Совместима с геокодингом OpenStreetMap
- ✅ Сохраняет все существующие функции
- ✅ Обратная совместимость

## Преимущества нового решения

### Для пользователя:
- 🎯 **Точный выбор координат** - клик по карте
- 🗺️ **Полнофункциональная карта** - все возможности Яндекс.Карт
- 📍 **Визуальная обратная связь** - метки и индикаторы
- ⚡ **Быстрое взаимодействие** - мгновенный отклик на действия

### Для разработчика:
- 🔧 **Полный контроль** - все события карты доступны
- 🚀 **API возможности** - геокодинг, маршруты, слои
- 🛠️ **Расширяемость** - легко добавить новые функции
- 📝 **Простота отладки** - прямой доступ к объектам карты

## Известные ограничения

- Требует подключения к интернету для загрузки API
- При интенсивном использовании может потребоваться API ключ Яндекс.Карт
- Работает только в современных браузерах с поддержкой ES6

## Заметки по безопасности

- API загружается с официального домена Яндекс
- Не требует передачи чувствительных данных
- Координаты обрабатываются только на стороне клиента
- Поддерживает HTTPS соединения
