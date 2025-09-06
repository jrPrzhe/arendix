// Утилита для формирования корректных URL изображений
export const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  
  // Убираем лишние слеши в начале пути и нормализуем
  let cleanPath = imagePath.trim();
  
  // Убираем первый слеш, если он есть
  if (cleanPath.startsWith('/')) {
    cleanPath = cleanPath.slice(1);
  }
  
  // В режиме разработки используем относительные пути для работы с прокси
  // В продакшене можно использовать абсолютные URL
  if (process.env.NODE_ENV === 'development') {
    // Используем относительный путь - прокси перенаправит на localhost:3001
    const relativeUrl = `/${cleanPath}`;
    
    // Отладочная информация
    console.log('🖼️ Формирование относительного URL изображения:', {
      original: imagePath,
      cleanPath,
      relativeUrl,
      note: 'Прокси перенаправит на localhost:3001'
    });
    
    return relativeUrl;
  } else {
    // В продакшене используем абсолютный URL
    const baseUrl = process.env.REACT_APP_API_URL?.replace('/api', '') || 'https://yourdomain.com';
    const fullUrl = `${baseUrl}/${cleanPath}`;
    
    console.log('🖼️ Формирование абсолютного URL изображения:', {
      original: imagePath,
      cleanPath,
      baseUrl,
      fullUrl
    });
    
    return fullUrl;
  }
};

// Утилита для формирования URL баннера
export const getBannerUrl = (bannerPath) => {
  return getImageUrl(bannerPath);
};

// Утилита для формирования URL изображения товара
export const getProductImageUrl = (productImagePath) => {
  return getImageUrl(productImagePath);
};

// Утилита для получения fallback изображения
export const getFallbackImage = (type = 'product') => {
  const fallbackImages = {
    product: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDMwMCAxNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMTUwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik0xNTAgNzVDMTY2LjU0OSA3NSAxODAgODguNDUxMyAxODAgMTA1QzE4MCAxMjEuNTQ5IDE2Ni41NDkgMTM1IDE1MCAxMzVDMTMzLjQ1MSAxMzUgMTIwIDEyMS41NDkgMTIwIDEwNUMxMjAgODguNDUxMyAxMzMuNDUxIDc1IDE1MCA3NVoiIGZpbGw9IiNEN0Q3RDciLz4KPHN2ZyB4PSIxMDAiIHk9IjQwIiB3aWR0aD0iMTAwIiBoZWlnaHQ9IjcwIiB2aWV3Qm94PSIwIDAgMTAwIDcwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjcwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik01MCAyNUM1OC4yODQzIDI1IDY1IDMxLjcxNTcgNjUgNDBDNjUgNDguMjg0MyA1OC4yODQzIDU1IDUwIDU1QzQxLjcxNTcgNTUgMzUgNDguMjg0MyAzNSA0MEMzNSAzMS43MTU3IDQxLjcxNTcgMjUgNTAgMjVaIiBmaWxsPSIjRDdEN0Q3Ii8+Cjwvc3ZnPgo8L3N2Zz4K',
    banner: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwMCIgaGVpZ2h0PSIzMDAiIHZpZXdCb3g9IjAgMCAxMjAwIDMwMCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjEyMDAiIGhlaWdodD0iMzAwIiBmaWxsPSJ1cmwoI2dyYWRpZW50KSIvPgo8ZGVmcz4KPGxpbmVhckdyYWRpZW50IGlkPSJncmFkaWVudCIgeDE9IjAiIHkxPSIwIiB4Mj0iMTIwMCIgeTI9IjMwMCIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPgo8c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojNjY3ZWVhO3N0b3Atb3BhY2l0eToxIiAvPgo8c3RvcCBvZmZzZXQ9IjEwMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiM3NjRiYTI7c3RvcC1vcGFjaXR5OjEiIC8+CjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPHN2ZyB4PSI1MDAiIHk9IjEwMCIgd2lkdGg9IjIwMCIgaGVpZ2h0PSIxMDAiIHZpZXdCb3g9IjAgMCAyMDAgMTAwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI0Y1RjVGNSIgZmlsbC1vcGFjaXR5PSIwLjMiLz4KPHN2ZyB4PSI3NSIgeT0iMjUiIHdpZHRoPSI1MCIgaGVpZ2h0PSI1MCIgdmlld0JveD0iMCAwIDUwIDUwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cGF0aCBkPSJNMjUgMTJDNjkuMjg0MyAxMiAxMDYgNDguNzE1NyAxMDYgOTNDMTA2IDEzNy4yODQgNjkuMjg0MyAxNzQgMjUgMTc0Qy0xOS4yODQzIDE3NCAtNTYgMTM3LjI4NCAtNTYgOTNDLTU2IDQ4LjcxNTcgLTE5LjI4NDMgMTIgMjUgMTJaIiBmaWxsPSIjRjVGNUY1Ii8+Cjwvc3ZnPgo8L3N2Zz4KPC9zdmc+',
    avatar: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjUwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik01MCAyNUM2OS4yODQzIDI1IDg0IDM5LjcxNTcgODQgNTlDODQgNzguMjg0MyA2OS4yODQzIDkzIDUwIDkzQzMwLjcxNTcgOTMgMTYgNzguMjg0MyAxNiA1OUMxNiAzOS43MTU3IDMwLjcxNTcgMjUgNTAgMjVaIiBmaWxsPSIjRDdEN0Q3Ii8+CjxjaXJjbGUgY3g9IjUwIiBjeT0iNzAiIHI9IjE1IiBmaWxsPSIjRDdEN0Q3Ii8+Cjwvc3ZnPgo=',
    default: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDMwMCAxNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMTUwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik0xNTAgNzVDMTY2LjU0OSA3NSAxODAgODguNDUxMyAxODAgMTA1QzE4MCAxMjEuNTQ5IDE2Ni41NDkgMTM1IDE1MCAxMzVDMTMzLjQ1MSAxMzUgMTIwIDEyMS41NDkgMTIwIDEwNUMxMjAgODguNDUxMyAxMzMuNDUxIDc1IDE1MCA3NVoiIGZpbGw9IiNEN0Q3RDciLz4KPC9zdmc+'
  };
  
  return fallbackImages[type] || fallbackImages.default;
};

// Утилита для проверки доступности изображения
export const checkImageAvailability = async (imageUrl) => {
  try {
    const response = await fetch(imageUrl, { method: 'HEAD' });
    return response.ok;
  } catch (error) {
    console.warn('⚠️ Ошибка проверки изображения:', error.message);
    return false;
  }
};

// Утилита для получения оптимального размера изображения
export const getOptimizedImageUrl = (imagePath, width = 300, height = 150) => {
  if (!imagePath) return getFallbackImage();
  
  const baseUrl = getImageUrl(imagePath);
  
  // Если изображение уже имеет параметры размера, возвращаем как есть
  if (baseUrl.includes('?') || baseUrl.includes('&')) {
    return baseUrl;
  }
  
  // Добавляем параметры размера для оптимизации
  return `${baseUrl}?w=${width}&h=${height}&fit=crop`;
};

// Утилита для обработки ошибок загрузки изображения
export const handleImageError = (event, fallbackType = 'default') => {
  const img = event.target;
  console.warn('⚠️ Ошибка загрузки изображения:', img.src);
  
  // Устанавливаем fallback изображение
  img.src = getFallbackImage(fallbackType);
  img.alt = 'Изображение недоступно';
  
  // Добавляем CSS класс для стилизации fallback
  img.classList.add('image-fallback');
  
  // Скрываем оригинальное изображение и показываем fallback
  img.style.display = 'block';
  
  // Уведомляем родительский элемент об ошибке
  if (img.parentNode) {
    img.parentNode.classList.add('has-fallback');
  }
};

// Утилита для предзагрузки изображений
export const preloadImage = (imagePath) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${imagePath}`));
    img.src = getImageUrl(imagePath);
  });
};

// Утилита для получения информации об изображении
export const getImageInfo = (imagePath) => {
  if (!imagePath) return null;
  
  const url = getImageUrl(imagePath);
  const filename = imagePath.split('/').pop();
  const extension = filename.split('.').pop()?.toLowerCase();
  
  return {
    url,
    filename,
    extension,
    isImage: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'tiff', 'ico'].includes(extension),
    isVector: ['svg'].includes(extension),
    isAnimated: ['gif', 'webp'].includes(extension)
  };
};
