import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaStar, FaRegStar, FaExclamationTriangle, FaCheckCircle, FaPencilAlt } from 'react-icons/fa';
import { reviewsAPI } from '../utils/api';
import ReviewModal from './ReviewModal';
import { useTheme } from '../utils/themeContext';

const Container = styled.div`
  background: var(--bg-card);
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-primary);
  transition: all 0.3s ease;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-primary);
`;

const Title = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Badge = styled.span`
  background: #ff4d4d;
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  display: inline-block;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 48px 24px;
  color: var(--text-secondary);
`;

const EmptyIcon = styled.div`
  font-size: 48px;
  margin-bottom: 16px;
  color: var(--text-muted);
`;

const EmptyText = styled.p`
  font-size: 16px;
  margin: 0;
  color: var(--text-secondary);
  
  &.subtitle {
    font-size: 14px;
    margin-top: 8px;
    color: var(--text-muted);
  }
`;

const ReviewsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const ReviewCard = styled.div`
  background: var(--bg-secondary);
  border: 1px solid var(--border-secondary);
  border-radius: 12px;
  padding: 24px;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: var(--accent-primary);
    box-shadow: var(--shadow-md);
    transform: translateY(-2px);
  }
  
  &:last-child {
    border-bottom: 1px solid var(--border-secondary);
  }
`;

const ReviewHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
`;

const ReviewInfo = styled.div`
  flex: 1;
`;

const ProductTitle = styled.h4`
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
  margin: 0 0 8px 0;
`;

const ReviewTarget = styled.div`
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 8px;
`;

const ReviewDates = styled.div`
  font-size: 12px;
  color: var(--text-muted);
`;

const ReviewButton = styled.button`
  background: #7b1fa2;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 8px;
  
  &:hover {
    background: #6a1b9a;
    transform: translateY(-1px);
    box-shadow: var(--shadow-md);
  }
  
  &:active {
    transform: translateY(0);
  }
  
  &:disabled {
    background: var(--text-muted);
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  padding: 48px 24px;
  color: var(--text-secondary);
  font-size: 16px;
`;

const ErrorMessage = styled.div`
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
`;

const RequiredReviewsSection = ({ userRole }) => {
  const [requiredReviews, setRequiredReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reviewModal, setReviewModal] = useState({
    isOpen: false,
    booking: null
  });
  const [submittingReview, setSubmittingReview] = useState(false);
  const { isDark } = useTheme();

  useEffect(() => {
    loadRequiredReviews();
  }, [userRole]);

  const loadRequiredReviews = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await reviewsAPI.getRequiredReviews();
      
      if (response.data.success) {
        setRequiredReviews(response.data.requiredReviews);
      } else {
        setError('Ошибка загрузки необходимых отзывов');
      }
    } catch (error) {
      console.error('Ошибка загрузки необходимых отзывов:', error);
      setError('Не удалось загрузить необходимые отзывы');
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmit = async (reviewData) => {
    if (!reviewModal.booking) return;

    try {
      setSubmittingReview(true);
      
      const response = await reviewsAPI.createReviewForBooking(
        reviewModal.booking.booking_id,
        reviewData
      );
      
      if (response.data.success) {
        // Обновляем список необходимых отзывов
        await loadRequiredReviews();
        
        // Закрываем модальное окно
        setReviewModal({ isOpen: false, booking: null });
        
        // Показываем уведомление об успехе
        alert('Отзыв успешно отправлен!');
      } else {
        throw new Error(response.data.error || 'Ошибка отправки отзыва');
      }
    } catch (error) {
      console.error('Ошибка отправки отзыва:', error);
      alert('Ошибка отправки отзыва: ' + error.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  const openReviewModal = (booking) => {
    setReviewModal({ isOpen: true, booking });
  };

  const closeReviewModal = () => {
    setReviewModal({ isOpen: false, booking: null });
  };

  const getReviewTargetName = (review) => {
    if (userRole === 'seller') {
      return `${review.client_first_name} ${review.client_last_name}`;
    } else {
      return `${review.seller_first_name} ${review.seller_last_name}`;
    }
  };

  const getReviewTargetRole = () => {
    return userRole === 'seller' ? 'клиента' : 'продавца';
  };

  if (loading) {
    return (
      <Container>
        <Header>
          <Title>📝 Необходимые отзывы</Title>
        </Header>
        <LoadingSpinner>Загрузка...</LoadingSpinner>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <Header>
          <Title>📝 Необходимые отзывы</Title>
        </Header>
        <ErrorMessage>
          <FaExclamationTriangle />
          {error}
        </ErrorMessage>
      </Container>
    );
  }

  if (requiredReviews.length === 0) {
    return (
      <Container>
        <Header>
          <Title>📝 Необходимые отзывы</Title>
        </Header>
        <EmptyState>
          <EmptyIcon>✅</EmptyIcon>
          <EmptyText>Все отзывы оставлены!</EmptyText>
          <EmptyText className="subtitle">
            У вас нет незавершенных отзывов
          </EmptyText>
        </EmptyState>
      </Container>
    );
  }

  return (
    <>
      <Container>
        <Header>
          <Title>
            📝 Необходимые отзывы
            <Badge>{requiredReviews.length}</Badge>
          </Title>
        </Header>

        <ReviewsList>
          {requiredReviews.map((review) => (
            <ReviewCard key={review.booking_id}>
              <ReviewHeader>
                <ReviewInfo>
                  <ProductTitle>{review.product_title}</ProductTitle>
                  <ReviewTarget>
                    О {getReviewTargetRole()}: {getReviewTargetName(review)}
                  </ReviewTarget>
                  <ReviewDates>
                    Завершено: {new Date(review.completed_at).toLocaleDateString('ru-RU')}
                  </ReviewDates>
                </ReviewInfo>
                <ReviewButton onClick={() => openReviewModal(review)}>
                  <FaPencilAlt />
                  Оставить отзыв
                </ReviewButton>
              </ReviewHeader>
            </ReviewCard>
          ))}
        </ReviewsList>
      </Container>

      <ReviewModal
        isOpen={reviewModal.isOpen}
        onClose={closeReviewModal}
        onSubmit={handleReviewSubmit}
        booking={reviewModal.booking}
        userRole={userRole}
        loading={submittingReview}
      />
    </>
  );
};

export default RequiredReviewsSection;

