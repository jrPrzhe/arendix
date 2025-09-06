import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { reviewsAPI } from '../utils/api';
import { useAuth } from '../utils/authContext';

const BadgeContainer = styled.div`
  position: relative;
  display: inline-block;
`;

const Badge = styled.div`
  position: absolute;
  top: -8px;
  right: -8px;
  background: #ef4444;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  font-weight: 600;
  min-width: 20px;
  animation: ${props => props.hasNew ? 'pulse 2s infinite' : 'none'};
  z-index: 10;
  
  @keyframes pulse {
    0% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.1);
    }
    100% {
      transform: scale(1);
    }
  }
`;

const RequiredReviewsBadge = React.forwardRef(({ children, className, userRole }, ref) => {
  const [newReviewsCount, setNewReviewsCount] = useState(0);
  const [lastCheckedTime, setLastCheckedTime] = useState(
    localStorage.getItem(`lastCheckedReviews_${userRole}`) || new Date().toISOString()
  );
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadRequiredReviewsCount();
      
      // Обновляем каждые 30 секунд
      const interval = setInterval(loadRequiredReviewsCount, 30000);
      
      return () => clearInterval(interval);
    }
  }, [user, userRole]);

  const loadRequiredReviewsCount = async () => {
    try {
      const response = await reviewsAPI.getRequiredReviews();
      
      if (response.data && response.data.success && response.data.requiredReviews) {
        const requiredReviews = response.data.requiredReviews;
        
        // Проверяем, есть ли новые отзывы с момента последней проверки
        const lastChecked = new Date(lastCheckedTime);
        const newReviews = requiredReviews.filter(review => {
          const completedAt = new Date(review.completed_at);
          return completedAt > lastChecked;
        });
        
        // Если есть любые необходимые отзывы и они появились после последней проверки,
        // или если это первая загрузка и есть отзывы
        if (requiredReviews.length > 0) {
          const currentTime = new Date().toISOString();
          const lastStoredTime = localStorage.getItem(`lastCheckedReviews_${userRole}`);
          
          if (!lastStoredTime || newReviews.length > 0) {
            setNewReviewsCount(requiredReviews.length);
          } else {
            // Если нет новых отзывов, показываем только те, которые еще не просмотрены
            const lastViewedTime = localStorage.getItem(`lastViewedReviews_${userRole}`);
            if (lastViewedTime) {
              const lastViewed = new Date(lastViewedTime);
              const unviewedReviews = requiredReviews.filter(review => {
                const completedAt = new Date(review.completed_at);
                return completedAt > lastViewed;
              });
              setNewReviewsCount(unviewedReviews.length);
            } else {
              setNewReviewsCount(requiredReviews.length);
            }
          }
        } else {
          setNewReviewsCount(0);
        }
      }
    } catch (error) {
      console.error('Ошибка загрузки необходимых отзывов:', error);
    }
  };

  // Функция для пометки отзывов как просмотренные при открытии вкладки
  const markReviewsAsViewed = () => {
    const currentTime = new Date().toISOString();
    localStorage.setItem(`lastViewedReviews_${userRole}`, currentTime);
    localStorage.setItem(`lastCheckedReviews_${userRole}`, currentTime);
    setLastCheckedTime(currentTime);
    setNewReviewsCount(0);
  };

  // Используем useImperativeHandle для предоставления методов родительскому компоненту
  React.useImperativeHandle(ref, () => ({
    markAsViewed: markReviewsAsViewed
  }), []);

  return (
    <BadgeContainer className={className}>
      {children}
      {newReviewsCount > 0 && (
        <Badge hasNew={newReviewsCount > 0}>
          {newReviewsCount > 99 ? '99+' : newReviewsCount}
        </Badge>
      )}
    </BadgeContainer>
  );
});

RequiredReviewsBadge.displayName = 'RequiredReviewsBadge';

export default RequiredReviewsBadge;
