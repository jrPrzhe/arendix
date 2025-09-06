import React, { useState, useEffect } from 'react';
import { getImageUrl, getFallbackImage, handleImageError } from '../utils/imageUtils';

/**
 * Компонент для отображения изображений с автоматической обработкой ошибок
 * и fallback изображениями
 */
const ImageWithFallback = ({
  src,
  alt = 'Изображение',
  fallbackType = 'default',
  className = '',
  style = {},
  width,
  height,
  onLoad,
  onError,
  showFallback = true,
  lazy = true,
  ...props
}) => {
  const [imageSrc, setImageSrc] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!src) {
      setImageSrc(getFallbackImage(fallbackType));
      setIsLoading(false);
      setHasError(true);
      return;
    }

    // Формируем URL изображения
    const imageUrl = getImageUrl(src);
    setImageSrc(imageUrl);
    setIsLoading(true);
    setHasError(false);
    setIsLoaded(false);

    // Предзагрузка изображения
    const img = new Image();
    img.onload = () => {
      setIsLoading(false);
      setIsLoaded(true);
      setHasError(false);
      if (onLoad) onLoad(img);
    };
    img.onerror = () => {
      setIsLoading(false);
      setIsLoaded(false);
      setHasError(true);
      if (showFallback) {
        setImageSrc(getFallbackImage(fallbackType));
      }
      if (onError) onError(new Error(`Failed to load image: ${src}`));
    };
    img.src = imageUrl;
  }, [src, fallbackType, showFallback, onLoad, onError]);

  const handleImageError = (event) => {
    if (showFallback && !hasError) {
      setImageSrc(getFallbackImage(fallbackType));
      setHasError(true);
    }
    if (onError) onError(event);
  };

  const handleImageLoad = (event) => {
    setIsLoaded(true);
    if (onLoad) onLoad(event);
  };

  return (
    <div
      className={`image-container ${className} ${isLoading ? 'loading' : ''} ${hasError ? 'has-error' : ''} ${isLoaded ? 'loaded' : ''}`}
      style={{
        position: 'relative',
        width: width || 'auto',
        height: height || 'auto',
        ...style
      }}
    >
      {/* Индикатор загрузки */}
      {isLoading && (
        <div className="image-loading" style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: '#999',
          fontSize: '14px'
        }}>
          Загрузка...
        </div>
      )}

      {/* Основное изображение */}
      <img
        src={imageSrc}
        alt={hasError ? 'Изображение недоступно' : alt}
        className={`image ${hasError ? 'image-fallback' : ''}`}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: isLoading ? 'none' : 'block',
          opacity: isLoaded ? 1 : 0,
          transition: 'opacity 0.3s ease-in-out'
        }}
        loading={lazy ? 'lazy' : 'eager'}
        onLoad={handleImageLoad}
        onError={handleImageError}
        {...props}
      />

      {/* Fallback текст для ошибок */}
      {hasError && showFallback && (
        <div className="image-error-text" style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: '#999',
          fontSize: '12px',
          textAlign: 'center',
          pointerEvents: 'none'
        }}>
          <div>📷</div>
          <div>Изображение недоступно</div>
        </div>
      )}

      {/* CSS стили для компонента */}
      <style jsx>{`
        .image-container {
          position: relative;
          overflow: hidden;
          background: #f5f5f5;
        }
        
        .image-container.loading {
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
        }
        
        .image-container.has-error {
          background: #f8f9fa;
        }
        
        .image-container.loaded .image {
          opacity: 1;
        }
        
        .image-fallback {
          filter: grayscale(100%);
          opacity: 0.7;
        }
        
        @keyframes loading {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        
        .image-loading {
          background: rgba(255, 255, 255, 0.9);
          padding: 8px 16px;
          border-radius: 4px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        
        .image-error-text {
          background: rgba(255, 255, 255, 0.9);
          padding: 16px;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
      `}</style>
    </div>
  );
};

export default ImageWithFallback;
