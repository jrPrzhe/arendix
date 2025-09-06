import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaChevronLeft, FaChevronRight, FaCheckCircle, FaStar, FaMapMarkerAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { sellersAPI } from '../utils/api';
import { getProductImageUrl } from '../utils/imageUtils';

const CarouselContainer = styled.div`
  width: 100%;
  max-width: calc(5 * 300px + 4 * 16px);
  margin: 0 auto 2rem auto;
  background: linear-gradient(135deg, 
    rgba(15, 23, 42, 0.95) 0%, 
    rgba(30, 41, 59, 0.9) 50%, 
    rgba(51, 65, 85, 0.85) 100%);
  backdrop-filter: blur(20px);
  border-radius: 24px;
  padding: 24px;
  box-sizing: border-box;
  border: 1px solid rgba(251, 191, 36, 0.2);
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.3),
    0 4px 16px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(251, 191, 36, 0.3);
  position: relative;
  overflow: hidden;
  
  /* Тонкий световой эффект */
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(251, 191, 36, 0.6), transparent);
  }
  
  @media (max-width: 1200px) {
    max-width: calc(4 * 300px + 3 * 16px);
  }
  
  @media (max-width: 1024px) {
    max-width: calc(3 * 300px + 2 * 16px);
    padding: 20px;
  }
  
  @media (max-width: 768px) {
    max-width: calc(2 * 300px + 1 * 16px);
    padding: 16px;
    border-radius: 20px;
  }
  
  @media (max-width: 480px) {
    max-width: 300px;
    padding: 16px;
    border-radius: 16px;
  }
`;

const CarouselHeader = styled.div`
  margin-bottom: 1rem;
`;

const CarouselTitle = styled.h2`
  font-size: 28px;
  font-weight: 800;
  margin-bottom: 1.5rem;
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: -0.02em;
  line-height: 1.2;
  position: relative;
  
  /* Добавляем субтильную тень */
  &::after {
    content: attr(data-text);
    position: absolute;
    top: 2px;
    left: 2px;
    background: linear-gradient(135deg, rgba(251, 191, 36, 0.2) 0%, rgba(245, 158, 11, 0.2) 50%, rgba(217, 119, 6, 0.2) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    z-index: -1;
    filter: blur(1px);
  }
  
  @media (max-width: 768px) {
    font-size: 24px;
  }
  
  @media (max-width: 480px) {
    font-size: 22px;
  }
`;

const FiltersBar = styled.div`
  display: flex;
  gap: 0;
  padding: 0;
  width: 100%;
  min-width: 100%;
  align-items: center;
  border-bottom: 1px solid var(--border-primary);
  padding-bottom: 12px;
  flex-wrap: nowrap;
  justify-content: flex-start;
  overflow: visible;
  
  @media (max-width: 768px) {
    justify-content: flex-start;
    overflow-x: auto;
  }
  
  @media (max-width: 480px) {
    justify-content: flex-start;
    overflow-x: auto;
  }
`;

const FilterButton = styled.button`
  border-radius: 8px;
  padding: 8px 16px;
  background: transparent;
  border: none;
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  display: flex;
  align-items: center;
  text-align: center;
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  margin-right: 16px;
  margin-bottom: 0;
  
  &:hover {
    color: var(--accent-warning);
  }
  
  ${props => props.active && `
    background: var(--accent-warning);
    color: var(--text-inverse);
  `}
  
  &:not(:last-child)::after {
    content: '';
    position: absolute;
    right: -8px;
    top: 50%;
    transform: translateY(-50%);
    width: 1px;
    height: 16px;
    background: var(--border-primary);
  }
`;

const VerifiedCountBadge = styled.span`
  font-size: 16px;
  font-weight: normal;
  color: #94a3b8;
  margin-left: 12px;
`;

const CarouselWrapper = styled.div`
  position: relative;
  overflow: hidden;
  z-index: 1;
  pointer-events: auto;
`;

const NavigationContainer = styled.div`
  position: relative;
  margin: 0 60px;
`;

const CarouselTrack = styled.div`
  display: flex;
  transition: transform 0.5s ease-in-out;
  transform: translateX(${props => props.currentIndex * -100}%);
`;

const CarouselSlide = styled.div`
  min-width: 100%;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 1rem;
  
  @media (max-width: 1200px) {
    grid-template-columns: repeat(4, 1fr);
  }
  
  @media (max-width: 1024px) {
    grid-template-columns: repeat(3, 1fr);
  }
  
  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }
  
  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const SellerCard = styled.div`
  width: 100%;
  max-width: 300px;
  border-radius: 20px;
  padding: 20px;
  background: linear-gradient(145deg, 
    rgba(30, 41, 59, 0.9) 0%, 
    rgba(51, 65, 85, 0.8) 50%, 
    rgba(71, 85, 105, 0.7) 100%);
  backdrop-filter: blur(16px);
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.4),
    0 4px 16px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(251, 191, 36, 0.4);
  border: 1px solid rgba(251, 191, 36, 0.3);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  overflow: hidden;
  transform-style: preserve-3d;
  
  /* Морфинг блик при наведении */
  &::before {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(251, 191, 36, 0.1) 0%, transparent 70%);
    opacity: 0;
    transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    pointer-events: none;
  }
  
  /* Граничный блик */
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    border-radius: 20px;
    padding: 1px;
    background: linear-gradient(135deg, 
      rgba(251, 191, 36, 0.4), 
      rgba(245, 158, 11, 0.3), 
      rgba(217, 119, 6, 0.2),
      transparent);
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: exclude;
    mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask-composite: exclude;
    opacity: 0;
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  &:hover {
    transform: translateY(-8px) rotateX(2deg) rotateY(2deg) scale(1.02);
    box-shadow: 
      0 20px 60px rgba(251, 191, 36, 0.25),
      0 8px 32px rgba(0, 0, 0, 0.4),
      inset 0 1px 0 rgba(251, 191, 36, 0.6);
    
    &::before {
      opacity: 1;
      transform: rotate(45deg);
    }
    
    &::after {
      opacity: 1;
    }
  }
  
  /* Плавная анимация появления */
  animation: cardFadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards;
  
  @keyframes cardFadeIn {
    from {
      opacity: 0;
      transform: translateY(20px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
`;

const VerifiedBadge = styled.div`
  position: absolute;
  top: -10px;
  right: -10px;
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%);
  border-radius: 50%;
  padding: 8px;
  color: #1e293b;
  font-size: 1rem;
  box-shadow: 
    0 4px 20px rgba(251, 191, 36, 0.5),
    0 2px 8px rgba(0, 0, 0, 0.3);
  border: 3px solid rgba(30, 41, 59, 0.9);
  z-index: 10;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(8px);
  
  /* Пульсирующая анимация */
  animation: verifiedPulse 2s ease-in-out infinite;
  
  &:hover {
    transform: scale(1.15);
    box-shadow: 
      0 6px 30px rgba(251, 191, 36, 0.7),
      0 4px 12px rgba(0, 0, 0, 0.4);
  }
  
  @keyframes verifiedPulse {
    0%, 100% {
      box-shadow: 
        0 4px 20px rgba(251, 191, 36, 0.5),
        0 2px 8px rgba(0, 0, 0, 0.3);
    }
    50% {
      box-shadow: 
        0 6px 30px rgba(251, 191, 36, 0.7),
        0 4px 12px rgba(0, 0, 0, 0.4);
    }
  }
`;

const SellerAvatar = styled.div`
  width: 100%;
  height: 160px;
  border-radius: 16px;
  background: linear-gradient(135deg, #ff6b35 0%, #f7931e 50%, #ff8c42 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 2rem;
  font-weight: bold;
  margin-bottom: 20px;
  overflow: hidden;
  position: relative;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 
    0 8px 32px rgba(255, 107, 53, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
  z-index: 2;
  
  /* Градиентная рамка */
  &::before {
    content: '';
    position: absolute;
    top: -2px;
    left: -2px;
    right: -2px;
    bottom: -2px;
    border-radius: 18px;
    background: linear-gradient(135deg, rgba(255, 107, 53, 0.6), rgba(247, 147, 30, 0.4), transparent);
    z-index: -1;
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  
  &:hover::before {
    opacity: 1;
  }
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 16px;
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  &:hover img {
    transform: scale(1.05);
  }
`;

const SellerName = styled.h3`
  margin: 0 0 12px 0;
  color: #f8fafc;
  font-size: 18px;
  font-weight: 700;
  text-align: center;
  width: 100%;
  line-height: 1.3;
  letter-spacing: -0.01em;
  position: relative;
  z-index: 2;
  
  /* Градиентный подсвет при hover */
  background: linear-gradient(135deg, #f8fafc 0%, #fbbf24 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  transition: all 0.3s ease;
`;

const SellerLocation = styled.div`
  color: #94a3b8;
  font-size: 0.875rem;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  text-align: center;
  position: relative;
  z-index: 2;
`;

const SellerRating = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0;
  font-size: 16px;
  font-weight: bold;
  color: #f8fafc;
  justify-content: center;
  width: 100%;
  position: relative;
  z-index: 2;
`;

const SellerStats = styled.div`
  display: flex;
  gap: 16px;
  margin: 8px 0;
  font-size: 12px;
  color: #94a3b8;
  justify-content: center;
  width: 100%;
  position: relative;
  z-index: 2;
`;

const StatItem = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  text-align: center;
  
  .value {
    font-weight: bold;
    color: #fbbf24;
  }
`;

const ViewStoreButton = styled.button`
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%);
  color: #1e293b;
  border: none;
  padding: 12px 20px;
  border-radius: 12px;
  cursor: pointer;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  width: 100%;
  margin-top: 20px;
  position: relative;
  overflow: hidden;
  z-index: 2;
  letter-spacing: 0.01em;
  box-shadow: 
    0 4px 16px rgba(251, 191, 36, 0.4),
    0 2px 8px rgba(0, 0, 0, 0.3);
  
  /* Анимированный блик */
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
    transition: left 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 
      0 8px 32px rgba(251, 191, 36, 0.6),
      0 4px 16px rgba(0, 0, 0, 0.4);
    
    &::before {
      left: 100%;
    }
  }
  
  &:active {
    transform: translateY(0);
  }
`;

const NavigationButton = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  border: none;
  border-radius: 50%;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 9999;
  transition: all 0.3s ease;
  color: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(8px);
  pointer-events: auto;
  touch-action: manipulation;
  user-select: none;
  
  &:focus {
    outline: 2px solid #3b82f6;
    outline-offset: 2px;
  }
  
  &:active {
    transform: translateY(-50%) scale(0.95);
  }
  
  &:hover {
    background: linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%);
    transform: translateY(-50%) scale(1.1);
    box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
    color: white;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: translateY(-50%) scale(1);
  }
  
  &.prev {
    left: 10px;
  }
  
  &.next {
    right: 10px;
  }
`;

const DotsContainer = styled.div`
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 1.5rem;
  position: relative;
  z-index: 100;
`;

const Dot = styled.button`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: none;
  background: ${props => props.active ? '#10b981' : '#d1d5db'};
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  z-index: 100;
  
  &:hover {
    background: ${props => props.active ? '#059669' : '#9ca3af'};
    transform: scale(1.2);
  }
`;

const LoadingState = styled.div`
  text-align: center;
  padding: 3rem;
  color: #6b7280;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem;
  color: #6b7280;
`;

const VerifiedSellersCarousel = () => {
  const navigate = useNavigate();
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    loadVerifiedSellers();
  }, []);

  const loadVerifiedSellers = async () => {
    try {
      setLoading(true);
      console.log('🔄 Загружаем верифицированных продавцов...');
      
      // Загружаем всех продавцов и фильтруем верифицированных
      const response = await sellersAPI.getSellers();
      if (response.data.success) {
        console.log('📦 Получены продавцы:', response.data.sellers.length);
        
        // Фильтруем только верифицированных продавцов
        // Продавец считается верифицированным если у него подтвержден магазин
        const verifiedSellers = response.data.sellers.filter(seller => 
          seller.store_verified
        );
        
        console.log('✅ Верифицированных продавцов:', verifiedSellers.length);
        console.log('🖼️ Данные первого продавца:', verifiedSellers[0]);
        
        setSellers(verifiedSellers);
      }
    } catch (error) {
      console.error('❌ Ошибка загрузки верифицированных продавцов:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating) => {
    const numericRating = typeof rating === 'number' ? rating : parseFloat(rating) || 0;
    const stars = [];
    const fullStars = Math.floor(numericRating);
    const hasHalfStar = numericRating % 1 >= 0.5;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push('★');
    }
    
    if (hasHalfStar) {
      stars.push('☆');
    }
    
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    for (let i = 0; i < emptyStars; i++) {
      stars.push('☆');
    }
    
    return stars;
  };

  const getInitials = (name) => {
    if (!name) return 'П';
    return name.split(' ').map(word => word.charAt(0)).join('').substring(0, 2).toUpperCase();
  };

  const slidesCount = Math.ceil(sellers.length / 5); // 5 продавцов на слайд

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  const goToPrevious = () => {
    console.log('Кнопка "Назад" нажата. Текущий индекс:', currentIndex);
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? slidesCount - 1 : prevIndex - 1
    );
  };

  const goToNext = () => {
    console.log('Кнопка "Вперед" нажата. Текущий индекс:', currentIndex);
    setCurrentIndex((prevIndex) => 
      prevIndex === slidesCount - 1 ? 0 : prevIndex + 1
    );
  };

  const getSlideData = (slideIndex) => {
    const startIndex = slideIndex * 5;
    return sellers.slice(startIndex, startIndex + 5);
  };

  if (loading) {
    return (
      <CarouselContainer>
        <LoadingState>Загрузка верифицированных продавцов...</LoadingState>
      </CarouselContainer>
    );
  }

  if (sellers.length === 0) {
    return (
      <CarouselContainer>
        <EmptyState>Верифицированные продавцы не найдены</EmptyState>
      </CarouselContainer>
    );
  }

  return (
    <CarouselContainer>
      <CarouselHeader>
        <CarouselTitle data-text="Верифицированные продавцы">
          Верифицированные продавцы
          <VerifiedCountBadge>
            ({sellers.length} найдено)
          </VerifiedCountBadge>
        </CarouselTitle>
        
        <FiltersBar>
          <FilterButton active>
            Все
          </FilterButton>
          <FilterButton>
            По рейтингу
          </FilterButton>
          <FilterButton>
            Новые
          </FilterButton>
          <FilterButton>
            Популярные
          </FilterButton>
        </FiltersBar>
      </CarouselHeader>

      <CarouselWrapper>
        <CarouselTrack currentIndex={currentIndex}>
          {Array.from({ length: slidesCount }, (_, slideIndex) => (
            <CarouselSlide key={slideIndex}>
              {getSlideData(slideIndex).map((seller) => (
                <SellerCard 
                  key={seller.id}
                  onClick={() => navigate(`/seller/${seller.id}`)}
                >
                  <VerifiedBadge>
                    <FaCheckCircle />
                  </VerifiedBadge>
                  
                  <SellerAvatar>
                    {(seller.avatar_url || seller.primary_image) ? (
                      <img 
                        src={getProductImageUrl(seller.avatar_url || seller.primary_image)} 
                        alt={seller.name}
                        onError={(e) => {
                          console.log('Ошибка загрузки изображения:', e.target.src);
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div style={{ 
                      display: (seller.avatar_url || seller.primary_image) ? 'none' : 'flex',
                      width: '100%', 
                      height: '100%', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      background: 'linear-gradient(135deg, #ff6b35 0%, #f7931e 100%)',
                      color: 'white',
                      fontSize: '2rem',
                      fontWeight: 'bold'
                    }}>
                      {getInitials(seller.name)}
                    </div>
                  </SellerAvatar>
                  
                  <SellerName>{seller.name}</SellerName>
                  
                  <SellerLocation>
                    <FaMapMarkerAlt />
                    {seller.seller_city || seller.location || 'Локация не указана'}
                  </SellerLocation>
                  
                  {seller.rating && (
                    <SellerRating>
                      <div style={{ color: '#fbbf24', fontSize: '14px' }}>
                        {renderStars(seller.rating)}
                      </div>
                      {typeof seller.rating === 'number' ? seller.rating.toFixed(1) : '0.0'}
                    </SellerRating>
                  )}
                  
                  <SellerStats>
                    <StatItem>
                      <span className="value">{seller.products_count || 0}</span>
                      <span> товаров</span>
                    </StatItem>
                    <StatItem>
                      <span className="value">{seller.orders_count || 0}</span>
                      <span> заказов</span>
                    </StatItem>
                  </SellerStats>
                  
                  <ViewStoreButton>
                    Посетить магазин
                  </ViewStoreButton>
                </SellerCard>
              ))}
            </CarouselSlide>
          ))}
        </CarouselTrack>

        {slidesCount > 1 && (
          <>
            <NavigationButton
              className="prev"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                goToPrevious();
              }}
              onMouseDown={(e) => e.stopPropagation()}
              disabled={slidesCount <= 1}
            >
              <FaChevronLeft />
            </NavigationButton>
            
            <NavigationButton
              className="next"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                goToNext();
              }}
              onMouseDown={(e) => e.stopPropagation()}
              disabled={slidesCount <= 1}
            >
              <FaChevronRight />
            </NavigationButton>
          </>
        )}
      </CarouselWrapper>

      {slidesCount > 1 && (
        <DotsContainer>
          {Array.from({ length: slidesCount }, (_, index) => (
            <Dot
              key={index}
              active={index === currentIndex}
              onClick={() => goToSlide(index)}
            />
          ))}
        </DotsContainer>
      )}
    </CarouselContainer>
  );
};

export default VerifiedSellersCarousel;
