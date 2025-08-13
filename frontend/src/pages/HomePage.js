import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import CategoriesFilter from '../components/CategoriesFilter';

const HomeContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  font-family: Arial, Helvetica, sans-serif;
  color: #2d3748;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const Title = styled.h1`
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 2rem;
  color: #2d3748;
`;

const SellerGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
  margin-top: 2rem;
  width: 100%;
  justify-items: start;
  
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
  border-radius: 8px;
  padding: 16px;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  
  &:hover {
    transform: scale(1.02);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    border-color: #cbd5e0;
  }
`;

const SellerAvatar = styled.div`
  width: 300px;
  height: 150px;
  border-radius: 8px;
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
`;



const SellerStats = styled.div`
  display: flex;
  gap: 16px;
  margin: 8px 0;
  font-size: 12px;
  color: #999999;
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
    if (!seller.schedule) return false;
    
    try {
      const now = new Date();
      const currentDay = now.getDay(); // 0 = воскресенье, 1 = понедельник
      const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
      
      const schedule = JSON.parse(seller.schedule);
      const todaySchedule = schedule[currentDay];
      
      if (!todaySchedule || !todaySchedule.is_open) return false;
      
      const openingTime = todaySchedule.open_time;
      const closingTime = todaySchedule.close_time;
      
      // Сравниваем время как строки (как в SellerStorePage)
      return currentTime >= openingTime && currentTime <= closingTime;
    } catch (error) {
      console.error('Ошибка при проверке статуса магазина:', error);
      return false;
    }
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
  }, [selectedCategory, selectedSort]); // Добавляем зависимости

  if (loading) {
    return (
      <HomeContainer>
        <CategoriesFilter
          onCategoryChange={setSelectedCategory}
          onSortChange={setSelectedSort}
          selectedCategory={selectedCategory}
          selectedSort={selectedSort}
          sellersCount={0}
        />
        <div style={{ padding: '2rem', textAlign: 'center' }}>Загрузка...</div>
      </HomeContainer>
    );
  }

  if (error) {
    return (
      <HomeContainer>
        <CategoriesFilter
          onCategoryChange={setSelectedCategory}
          onSortChange={setSelectedSort}
          selectedCategory={selectedCategory}
          selectedSort={selectedSort}
          sellersCount={0}
        />
        <div style={{ padding: '2rem', textAlign: 'center', color: 'red' }}>{error}</div>
      </HomeContainer>
    );
  }

  // Фильтруем и сортируем продавцов
  const filteredSellers = filterSellersByCategory(sellers, selectedCategory);
  const sortedSellers = sortSellers(filteredSellers, selectedSort);
  
  // Показываем только первые 32 магазина (4x8), если не нажата кнопка "Показать все"
  const displayedSellers = showAll ? sortedSellers : sortedSellers.slice(0, 32);
  const hasMoreSellers = sortedSellers.length > 32;

  return (
    <HomeContainer>
      <CategoriesFilter
        onCategoryChange={setSelectedCategory}
        onSortChange={setSelectedSort}
        selectedCategory={selectedCategory}
        selectedSort={selectedSort}
        sellersCount={sortedSellers.length}
      />
      

      
      {sortedSellers.length > 0 ? (
        <>
          <SellerGrid>
            {displayedSellers.map((seller) => {
              const timeUntilClosing = getTimeUntilClosing(seller);
              const initials = `${seller.first_name?.[0] || ''}${seller.last_name?.[0] || ''}`;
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
                      {seller.primary_image ? (
                        <img 
                          src={`http://localhost:3001${seller.primary_image.startsWith('/') ? '' : '/'}${seller.primary_image}`} 
                          alt={`Баннер ${seller.first_name} ${seller.last_name}`}
                          onError={(e) => {
                            console.log('Ошибка загрузки баннера:', e.target.src);
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div style={{ 
                        display: seller.primary_image ? 'none' : 'flex',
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
                    {seller.first_name} {seller.last_name}
                    <StatusBadge>
                      <div className={`status-indicator ${
                        timeUntilClosing ? 'status-soon' : 
                        isStoreOpen(seller) ? 'status-open' : 'status-closed'
                      }`}>
                        {timeUntilClosing ? 'Скоро закроется' : 
                         isStoreOpen(seller) ? 'Открыто' : 'Закрыто'}
                      </div>
                    </StatusBadge>
                  </SellerName>
                  

                  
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
    </HomeContainer>
  );
}

export default HomePage; 