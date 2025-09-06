// Утилиты для работы с геокодированием адресов

// API ключи (в реальном проекте хранить в .env)
const DADATA_API_KEY = process.env.REACT_APP_DADATA_API_KEY;
const YANDEX_API_KEY = process.env.REACT_APP_YANDEX_GEOCODER_API_KEY;

/**
 * Поиск адресов через DaData API
 * @param {string} query - поисковый запрос
 * @param {number} count - количество результатов (по умолчанию 10)
 * @returns {Promise<Array>} массив найденных адресов
 */
export const searchAddressesDaData = async (query, count = 10) => {
  if (!DADATA_API_KEY) {
    console.warn('DaData API key not found, using mock data');
    return searchAddressesMock(query);
  }

  try {
    const response = await fetch('https://suggestions.dadata.ru/suggestions/api/4_1/rs/suggest/address', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Token ${DADATA_API_KEY}`
      },
      body: JSON.stringify({
        query: query,
        count: count,
        locations: [{
          country: "*",
          region: "*",
          city: "*"
        }]
      })
    });

    if (!response.ok) {
      throw new Error(`DaData API error: ${response.status}`);
    }

    const data = await response.json();
    
    return data.suggestions.map((suggestion) => ({
      id: suggestion.data.postal_code || suggestion.value,
      title: suggestion.value,
      subtitle: `${suggestion.data.city}, ${suggestion.data.region}`,
      lat: parseFloat(suggestion.data.geo_lat),
      lng: parseFloat(suggestion.data.geo_lon),
      fullData: suggestion.data,
      source: 'dadata'
    }));
  } catch (error) {
    console.error('Error fetching addresses from DaData:', error);
    // Fallback к мок-данным
    return searchAddressesMock(query);
  }
};

/**
 * Поиск адресов через Yandex Geocoder API
 * @param {string} query - поисковый запрос
 * @param {number} results - количество результатов (по умолчанию 10)
 * @returns {Promise<Array>} массив найденных адресов
 */
export const searchAddressesYandex = async (query, results = 10) => {
  if (!YANDEX_API_KEY) {
    console.warn('Yandex API key not found, using mock data');
    return searchAddressesMock(query);
  }

  try {
    const url = new URL('https://geocode-maps.yandex.ru/1.x/');
    url.searchParams.set('apikey', YANDEX_API_KEY);
    url.searchParams.set('geocode', query);
    url.searchParams.set('format', 'json');
    url.searchParams.set('results', results);
    url.searchParams.set('lang', 'ru_RU');
    
    // Ограничиваем поиск только территорией России
    url.searchParams.set('bbox', '19.638,41.151~169.649,81.857');
    url.searchParams.set('rspn', '1');
    
    // Приоритет адресам (дома и улицы)
    url.searchParams.set('kind', 'house,street,district,locality');

    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Yandex Geocoder API error: ${response.status}`);
    }

    const data = await response.json();
    const geoObjects = data.response?.GeoObjectCollection?.featureMember || [];
    
    const addresses = geoObjects.map((item, index) => {
      const geoObject = item.GeoObject;
      const coordinates = geoObject.Point.pos.split(' ');
      const metaData = geoObject.metaDataProperty?.GeocoderMetaData;
      
      // Извлекаем компоненты адреса
      const addressComponents = metaData?.Address?.Components || [];
      const country = addressComponents.find(c => c.kind === 'country')?.name;
      const locality = addressComponents.find(c => c.kind === 'locality')?.name;
      const area = addressComponents.find(c => c.kind === 'area')?.name;
      const street = addressComponents.find(c => c.kind === 'street')?.name;
      const house = addressComponents.find(c => c.kind === 'house')?.name;
      
      // Фильтруем только российские адреса
      if (country !== 'Россия') {
        return null;
      }
      
      // Формируем красивое отображение
      let title = metaData?.text || geoObject.name || '';
      let subtitle = '';
      
      // Создаем subtitle с городом/областью
      if (locality) {
        subtitle = locality;
        if (area && area !== locality) {
          subtitle += `, ${area}`;
        }
        subtitle += ', Россия';
      } else if (area) {
        subtitle = `${area}, Россия`;
      } else {
        subtitle = 'Россия';
      }
      
      // Определяем тип адреса для сортировки
      let addressType = 'other';
      if (house && street) {
        addressType = 'full_address'; // Полный адрес с домом
      } else if (street) {
        addressType = 'street'; // Улица без дома
      } else if (locality) {
        addressType = 'locality'; // Населенный пункт
      }
      
      return {
        id: `yandex_${index}`,
        title: title,
        subtitle: subtitle,
        lat: parseFloat(coordinates[1]),
        lng: parseFloat(coordinates[0]),
        fullData: geoObject,
        source: 'yandex',
        addressType: addressType,
        components: {
          country,
          locality,
          area,
          street,
          house
        }
      };
    }).filter(Boolean); // Убираем null результаты
    
    // Сортируем результаты по типу и релевантности
    const sorted = addresses.sort((a, b) => {
      // Приоритет по типу адреса
      const typeOrder = { 'full_address': 3, 'street': 2, 'locality': 1, 'other': 0 };
      const aScore = typeOrder[a.addressType] || 0;
      const bScore = typeOrder[b.addressType] || 0;
      
      if (aScore !== bScore) {
        return bScore - aScore;
      }
      
      // При равном типе сортируем по релевантности к запросу
      const queryLower = query.toLowerCase();
      const aTitle = a.title.toLowerCase();
      const bTitle = b.title.toLowerCase();
      
      // Приоритет для совпадения в начале
      if (aTitle.startsWith(queryLower) && !bTitle.startsWith(queryLower)) return -1;
      if (!aTitle.startsWith(queryLower) && bTitle.startsWith(queryLower)) return 1;
      
      return 0;
    });
    
    return sorted.slice(0, results);
  } catch (error) {
    console.error('Error fetching addresses from Yandex:', error);
    // Fallback к мок-данным
    return searchAddressesMock(query);
  }
};

/**
 * Мок-данные для разработки и тестирования
 * @param {string} query - поисковый запрос
 * @returns {Promise<Array>} массив мок-адресов
 */
export const searchAddressesMock = async (query) => {
  const mockData = [
    // Москва
    {
      id: 'mock_1',
      title: 'г. Москва, Бульвар Чернышева, 1',
      subtitle: 'Москва, Россия',
      lat: 55.7558,
      lng: 37.6176,
      source: 'mock'
    },
    {
      id: 'mock_2',
      title: 'г. Москва, ул. Чернышева, 1',
      subtitle: 'Москва, Россия',
      lat: 55.7558,
      lng: 37.6176,
      source: 'mock'
    },
    {
      id: 'mock_3',
      title: 'г. Москва, Красная площадь, 1',
      subtitle: 'Москва, Россия',
      lat: 55.7539,
      lng: 37.6208,
      source: 'mock'
    },
    {
      id: 'mock_4',
      title: 'г. Москва, ул. Тверская, 1',
      subtitle: 'Москва, Россия',
      lat: 55.7558,
      lng: 37.6176,
      source: 'mock'
    },
    {
      id: 'mock_5',
      title: 'г. Москва, ул. Арбат, 1',
      subtitle: 'Москва, Россия',
      lat: 55.7522,
      lng: 37.5969,
      source: 'mock'
    },
    {
      id: 'mock_6',
      title: 'г. Москва, ул. Ленина, 10',
      subtitle: 'Москва, Россия',
      lat: 55.7558,
      lng: 37.6176,
      source: 'mock'
    },
    
    // Санкт-Петербург
    {
      id: 'mock_7',
      title: 'г. Санкт-Петербург, Чернышева переулок, 1',
      subtitle: 'Санкт-Петербург, Россия',
      lat: 59.9311,
      lng: 30.3609,
      source: 'mock'
    },
    {
      id: 'mock_8',
      title: 'г. Санкт-Петербург, Невский проспект, 1',
      subtitle: 'Санкт-Петербург, Россия',
      lat: 59.9311,
      lng: 30.3609,
      source: 'mock'
    },
    {
      id: 'mock_9',
      title: 'г. Санкт-Петербург, ул. Ленина, 5',
      subtitle: 'Санкт-Петербург, Россия',
      lat: 59.9342,
      lng: 30.3351,
      source: 'mock'
    },
    {
      id: 'mock_10',
      title: 'г. Санкт-Петербург, Дворцовая площадь, 1',
      subtitle: 'Санкт-Петербург, Россия',
      lat: 59.9387,
      lng: 30.3162,
      source: 'mock'
    },
    
    // Новосибирск
    {
      id: 'mock_11',
      title: 'г. Новосибирск, ул. Ленина, 1',
      subtitle: 'Новосибирск, Россия',
      lat: 55.0084,
      lng: 82.9357,
      source: 'mock'
    },
    {
      id: 'mock_12',
      title: 'г. Новосибирск, ул. Чернышева, 15',
      subtitle: 'Новосибирск, Россия',
      lat: 55.0415,
      lng: 82.9346,
      source: 'mock'
    },
    {
      id: 'mock_13',
      title: 'г. Новосибирск, пр. Карла Маркса, 20',
      subtitle: 'Новосибирск, Россия',
      lat: 55.0296,
      lng: 82.9234,
      source: 'mock'
    },
    
    // Екатеринбург
    {
      id: 'mock_14',
      title: 'г. Екатеринбург, ул. Ленина, 8',
      subtitle: 'Екатеринбург, Россия',
      lat: 56.8431,
      lng: 60.6454,
      source: 'mock'
    },
    {
      id: 'mock_15',
      title: 'г. Екатеринбург, ул. Чернышева, 3',
      subtitle: 'Екатеринбург, Россия',
      lat: 56.8397,
      lng: 60.6366,
      source: 'mock'
    },
    {
      id: 'mock_16',
      title: 'г. Екатеринбург, ул. Малышева, 14',
      subtitle: 'Екатеринбург, Россия',
      lat: 56.8356,
      lng: 60.6128,
      source: 'mock'
    },
    
    // Казань
    {
      id: 'mock_17',
      title: 'г. Казань, ул. Ленина, 12',
      subtitle: 'Казань, Россия',
      lat: 55.8304,
      lng: 49.0661,
      source: 'mock'
    },
    {
      id: 'mock_18',
      title: 'г. Казань, ул. Чернышева, 7',
      subtitle: 'Казань, Россия',
      lat: 55.7887,
      lng: 49.1221,
      source: 'mock'
    },
    {
      id: 'mock_19',
      title: 'г. Казань, ул. Баумана, 25',
      subtitle: 'Казань, Россия',
      lat: 55.7887,
      lng: 49.1221,
      source: 'mock'
    },
    
    // Нижний Новгород
    {
      id: 'mock_20',
      title: 'г. Нижний Новгород, ул. Ленина, 6',
      subtitle: 'Нижний Новгород, Россия',
      lat: 56.2965,
      lng: 43.9361,
      source: 'mock'
    },
    {
      id: 'mock_21',
      title: 'г. Нижний Новгород, ул. Чернышева, 9',
      subtitle: 'Нижний Новгород, Россия',
      lat: 56.3287,
      lng: 44.0020,
      source: 'mock'
    },
    
    // Челябинск
    {
      id: 'mock_22',
      title: 'г. Челябинск, ул. Ленина, 4',
      subtitle: 'Челябинск, Россия',
      lat: 55.1644,
      lng: 61.4368,
      source: 'mock'
    },
    {
      id: 'mock_23',
      title: 'г. Челябинск, ул. Чернышева, 11',
      subtitle: 'Челябинск, Россия',
      lat: 55.1598,
      lng: 61.4025,
      source: 'mock'
    },
    
    // Ростов-на-Дону
    {
      id: 'mock_24',
      title: 'г. Ростов-на-Дону, ул. Ленина, 16',
      subtitle: 'Ростов-на-Дону, Россия',
      lat: 47.2357,
      lng: 39.7015,
      source: 'mock'
    },
    {
      id: 'mock_25',
      title: 'г. Ростов-на-Дону, ул. Чернышева, 2',
      subtitle: 'Ростов-на-Дону, Россия',
      lat: 47.2313,
      lng: 39.7233,
      source: 'mock'
    },
    
    // Уфа
    {
      id: 'mock_26',
      title: 'г. Уфа, ул. Ленина, 18',
      subtitle: 'Уфа, Россия',
      lat: 54.7388,
      lng: 55.9721,
      source: 'mock'
    },
    {
      id: 'mock_27',
      title: 'г. Уфа, ул. Чернышева, 13',
      subtitle: 'Уфа, Россия',
      lat: 54.7431,
      lng: 55.9678,
      source: 'mock'
    },
    
    // Красноярск
    {
      id: 'mock_28',
      title: 'г. Красноярск, ул. Ленина, 22',
      subtitle: 'Красноярск, Россия',
      lat: 56.0184,
      lng: 92.8672,
      source: 'mock'
    },
    {
      id: 'mock_29',
      title: 'г. Красноярск, ул. Чернышева, 8',
      subtitle: 'Красноярск, Россия',
      lat: 56.0087,
      lng: 92.8526,
      source: 'mock'
    },
    
    // Воронеж
    {
      id: 'mock_30',
      title: 'г. Воронеж, ул. Ленина, 14',
      subtitle: 'Воронеж, Россия',
      lat: 51.6720,
      lng: 39.1843,
      source: 'mock'
    }
  ];

  // Имитация сетевой задержки
  await new Promise(resolve => setTimeout(resolve, 300));

  // Улучшенная фильтрация по запросу
  const queryLower = query.toLowerCase();
  const filtered = mockData.filter(address => {
    const titleLower = address.title.toLowerCase();
    const subtitleLower = address.subtitle.toLowerCase();
    
    // Поиск по частичному совпадению
    return titleLower.includes(queryLower) || 
           subtitleLower.includes(queryLower) ||
           // Поиск по отдельным словам
           queryLower.split(' ').some(word => 
             word.length > 2 && (titleLower.includes(word) || subtitleLower.includes(word))
           );
  });

  // Сортировка результатов по релевантности
  const sorted = filtered.sort((a, b) => {
    const aTitle = a.title.toLowerCase();
    const bTitle = b.title.toLowerCase();
    
    // Приоритет для точного совпадения в начале
    if (aTitle.startsWith(queryLower) && !bTitle.startsWith(queryLower)) return -1;
    if (!aTitle.startsWith(queryLower) && bTitle.startsWith(queryLower)) return 1;
    
    // Приоритет по количеству совпадений
    const aMatches = (aTitle.match(new RegExp(queryLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
    const bMatches = (bTitle.match(new RegExp(queryLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
    
    return bMatches - aMatches;
  });

  return sorted.slice(0, 5);
};

/**
 * Основная функция поиска адресов
 * Пытается использовать DaData, при неудаче - Yandex, затем мок-данные
 * @param {string} query - поисковый запрос
 * @param {Object} options - опции поиска
 * @returns {Promise<Array>} массив найденных адресов
 */
export const searchAddresses = async (query, options = {}) => {
  const { provider = 'auto', count = 5 } = options;

  if (!query || query.length < 2) {
    return [];
  }

  try {
    // Выбираем провайдера
    switch (provider) {
      case 'dadata':
        return await searchAddressesDaData(query, count);
      case 'yandex':
        return await searchAddressesYandex(query, count);
      case 'mock':
        return await searchAddressesMock(query);
      case 'auto':
      default:
        // Новый порядок: Yandex (реальные адреса всех городов), затем DaData, затем мок
        if (YANDEX_API_KEY) {
          try {
            console.log('Using Yandex Geocoder for real addresses across Russia');
            const yandexResults = await searchAddressesYandex(query, count);
            // Если Yandex вернул результаты, используем их
            if (yandexResults && yandexResults.length > 0) {
              return yandexResults;
            }
          } catch (error) {
            console.warn('Yandex failed, trying DaData');
          }
        }
        
        // Fallback на DaData
        if (DADATA_API_KEY) {
          try {
            return await searchAddressesDaData(query, count);
          } catch (error) {
            console.warn('DaData failed, using mock data');
          }
        }
        
        // Окончательный fallback на мок-данные
        console.warn('No API keys available, using mock data');
        return await searchAddressesMock(query);
    }
  } catch (error) {
    console.error('All geocoding providers failed:', error);
    return await searchAddressesMock(query);
  }
};

/**
 * Геокодирование адреса (получение координат по адресу)
 * @param {string} address - адрес для геокодирования
 * @returns {Promise<Object|null>} объект с координатами или null
 */
export const geocodeAddress = async (address) => {
  try {
    const results = await searchAddresses(address, { count: 1 });
    return results.length > 0 ? {
      lat: results[0].lat,
      lng: results[0].lng,
      address: results[0].title
    } : null;
  } catch (error) {
    console.error('Geocoding failed:', error);
    return null;
  }
};

/**
 * Обратное геокодирование (получение адреса по координатам)
 * @param {number} lat - широта
 * @param {number} lng - долгота
 * @returns {Promise<string|null>} адрес или null
 */
export const reverseGeocode = async (lat, lng) => {
  if (!YANDEX_API_KEY) {
    console.warn('Yandex API key not found for reverse geocoding');
    return null;
  }

  try {
    const url = new URL('https://geocode-maps.yandex.ru/1.x/');
    url.searchParams.set('apikey', YANDEX_API_KEY);
    url.searchParams.set('geocode', `${lng},${lat}`);
    url.searchParams.set('format', 'json');
    url.searchParams.set('results', '1');
    url.searchParams.set('lang', 'ru_RU');

    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Yandex Geocoder API error: ${response.status}`);
    }

    const data = await response.json();
    const geoObjects = data.response?.GeoObjectCollection?.featureMember || [];
    
    return geoObjects.length > 0 ? geoObjects[0].GeoObject.metaDataProperty.GeocoderMetaData.text : null;
  } catch (error) {
    console.error('Reverse geocoding failed:', error);
    return null;
  }
};

/**
 * Валидация российского адреса
 * @param {string} address - адрес для валидации
 * @returns {Object} результат валидации
 */
export const validateRussianAddress = (address) => {
  const result = {
    isValid: false,
    errors: [],
    suggestions: []
  };

  if (!address || address.length < 10) {
    result.errors.push('Адрес слишком короткий');
    return result;
  }

  // Простая валидация российского адреса
  const hasCity = /г\.|город|г |санкт-петербург|москва|спб/i.test(address);
  const hasStreet = /ул\.|улица|пр\.|проспект|пер\.|переулок|б-р|бульвар/i.test(address);
  const hasNumber = /\d+/i.test(address);

  if (!hasCity) {
    result.errors.push('Не указан город');
    result.suggestions.push('Добавьте название города (например: г. Москва)');
  }

  if (!hasStreet) {
    result.errors.push('Не указана улица');
    result.suggestions.push('Добавьте название улицы (например: ул. Ленина)');
  }

  if (!hasNumber) {
    result.errors.push('Не указан номер дома');
    result.suggestions.push('Добавьте номер дома');
  }

  result.isValid = result.errors.length === 0;
  return result;
};
