import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { getBannerUrl } from '../utils/imageUtils';

const SliderContainer = styled.div`
  width: 100%;
  max-width: calc(5 * 300px + 4 * 16px);
  margin: 0 auto 30px auto;
  position: relative;
  overflow: hidden;
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  
  @media (max-width: 1200px) {
    max-width: calc(4 * 300px + 3 * 16px);
  }
  
  @media (max-width: 1024px) {
    max-width: calc(3 * 300px + 2 * 16px);
  }
  
  @media (max-width: 768px) {
    max-width: calc(2 * 300px + 1 * 16px);
  }
  
  @media (max-width: 480px) {
    max-width: 300px;
  }
`;

const SliderTrack = styled.div`
  display: flex;
  transition: transform 0.5s ease-in-out;
  transform: translateX(${props => props.currentIndex * -100}%);
`;

const Slide = styled.div`
  min-width: 100%;
  height: 320px;
  position: relative;
  background: ${props => props.background || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
  font-weight: 600;
  text-align: center;
  padding: 20px;
  box-sizing: border-box;
  overflow: hidden;
  cursor: ${props => props.hasLink ? 'pointer' : 'default'};
  
  img {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: 1;
    transition: transform 0.7s ease-out;
    
    &:hover {
      transform: scale(1.05);
    }
  }
`;



const NavigationButton = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  transition: all 0.3s ease;
  color: #333;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  
  &:hover {
    background: rgba(255, 255, 255, 1);
    transform: translateY(-50%) scale(1.1);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.3);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: translateY(-50%) scale(1);
  }
  
  &.prev {
    left: 20px;
  }
  
  &.next {
    right: 20px;
  }
  
  svg {
    font-size: 20px;
  }
`;

const DotsContainer = styled.div`
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 12px;
  z-index: 10;
`;

const Dot = styled.button`
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: none;
  background: ${props => props.active ? 'rgba(255, 255, 255, 1)' : 'rgba(255, 255, 255, 0.6)'};
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: ${props => props.active ? '0 4px 16px rgba(255, 255, 255, 0.5)' : 'none'};
  
  &:hover {
    background: rgba(255, 255, 255, 0.8);
    transform: scale(1.1);
  }
  
  ${props => props.active && `
    transform: scale(1.25);
    box-shadow: 0 4px 16px rgba(255, 255, 255, 0.5);
  `}
`;

const ProgressBar = styled.div`
  position: absolute;
  bottom: 60px;
  left: 50%;
  transform: translateX(-50%);
  width: 96px;
  height: 4px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 2px;
  overflow: hidden;
  z-index: 10;
`;

const ProgressFill = styled.div`
  height: 100%;
  background: white;
  border-radius: 2px;
  transition: width 0.1s ease-linear;
  width: ${props => props.progress}%;
`;

const SlideCounter = styled.div`
  position: absolute;
  top: 20px;
  right: 20px;
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  z-index: 10;
  border: 1px solid rgba(255, 255, 255, 0.2);
`;

const LoadingSpinner = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.2);
  z-index: 20;
  
  .spinner {
    width: 48px;
    height: 48px;
    border: 3px solid rgba(255, 255, 255, 0.3);
    border-top: 3px solid white;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const AdvertisementSlider = ({ advertisements = [] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [imageErrors, setImageErrors] = useState(new Set());
  const [progress, setProgress] = useState(0);
  const [loadingImages, setLoadingImages] = useState(new Set());

  // Логируем данные рекламы для отладки
  useEffect(() => {
    console.log('📢 Данные рекламы получены:', advertisements);
    advertisements.forEach(ad => {
      console.log(`📢 Реклама ${ad.id}:`, {
        title: ad.title,
        image_url: ad.image_url,
        hasImage: !!ad.image_url
      });
    });
  }, [advertisements]);

  const handleImageError = (adId) => {
    console.log(`❌ Ошибка загрузки изображения для рекламы ${adId}`);
    setImageErrors(prev => new Set(prev).add(adId));
    setLoadingImages(prev => {
      const newSet = new Set(prev);
      newSet.delete(adId);
      return newSet;
    });
  };

  const handleImageLoad = (adId) => {
    console.log(`✅ Изображение загружено для рекламы ${adId}`);
    setLoadingImages(prev => {
      const newSet = new Set(prev);
      newSet.delete(adId);
      return newSet;
    });
  };

  const handleImageStartLoad = (adId) => {
    setLoadingImages(prev => new Set(prev).add(adId));
  };

  const shouldShowImage = (ad) => {
    return ad.image_url && !imageErrors.has(ad.id);
  };

  const isImageLoading = (adId) => {
    return loadingImages.has(adId);
  };

  // Используем импортированную утилиту getBannerUrl
  const getImageUrl = getBannerUrl;

  useEffect(() => {
    if (!isAutoPlaying || advertisements.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => 
        prevIndex === advertisements.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, advertisements.length]);

  // Прогресс автопрокрутки
  useEffect(() => {
    if (!isAutoPlaying || advertisements.length <= 1) return;

    const duration = 5000; // 5 секунд
    const interval = 50; // Обновляем каждые 50мс
    const steps = duration / interval;
    let currentStep = 0;

    const progressInterval = setInterval(() => {
      currentStep++;
      setProgress((currentStep / steps) * 100);
      
      if (currentStep >= steps) {
        currentStep = 0;
        setProgress(0);
      }
    }, interval);

    return () => clearInterval(progressInterval);
  }, [isAutoPlaying, advertisements.length, currentIndex]);

  const goToSlide = (index, e) => {
    e.stopPropagation();
    setCurrentIndex(index);
    setIsAutoPlaying(false);
    setProgress(0);
    
    // Возобновляем автопрокрутку через 10 секунд
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const goToPrevious = (e) => {
    e.stopPropagation();
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? advertisements.length - 1 : prevIndex - 1
    );
    setIsAutoPlaying(false);
    setProgress(0);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const goToNext = (e) => {
    e.stopPropagation();
    setCurrentIndex((prevIndex) => 
      prevIndex === advertisements.length - 1 ? 0 : prevIndex + 1
    );
    setIsAutoPlaying(false);
    setProgress(0);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const handleSlideClick = (ad) => {
    if (ad.link) {
      window.open(ad.link, '_blank');
    }
  };

  if (!advertisements || advertisements.length === 0) {
    return (
      <SliderContainer>
        <Slide background="linear-gradient(135deg, #667eea 0%, #764ba2 100%)">
          {/* Дефолтный слайд без текста */}
        </Slide>
      </SliderContainer>
    );
  }

  return (
    <SliderContainer
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setTimeout(() => setIsAutoPlaying(true), 1000)}
    >
      <SliderTrack currentIndex={currentIndex}>
        {advertisements.map((ad, index) => (
          <Slide 
            key={index} 
            background={ad.background}
            hasLink={!!ad.link}
            onClick={() => handleSlideClick(ad)}
          >
            {shouldShowImage(ad) && (
              <>
                {isImageLoading(ad.id) && (
                  <LoadingSpinner>
                    <div className="spinner"></div>
                  </LoadingSpinner>
                )}
                <img 
                  src={getImageUrl(ad.image_url)} 
                  alt={ad.title}
                  onError={() => handleImageError(ad.id)}
                  onLoad={() => handleImageLoad(ad.id)}
                  onLoadStart={() => handleImageStartLoad(ad.id)}
                />
              </>
            )}
          </Slide>
        ))}
      </SliderTrack>

      {advertisements.length > 1 && (
        <>
          <NavigationButton
            className="prev"
            onClick={goToPrevious}
            disabled={advertisements.length <= 1}
            title="Предыдущий слайд"
          >
            <FaChevronLeft />
          </NavigationButton>
          
          <NavigationButton
            className="next"
            onClick={goToNext}
            disabled={advertisements.length <= 1}
            title="Следующий слайд"
          >
            <FaChevronRight />
          </NavigationButton>

          <DotsContainer>
            {advertisements.map((_, index) => (
              <Dot
                key={index}
                active={index === currentIndex}
                onClick={(e) => goToSlide(index, e)}
                title={`Слайд ${index + 1}`}
              />
            ))}
          </DotsContainer>

          {/* Индикатор прогресса автопрокрутки */}
          {isAutoPlaying && advertisements.length > 1 && (
            <ProgressBar>
              <ProgressFill progress={progress} />
            </ProgressBar>
          )}

          {/* Счетчик слайдов */}
          {advertisements.length > 1 && (
            <SlideCounter>
              {currentIndex + 1} / {advertisements.length}
            </SlideCounter>
          )}
        </>
      )}
    </SliderContainer>
  );
};

export default AdvertisementSlider;
