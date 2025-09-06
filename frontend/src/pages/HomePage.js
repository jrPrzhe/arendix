import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import CategoriesFilter from '../components/CategoriesFilter';
import AdvertisementSlider from '../components/AdvertisementSlider';
import VerifiedSellersCarousel from '../components/VerifiedSellersCarousel';
import { useAuth } from '../utils/authContext';
import { useCity } from '../utils/cityContext';
import { useStoreVerification } from '../hooks/useStoreVerification';
import StoreVerificationModal from '../components/StoreVerificationModal';

import { getBannerUrl, getProductImageUrl } from '../utils/imageUtils';

const HomeContainer = styled.div`
  max-width: calc(5 * 300px + 4 * 16px + 40px);
  margin: 0 auto;
  padding: 20px;
  font-family: Arial, Helvetica, sans-serif;
  color: #2d3748;
  display: flex;
  flex-direction: column;
  align-items: center;
  
  @media (max-width: 1200px) {
    max-width: calc(4 * 300px + 3 * 16px + 40px);
  }
  
  @media (max-width: 1024px) {
    max-width: calc(3 * 300px + 2 * 16px + 40px);
  }
  
  @media (max-width: 768px) {
    max-width: calc(2 * 300px + 1 * 16px + 40px);
  }
  
  @media (max-width: 480px) {
    max-width: calc(300px + 40px);
  }
`;

const Title = styled.h1`
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 2rem;
  color: #2d3748;
`;

const SellerGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(5, 300px);
  gap: 16px;
  margin-top: 2rem;
  width: 100%;
  justify-content: center;
  
  @media (max-width: 1200px) {
    grid-template-columns: repeat(4, 300px);
  }
  
  @media (max-width: 1024px) {
    grid-template-columns: repeat(3, 300px);
  }
  
  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 300px);
  }
  
  @media (max-width: 480px) {
    grid-template-columns: 300px;
  }
`;

const SellerCard = styled.div`
  width: 300px;
  border-radius: 16px;
  padding: 16px;
  background: linear-gradient(145deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(226, 232, 240, 0.8);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  overflow: hidden;
  
  /* Тонкий блик на поверхности */
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.4),
      transparent
    );
    transition: left 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    z-index: 1;
    pointer-events: none;
  }
  
  &:hover {
    transform: translateY(-6px) scale(1.02);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12), 0 3px 10px rgba(0, 0, 0, 0.08);
    border-color: rgba(139, 92, 246, 0.3);
    background: linear-gradient(145deg, #ffffff 0%, #fafbff 50%, #f3f4ff 100%);
    
    &::before {
      left: 100%;
    }
  }
`;

const SellerAvatar = styled.div`
  width: 300px;
  height: 150px;
  border-radius: 12px;
  background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 2rem;
  font-weight: bold;
  margin-bottom: 16px;
  overflow: hidden;
  position: relative;
  z-index: 2;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const SellerName = styled.h3`
  margin: 0 0 8px 0;
  color: #2d3748;
  font-size: 16px;
  font-weight: bold;
  text-align: left;
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  z-index: 2;
`;

const SellerLocation = styled.div`
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 8px;
  text-align: left;
  width: 100%;
  position: relative;
  z-index: 2;
`;



const SellerStats = styled.div`
  display: flex;
  gap: 16px;
  margin: 8px 0;
  font-size: 12px;
  color: #999999;
  position: relative;
  z-index: 2;
`;

const StatItem = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const StatusBadge = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  
  .status-indicator {
    padding: 4px 12px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  
  .status-open {
    background: #10b981;
    color: white;
  }
  
  .status-closed {
    background: #ef4444;
    color: white;
  }
`;

const Rating = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #999999;
`;

const Stars = styled.div`
  color: #fbbf24;
  font-size: 12px;
`;



const VisitButton = styled.button`
  background: transparent;
  color: #2d3748;
  border: 1px solid #cccccc;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: normal;
  font-size: 14px;
  transition: all 0.3s ease;
  width: 100%;
  margin-top: 16px;
  position: relative;
  z-index: 2;
  
  &:hover {
    background: #cccccc;
    color: #2d3748;
  }
`;

const ClosingSoonBadge = styled.div`
  position: absolute;
  top: 8px;
  right: 8px;
  background: #ef4444;
  color: white;
  padding: 4px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  z-index: 10;
`;

const VerifiedBadge = styled.div`
  background: linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%);
  color: white;
  padding: 6px 10px;
  border-radius: 18px;
  font-size: 10px;
  font-weight: 600;
  text-align: left;
  margin-top: 12px;
  width: fit-content;
  display: inline-block;
  position: relative;
  cursor: help;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 3;
  align-self: flex-start;
  
  /* Современная нежная анимация */
  animation: modernGlow 3s ease-in-out infinite;
  
  &:hover {
    transform: translateY(-3px) scale(1.02);
    box-shadow: 0 8px 25px rgba(139, 92, 246, 0.4);
    filter: brightness(1.1);
    
    &::after {
      opacity: 1;
      visibility: visible;
    }
  }
  
  /* Tooltip с максимальным z-index */
  &::after {
    content: 'Продавец предоставил все документы и прошел проверку';
    position: absolute;
    bottom: 100%;
    left: 0;
    transform: translateY(-10px);
    background: rgba(0, 0, 0, 0.95);
    color: white;
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: normal;
    white-space: nowrap;
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    z-index: 999999;
    pointer-events: none;
    backdrop-filter: blur(8px);
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
  }
  
  /* Стрелочка для tooltip */
  &::before {
    content: '';
    position: absolute;
    bottom: 100%;
    left: 20px;
    transform: translateY(2px);
    border: 6px solid transparent;
    border-top-color: rgba(0, 0, 0, 0.95);
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    z-index: 999999;
  }
  
  &:hover::before {
    opacity: 1;
    visibility: visible;
    transform: translateY(-8px);
  }
  
  @keyframes modernGlow {
    0% {
      box-shadow: 0 2px 8px rgba(139, 92, 246, 0.2);
    }
    50% {
      box-shadow: 0 4px 16px rgba(139, 92, 246, 0.35);
    }
    100% {
      box-shadow: 0 2px 8px rgba(139, 92, 246, 0.2);
    }
  }
`;



const ShowMoreButton = styled.button`
  background: transparent;
  color: #2d3748;
  border: 1px solid #cccccc;
  padding: 12px 24px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: normal;
  font-size: 14px;
  transition: all 0.3s ease;
  margin: 2rem auto;
  display: block;
  
  &:hover {
    background: #cccccc;
    color: #2d3748;
  }
`;

function HomePage() {
  const [sellers, setSellers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSort, setSelectedSort] = useState('recommended');
  const [workingFilterEnabled, setWorkingFilterEnabled] = useState(false);
  const [deliveryFilterEnabled, setDeliveryFilterEnabled] = useState(false);
  const [advertisements, setAdvertisements] = useState([]);

  // Хук для верификации магазина
  const { user } = useAuth();
  const { selectedCity } = useCity();
  const { 
    showVerificationModal, 
    handleCloseModal, 
    handleSkipReminder 
  } = useStoreVerification(user);

  // Функция для расчета рейтинга продавца
  const calculateSellerScore = (seller) => {
    let score = 0;
    
    // Рейтинг и отзывы (0-30 баллов)
    const numericRating = typeof seller.rating === 'number' ? seller.rating : parseFloat(seller.rating) || 0;
    score += numericRating * 3;
    score += Math.min((seller.review_count || 0) * 0.5, 10);
    
    // Популярность (0-25 баллов)
    score += Math.min((seller.view_count || 0) * 0.01, 10);
    score += Math.min((seller.completed_bookings || 0) * 0.5, 10);
    score += Math.min((seller.favorite_count || 0) * 0.2, 5);
    
         // Качество профиля (0-20 баллов)
     if (seller.description) score += 5;
     if (seller.primary_image) score += 5;
     if (seller.products_count > 0) score += 5;
     if (seller.city) score += 5;
    
    // Скорость ответа (0-15 баллов)
    score += Math.min((seller.response_time_avg || 24) * -0.5 + 15, 15);
    
    // Скорость подтверждения (0-10 баллов)
    score += Math.min((seller.confirmation_time_avg || 24) * -0.3 + 10, 10);
    
    return score;
  };

  // Функция для проверки времени до закрытия
  const getTimeUntilClosing = (seller) => {
    if (!seller.schedule) return null;
    
    try {
      const now = new Date();
      const currentDay = now.getDay(); // 0 = воскресенье, 1 = понедельник
      const currentTime = now.getHours() * 60 + now.getMinutes(); // время в минутах
      
      const schedule = JSON.parse(seller.schedule);
      const todaySchedule = schedule[currentDay];
      
      if (!todaySchedule || !todaySchedule.is_open) return null;
      
      const closingTime = todaySchedule.close_time;
      const [hours, minutes] = closingTime.split(':').map(Number);
      const closingMinutes = hours * 60 + minutes;
      
      const timeUntilClosing = closingMinutes - currentTime;
      
      if (timeUntilClosing <= 0) return null; // уже закрыто
      if (timeUntilClosing > 60) return null; // больше часа
      
      if (timeUntilClosing < 1) return "1 минута до закрытия";
      return `${timeUntilClosing} минут до закрытия`;
    } catch (error) {
      console.error('Ошибка при обработке расписания:', error);
      return null;
    }
  };

  // Функция для проверки статуса магазина (открыт/закрыт)
  const isStoreOpen = (seller) => {
    // Проверяем, активен ли продавец
    if (seller.is_active !== 'active') return false;
    
    // Если есть расписание, используем его для определения времени работы
    if (seller.schedule) {
      try {
        const now = new Date();
        const currentDay = now.getDay(); // 0 = воскресенье, 1 = понедельник
        const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
        
        const schedule = JSON.parse(seller.schedule);
        const todaySchedule = schedule[currentDay];
        
        if (!todaySchedule || !todaySchedule.is_open) return false;
        
        const openingTime = todaySchedule.open_time;
        const closingTime = todaySchedule.close_time;
        
        // Сравниваем время как строки
        return currentTime >= openingTime && currentTime <= closingTime;
      } catch (error) {
        console.error('Ошибка при проверке расписания магазина:', error);
        // Если ошибка парсинга расписания, возвращаем статус по is_active
        return seller.is_active === 'active';
      }
    }
    
    // Если расписания нет, возвращаем статус по is_active
    return seller.is_active === 'active';
  };

  // Функция для отображения звездочек
  const renderStars = (rating) => {
    // Преобразуем rating в число
    const numericRating = typeof rating === 'number' ? rating : parseFloat(rating) || 0;
    
    const stars = [];
    const fullStars = Math.floor(numericRating);
    const hasHalfStar = numericRating % 1 !== 0;
    
    // Добавляем полные звезды
    for (let i = 0; i < fullStars; i++) {
      stars.push('★');
    }
    
    // Добавляем половинную звезду
    if (hasHalfStar) {
      stars.push('☆');
    }
    
    // Добавляем пустые звезды
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    for (let i = 0; i < emptyStars; i++) {
      stars.push('☆');
    }
    
    return stars.join('');
  };

     // Функция для фильтрации продавцов по категории (API делает это на сервере)
   const filterSellersByCategory = (sellers, categoryId) => {
     // Если категория не выбрана, возвращаем всех продавцов
     if (!categoryId) return sellers;
     
     // Если категория выбрана, API уже отфильтровал продавцов по категории
     // Возвращаем только тех продавцов, у которых есть товары в выбранной категории
     return sellers.filter(seller => {
       return parseFloat(seller.products_count) > 0;
     });
   };

  // Функция для фильтрации по рабочим магазинам
  const filterSellersByWorkingStatus = (sellers, enabled) => {
    if (!enabled) return sellers;
    
    return sellers.filter(seller => isStoreOpen(seller));
  };

  // Функция для фильтрации магазинов по доставке
  const filterSellersByDelivery = (sellers, enabled) => {
    if (!enabled) return sellers;
    
    // Фильтруем только тех продавцов, у которых есть хотя бы один активный товар с доставкой
    return sellers.filter(seller => seller.has_delivery_products === true);
  };

  // Функция для сортировки продавцов (API делает основную сортировку на сервере)
  const sortSellers = (sellers, sortType) => {
    // API уже отсортировал продавцов на сервере
    // Но можно добавить дополнительную сортировку на фронтенде если нужно
    const sortedSellers = [...sellers];
    
    switch (sortType) {
      case 'rating':
        return sortedSellers.sort((a, b) => {
          const ratingA = typeof a.rating === 'number' ? a.rating : parseFloat(a.rating) || 0;
          const ratingB = typeof b.rating === 'number' ? b.rating : parseFloat(b.rating) || 0;
          return ratingB - ratingA;
        });
      
      case 'newest':
        return sortedSellers.sort((a, b) => {
          // Сортируем по дате создания (новые первыми)
          return new Date(b.created_at) - new Date(a.created_at);
        });
      
      case 'products':
        return sortedSellers.sort((a, b) => {
          // Сортируем по количеству товаров
          const productsA = parseFloat(a.products_count) || 0;
          const productsB = parseFloat(b.products_count) || 0;
          return productsB - productsA;
        });
      
      case 'recommended':
      default:
        // Сортируем по общему рейтингу (score)
        return sortedSellers.sort((a, b) => b.score - a.score);
    }
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/categories');
        const data = await response.json();
        if (data.success) {
          setCategories(data.categories);
        }
      } catch (error) {
        console.error('Ошибка загрузки категорий:', error);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchAdvertisements = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/advertisements');
        const data = await response.json();
        if (data.success) {
          setAdvertisements(data.advertisements || []);
        }
      } catch (error) {
        console.error('Ошибка загрузки реклам:', error);
      }
    };

    fetchAdvertisements();
  }, []);

  useEffect(() => {
    const fetchSellers = async () => {
      try {
        setLoading(true);
        
        // Формируем параметры запроса
        const params = new URLSearchParams();
        if (selectedCategory) {
          params.append('category', selectedCategory);
        }
        if (selectedSort) {
          params.append('sort', selectedSort);
        }
        if (selectedCity) {
          params.append('cityId', selectedCity.id);
        }
        
        // Увеличиваем лимит, чтобы показать больше продавцов на главной странице
        const response = await fetch(`http://localhost:3001/api/seller/list?${params.toString()}&limit=50`);
        const data = await response.json();
        
        if (data.success) {
          // Сортируем продавцов по рейтингу
          const sortedSellers = data.sellers
            .map(seller => ({
              ...seller,
              score: calculateSellerScore(seller)
            }))
            .sort((a, b) => b.score - a.score);
          
          setSellers(sortedSellers);
        } else {
          setError('Ошибка загрузки данных');
        }
      } catch (err) {
        console.error('Ошибка:', err);
        setError('Ошибка сети');
      } finally {
        setLoading(false);
      }
    };

    fetchSellers();
  }, [selectedCategory, selectedSort, selectedCity]); // Добавляем selectedCity в зависимости

  if (loading) {
    return (
      <HomeContainer>
        {/* Слайдер с рекламами */}
        <AdvertisementSlider advertisements={advertisements} />
        
        {/* Карусель верифицированных продавцов */}
        <VerifiedSellersCarousel />
        
        <CategoriesFilter
          onCategoryChange={setSelectedCategory}
          onSortChange={setSelectedSort}
          onWorkingFilterChange={setWorkingFilterEnabled}
          onDeliveryFilterChange={setDeliveryFilterEnabled}
          selectedCategory={selectedCategory}
          selectedSort={selectedSort}
          workingFilterEnabled={workingFilterEnabled}
          deliveryFilterEnabled={deliveryFilterEnabled}
          sellersCount={0}
        />
        <div style={{ padding: '2rem', textAlign: 'center' }}>Загрузка...</div>
      </HomeContainer>
    );
  }

  if (error) {
    return (
      <HomeContainer>
        {/* Слайдер с рекламами */}
        <AdvertisementSlider advertisements={advertisements} />
        
        {/* Карусель верифицированных продавцов */}
        <VerifiedSellersCarousel />
        
        <CategoriesFilter
          onCategoryChange={setSelectedCategory}
          onSortChange={setSelectedSort}
          onWorkingFilterChange={setWorkingFilterEnabled}
          onDeliveryFilterChange={setDeliveryFilterEnabled}
          selectedCategory={selectedCategory}
          selectedSort={selectedSort}
          workingFilterEnabled={workingFilterEnabled}
          deliveryFilterEnabled={deliveryFilterEnabled}
          sellersCount={0}
        />
        <div style={{ padding: '2rem', textAlign: 'center', color: 'red' }}>{error}</div>
      </HomeContainer>
    );
  }

  // Фильтруем и сортируем продавцов
  const filteredSellers = filterSellersByCategory(sellers, selectedCategory);
  const workingFilteredSellers = filterSellersByWorkingStatus(filteredSellers, workingFilterEnabled);
  const deliveryFilteredSellers = filterSellersByDelivery(workingFilteredSellers, deliveryFilterEnabled);
  const sortedSellers = sortSellers(deliveryFilteredSellers, selectedSort);
  
  // Показываем только первые 32 магазина (4x8), если не нажата кнопка "Показать все"
  const displayedSellers = showAll ? sortedSellers : sortedSellers.slice(0, 32);
  const hasMoreSellers = sortedSellers.length > 32;

  return (
    <HomeContainer>
      {/* Слайдер с рекламами */}
      <AdvertisementSlider advertisements={advertisements} />
      
      {/* Карусель верифицированных продавцов */}
      <VerifiedSellersCarousel />
      
      <CategoriesFilter
        onCategoryChange={setSelectedCategory}
        onSortChange={setSelectedSort}
        onWorkingFilterChange={setWorkingFilterEnabled}
        onDeliveryFilterChange={setDeliveryFilterEnabled}
        selectedCategory={selectedCategory}
        selectedSort={selectedSort}
        workingFilterEnabled={workingFilterEnabled}
        deliveryFilterEnabled={deliveryFilterEnabled}
        sellersCount={sortedSellers.length}
      />
      
      {sortedSellers.length > 0 ? (
        <>
          <SellerGrid>
            {displayedSellers.map((seller) => {
              const timeUntilClosing = getTimeUntilClosing(seller);
              const initials = seller.store_name ? seller.store_name.substring(0, 2).toUpperCase() : `${seller.first_name?.[0] || ''}${seller.last_name?.[0] || ''}`;
              const numericRating = typeof seller.rating === 'number' ? seller.rating : parseFloat(seller.rating) || 0;
              
              return (
                <SellerCard 
                  key={seller.id} 
                  onClick={() => window.location.href = `/seller/${seller.id}`}
                >
                  {timeUntilClosing && (
                    <ClosingSoonBadge>{timeUntilClosing}</ClosingSoonBadge>
                  )}

                  
                  <SellerAvatar>
                    {(seller.avatar_url || seller.primary_image) ? (
                      <img 
                        src={seller.avatar_url ? getProductImageUrl(seller.avatar_url) : getBannerUrl(seller.primary_image)} 
                        alt={seller.avatar_url ? `Аватар ${seller.name}` : `Баннер ${seller.store_name || `${seller.first_name} ${seller.last_name}`}`}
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
                      {initials}
                    </div>
                  </SellerAvatar>
                  
                  <SellerName>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {seller.store_name || `${seller.first_name} ${seller.last_name}`}
                    </div>
                    <StatusBadge>
                      <div className={`status-indicator ${
                        isStoreOpen(seller) ? 'status-open' : 'status-closed'
                      }`}>
                        {isStoreOpen(seller) ? 'Открыто' : 'Закрыт'}
                      </div>
                    </StatusBadge>
                  </SellerName>
                  
                  <SellerLocation>
                    📍 {seller.seller_city || seller.city || 'Локация не указана'}
                  </SellerLocation>
                  

                  
                  <SellerStats>
                                          <StatItem>
                        <span>📦 Товары</span>
                        <span>{parseFloat(seller.products_count) || 0}</span>
                      </StatItem>
                      <StatItem>
                        <span>📋 Заказы</span>
                        <span>{parseFloat(seller.completed_orders) || 0}</span>
                      </StatItem>
                                          <StatItem>
                        <span>⭐</span>
                        <Rating>
                          <Stars>{renderStars(parseFloat(seller.rating) || 0)}</Stars>
                          <span>{(parseFloat(seller.rating) || 0).toFixed(1)}</span>
                        </Rating>
                      </StatItem>
                  </SellerStats>
                  

                  
                  <VisitButton 
                    onClick={(e) => {
                      e.stopPropagation();
                      window.location.href = `/seller/${seller.id}`;
                    }}
                  >
                    + Перейти
                  </VisitButton>
                  
                  {seller.store_verified && (
                    <VerifiedBadge>
                      Верифицировано
                    </VerifiedBadge>
                  )}
                </SellerCard>
              );
            })}
          </SellerGrid>
          
          {hasMoreSellers && !showAll && (
            <ShowMoreButton onClick={() => setShowAll(true)}>
              Показать все магазины ({sortedSellers.length})
            </ShowMoreButton>
          )}
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>
            {selectedCategory 
              ? `В категории "${categories.find(cat => cat.id === selectedCategory)?.name}" нет магазинов с товарами`
              : 'Магазины не найдены'
            }
          </h3>
          <p>
            {selectedCategory 
              ? 'Попробуйте выбрать другую категорию или изменить параметры поиска'
              : 'Попробуйте изменить параметры поиска'
            }
          </p>
        </div>
      )}

      {/* Модальное окно верификации магазина */}
      <StoreVerificationModal
        isOpen={showVerificationModal}
        onClose={handleCloseModal}
        sellerName={user?.store_name || `${user?.first_name} ${user?.last_name}`}
        onSkip={handleSkipReminder}
      />
    </HomeContainer>
  );
}

export default HomePage; 