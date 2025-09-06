import React, { useState } from 'react';
import styled from 'styled-components';
import { FaTimes, FaStar, FaRegStar } from 'react-icons/fa';

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
`;

const Modal = styled.div`
  background: white;
  border-radius: 12px;
  max-width: 90vw;
  max-height: 90vh;
  width: 600px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  animation: modalSlideIn 0.3s ease-out;
  display: flex;
  flex-direction: column;

  @keyframes modalSlideIn {
    from {
      opacity: 0;
      transform: translateY(-20px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 2rem;
  border-bottom: 2px solid #f3f4f6;
  background: #f8fafc;
  border-radius: 12px 12px 0 0;
`;

const ModalTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #6b7280;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  transition: all 0.2s ease;
  
  &:hover {
    background: #f3f4f6;
    color: #374151;
  }
`;

const ModalContent = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 2rem;
  max-height: 60vh;
`;

const BookingInfo = styled.div`
  background: #f8fafc;
  padding: 1.5rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  border: 1px solid #e5e7eb;
`;

const ProductTitle = styled.h3`
  font-size: 1.2rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
`;

const BookingDetails = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  font-size: 0.9rem;
  color: #6b7280;
`;

const DetailItem = styled.div`
  display: flex;
  flex-direction: column;
`;

const DetailLabel = styled.span`
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.25rem;
`;

const DetailValue = styled.span`
  color: #6b7280;
`;

const RatingSection = styled.div`
  margin-bottom: 1.5rem;
`;

const RatingTitle = styled.h4`
  font-size: 1.1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 1rem 0;
`;

const RatingRow = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
`;

const RatingLabel = styled.label`
  font-weight: 500;
  color: #374151;
  min-width: 120px;
`;

const StarsContainer = styled.div`
  display: flex;
  gap: 0.25rem;
`;

const StarButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.5rem;
  color: ${props => props.filled ? '#fbbf24' : '#d1d5db'};
  transition: color 0.2s ease;
  
  &:hover {
    color: #fbbf24;
  }
`;

const CommentSection = styled.div`
  margin-bottom: 1.5rem;
`;

const CommentLabel = styled.label`
  display: block;
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
`;

const CommentTextarea = styled.textarea`
  width: 100%;
  min-height: 100px;
  padding: 0.75rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-family: inherit;
  font-size: 1rem;
  resize: vertical;
  transition: border-color 0.2s ease;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
  }
`;

const CommentCounter = styled.div`
  font-size: 0.875rem;
  color: #6b7280;
  margin-top: 0.5rem;
  text-align: right;
`;

const ModalFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1.5rem 2rem;
  border-top: 2px solid #f3f4f6;
  background: #f8fafc;
  border-radius: 0 0 12px 12px;
`;

const SubmitButton = styled.button`
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease;
  
  &:hover {
    background: #2563eb;
  }
  
  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }
`;

const CancelButton = styled.button`
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: #e5e7eb;
    border-color: #9ca3af;
  }
`;

const ReviewModal = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  booking, 
  userRole, 
  loading = false 
}) => {
  const [rating, setRating] = useState(0);
  const [punctualityRating, setPunctualityRating] = useState(0);
  const [qualityRating, setQualityRating] = useState(0);
  const [comment, setComment] = useState('');

  const handleSubmit = () => {
    if (rating === 0) {
      alert('Пожалуйста, поставьте общую оценку');
      return;
    }

    if (punctualityRating === 0) {
      alert('Пожалуйста, поставьте оценку пунктуальности');
      return;
    }

    if (qualityRating === 0) {
      alert('Пожалуйста, поставьте оценку качества');
      return;
    }

    if (!comment.trim() || comment.trim().length < 10) {
      alert('Пожалуйста, оставьте комментарий (минимум 10 символов)');
      return;
    }

    const reviewData = {
      rating,
      punctuality_rating: punctualityRating,
      quality_rating: qualityRating,
      comment: comment.trim()
    };

    onSubmit(reviewData);
  };

  const handleClose = () => {
    setRating(0);
    setPunctualityRating(0);
    setQualityRating(0);
    setComment('');
    onClose();
  };

  const renderStars = (value, onChange, size = '1.5rem', maxStars = 5) => (
    <StarsContainer>
      {Array.from({ length: maxStars }, (_, i) => i + 1).map((star) => (
        <StarButton
          key={star}
          filled={star <= value}
          onClick={() => onChange(star)}
          style={{ fontSize: size }}
        >
          {star <= value ? <FaStar /> : <FaRegStar />}
        </StarButton>
      ))}
    </StarsContainer>
  );

  if (!isOpen || !booking) return null;

  const getReviewTarget = () => {
    if (userRole === 'seller') {
      return `Клиент: ${booking.client_store_name || `${booking.client_first_name} ${booking.client_last_name}`}`;
    } else {
      return `Продавец: ${booking.seller_store_name || `${booking.seller_first_name} ${booking.seller_last_name}`}`;
    }
  };

  return (
    <ModalOverlay onClick={handleClose}>
      <Modal onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>💬 Оставить отзыв</ModalTitle>
          <CloseButton onClick={handleClose}>&times;</CloseButton>
        </ModalHeader>

        <ModalContent>
          <BookingInfo>
            <ProductTitle>{booking.product_title}</ProductTitle>
            <BookingDetails>
              <DetailItem>
                <DetailLabel>О ком отзыв:</DetailLabel>
                <DetailValue>{getReviewTarget()}</DetailValue>
              </DetailItem>
              <DetailItem>
                <DetailLabel>Даты аренды:</DetailLabel>
                <DetailValue>
                  {new Date(booking.start_date).toLocaleDateString('ru-RU')} - {new Date(booking.end_date).toLocaleDateString('ru-RU')}
                </DetailValue>
              </DetailItem>
            </BookingDetails>
          </BookingInfo>

          <RatingSection>
            <RatingTitle>Оценки</RatingTitle>
            
            <RatingRow>
              <RatingLabel>Общая оценка *:</RatingLabel>
              {renderStars(rating, setRating)}
            </RatingRow>

            <RatingRow>
              <RatingLabel>Пунктуальность (1-3):</RatingLabel>
              {renderStars(punctualityRating, setPunctualityRating, '1.2rem', 3)}
            </RatingRow>

            <RatingRow>
              <RatingLabel>Качество (1-3):</RatingLabel>
              {renderStars(qualityRating, setQualityRating, '1.2rem', 3)}
            </RatingRow>
          </RatingSection>

          <CommentSection>
            <CommentLabel>Комментарий * (минимум 10 символов):</CommentLabel>
            <CommentTextarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Поделитесь своими впечатлениями (минимум 10 символов)..."
              maxLength={500}
            />
            <CommentCounter>
              {comment.length}/500 символов {comment.length < 10 && `(минимум 10)`}
            </CommentCounter>
          </CommentSection>
        </ModalContent>

        <ModalFooter>
          <CancelButton onClick={handleClose} disabled={loading}>
            Отмена
          </CancelButton>
          <SubmitButton onClick={handleSubmit} disabled={loading || rating === 0 || punctualityRating === 0 || qualityRating === 0 || comment.trim().length < 10}>
            {loading ? 'Отправка...' : 'Отправить отзыв'}
          </SubmitButton>
        </ModalFooter>
      </Modal>
    </ModalOverlay>
  );
};

export default ReviewModal;
