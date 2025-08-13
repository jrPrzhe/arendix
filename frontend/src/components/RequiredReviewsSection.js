import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaStar, FaRegStar, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';
import { reviewsAPI } from '../utils/api';
import ReviewModal from './ReviewModal';

const Container = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f3f4f6;
`;

const Title = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Badge = styled.span`
  background: #ef4444;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 600;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 2rem;
  color: #6b7280;
`;

const EmptyIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
  color: #d1d5db;
`;

const EmptyText = styled.p`
  font-size: 1.1rem;
  margin: 0;
  color: #6b7280;
`;

const ReviewsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ReviewCard = styled.div`
  background: #f8fafc;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1.5rem;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #3b82f6;
    box-shadow: 0 2px 4px rgba(59, 130, 246, 0.1);
  }
`;

const ReviewHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const ReviewInfo = styled.div`
  flex: 1;
`;

const ProductTitle = styled.h4`
  font-size: 1.1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
`;

const ReviewTarget = styled.div`
  font-size: 0.9rem;
  color: #6b7280;
  margin-bottom: 0.5rem;
`;

const ReviewDates = styled.div`
  font-size: 0.85rem;
  color: #9ca3af;
`;

const ReviewButton = styled.button`
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease;
  white-space: nowrap;
  
  &:hover {
    background: #2563eb;
  }
  
  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  padding: 2rem;
  color: #6b7280;
`;

const ErrorMessage = styled.div`
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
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
          <EmptyText style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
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

