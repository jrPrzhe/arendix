import React, { useState, useEffect } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { FaBell, FaTimes, FaExclamationTriangle } from 'react-icons/fa';
import { reviewsAPI } from '../utils/api';

const slideIn = keyframes`
  from {
    opacity: 0;
    transform: translateX(100%);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
`;

const NotificationContainer = styled.div`
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 1001;
  max-width: 400px;
`;

const NotificationCard = styled.div`
  background: #fff3cd;
  border: 1px solid #ffeaa7;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  animation: ${css`${slideIn} 0.3s ease-out`};
  

`;

const NotificationHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.5rem;
`;

const NotificationTitle = styled.h4`
  margin: 0;
  color: #856404;
  font-size: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: #856404;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  transition: background-color 0.2s ease;
  
  &:hover {
    background: rgba(133, 100, 4, 0.1);
  }
`;

const NotificationContent = styled.div`
  color: #856404;
  font-size: 0.9rem;
  line-height: 1.4;
`;

const ActionButton = styled.button`
  background: #007bff;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-size: 0.875rem;
  cursor: pointer;
  margin-top: 0.75rem;
  transition: background-color 0.2s ease;
  
  &:hover {
    background: #0056b3;
  }
`;

const ReviewNotification = ({ onShowReviews }) => {
  const [requiredReviews, setRequiredReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    loadRequiredReviews();
    
    // Проверяем каждые 5 минут
    const interval = setInterval(loadRequiredReviews, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  const loadRequiredReviews = async () => {
    try {
      const response = await reviewsAPI.getRequiredReviews();
      
      if (response.data.success) {
        setRequiredReviews(response.data.requiredReviews);
      }
    } catch (error) {
      console.error('Ошибка загрузки необходимых отзывов:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
  };

  const handleShowReviews = () => {
    onShowReviews();
    setDismissed(true);
  };

  if (loading || dismissed || requiredReviews.length === 0) {
    return null;
  }

  return (
    <NotificationContainer>
      <NotificationCard>
        <NotificationHeader>
          <NotificationTitle>
            <FaBell />
            Необходимо оставить отзыв
          </NotificationTitle>
          <CloseButton onClick={handleDismiss}>
            <FaTimes />
          </CloseButton>
        </NotificationHeader>
        
        <NotificationContent>
          У вас есть {requiredReviews.length} завершенных бронирований, 
          для которых необходимо оставить отзыв.
        </NotificationContent>
        
        <ActionButton onClick={handleShowReviews}>
          Показать все
        </ActionButton>
      </NotificationCard>
    </NotificationContainer>
  );
};

export default ReviewNotification;

