import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaStar, FaRegStar, FaUser, FaCalendar, FaPlus, FaTimes } from 'react-icons/fa';
import { reviewsAPI } from '../utils/api';
import { useAuth } from '../utils/authContext';
import ReviewModal from './ReviewModal';

const ReviewsSection = styled.div`
  margin-top: 3rem;
  padding: 2rem;
  background: white;
  border-radius: 15px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
`;

const ReviewsHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f3f4f6;
`;

const ReviewsTitle = styled.h2`
  font-size: 1.8rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ReviewsStats = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  color: #6b7280;
`;

const AverageRating = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #1f2937;
`;

const Stars = styled.div`
  display: flex;
  gap: 0.25rem;
`;

const Star = styled.span`
  color: ${props => props.filled ? '#fbbf24' : '#d1d5db'};
  font-size: 1.2rem;
`;

const ReviewsCount = styled.span`
  font-size: 0.9rem;
`;

const AddReviewButton = styled.button`
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  &:hover {
    background: #2563eb;
  }
  
  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }
`;

const ReviewsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const ReviewCard = styled.div`
  padding: 1.5rem;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #f9fafb;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #d1d5db;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  }
`;

const ReviewHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const ReviewerInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const ReviewerAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 0.9rem;
`;

const ReviewerDetails = styled.div`
  display: flex;
  flex-direction: column;
`;

const ReviewerName = styled.span`
  font-weight: 600;
  color: #1f2937;
  font-size: 0.95rem;
`;

const ReviewDate = styled.span`
  font-size: 0.8rem;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const ReviewRating = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const OverallRating = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const DetailedRatings = styled.div`
  display: flex;
  gap: 1rem;
  font-size: 0.8rem;
  color: #6b7280;
`;

const RatingItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const ReviewComment = styled.p`
  color: #374151;
  line-height: 1.6;
  margin: 0;
  font-size: 0.95rem;
`;

const NoReviews = styled.div`
  text-align: center;
  padding: 3rem 2rem;
  color: #6b7280;
  
  .icon {
    font-size: 3rem;
    margin-bottom: 1rem;
    opacity: 0.5;
  }
  
  .title {
    font-size: 1.2rem;
    font-weight: 600;
    margin-bottom: 0.5rem;
  }
  
  .subtitle {
    font-size: 0.9rem;
  }
`;

const DialogueCard = styled.div`
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #f9fafb;
  margin-bottom: 1.5rem;
  overflow: hidden;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #d1d5db;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  }
`;

const DialogueHeader = styled.div`
  background: #f3f4f6;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const DialogueInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #6b7280;
  font-size: 0.9rem;
`;

const DialogueDate = styled.span`
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const DialogueContent = styled.div`
  padding: 1.5rem;
`;

const BuyerReview = styled.div`
  background: #fef3c7;
  border: 1px solid #fcd34d;
  border-radius: 8px;
  padding: 1rem;
  position: relative;
  
  &::before {
    content: '👤 Покупатель';
    position: absolute;
    top: -8px;
    left: 12px;
    background: #d97706;
    color: white;
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 0.75rem;
    font-weight: 600;
  }
`;

const ReviewContent = styled.div`
  margin-top: 0.5rem;
`;

const DialogueReviewRating = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
`;

const DialogueReviewComment = styled.p`
  color: #374151;
  line-height: 1.6;
  margin: 0;
  font-size: 0.95rem;
`;

const ProductReviews = ({ productId, productTitle }) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [userBookings, setUserBookings] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        console.log('🔍 Загрузка отзывов для товара:', productId);
        
        // Загружаем отзывы о товаре
        const reviewsResponse = await reviewsAPI.getProductReviews(productId);
        console.log('📡 Ответ API отзывов:', reviewsResponse);
        
        if (reviewsResponse.data && reviewsResponse.data.success) {
          const reviewsData = reviewsResponse.data.reviews || reviewsResponse.data.data || [];
          console.log('✅ Получены отзывы:', reviewsData);
          setReviews(reviewsData);
        } else {
          console.log('⚠️ Нет отзывов или ошибка в ответе:', reviewsResponse);
          setReviews([]);
        }
        
        // Если пользователь авторизован, загружаем его бронирования этого товара
        if (user) {
          console.log('👤 Загрузка бронирований пользователя для товара:', productId);
          const bookingsResponse = await reviewsAPI.getUserProductBookings(productId);
          console.log('📡 Ответ API бронирований:', bookingsResponse);
          
          if (bookingsResponse.data && bookingsResponse.data.success) {
            const bookingsData = bookingsResponse.data.bookings || bookingsResponse.data.data || [];
            console.log('✅ Получены бронирования:', bookingsData);
            setUserBookings(bookingsData);
          } else {
            console.log('⚠️ Нет бронирований или ошибка в ответе:', bookingsResponse);
            setUserBookings([]);
          }
        }
      } catch (err) {
        console.error('❌ Ошибка загрузки данных:', err);
        setError('Ошибка загрузки данных');
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchData();
    }
  }, [productId, user]);

  const renderStars = (rating, maxStars = 5) => {
    return (
      <Stars>
        {Array.from({ length: maxStars }, (_, i) => (
          <Star key={i} filled={i < rating}>
            {i < rating ? <FaStar /> : <FaRegStar />}
          </Star>
        ))}
      </Stars>
    );
  };

  const getInitials = (firstName, lastName) => {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleAddReview = () => {
    // Находим завершенное бронирование этого товара
    const completedBooking = userBookings.find(booking => 
      (booking.status === 'completed' || booking.status === 'finished') && !booking.has_review
    );
    
    console.log('🔍 Поиск завершенного бронирования для отзыва:');
    console.log('   completedBooking:', completedBooking);
    
    if (completedBooking) {
      setSelectedBooking(completedBooking);
      setShowReviewModal(true);
    } else {
      alert('У вас нет завершенных бронирований этого товара для оставления отзыва');
    }
  };

  const handleReviewSubmit = async (reviewData) => {
    try {
      if (!selectedBooking) return;
      
      console.log('📝 Отправка отзыва:', reviewData);
      console.log('   productId:', productId);
      console.log('   bookingId:', selectedBooking.id);
      
      const response = await reviewsAPI.createReviewForProduct(productId, selectedBooking.id, reviewData);
      console.log('📡 Ответ API создания отзыва:', response);
      
      if (response.data && response.data.success) {
        // Обновляем список отзывов
        const newReview = {
          ...response.data.review,
          reviewer_first_name: user.first_name,
          reviewer_last_name: user.last_name,
          created_at: new Date().toISOString()
        };
        console.log('✅ Новый отзыв добавлен:', newReview);
        setReviews(prev => [newReview, ...prev]);
        
        // Закрываем модальное окно
        setShowReviewModal(false);
        setSelectedBooking(null);
        
        alert('Отзыв успешно добавлен!');
      } else {
        alert(response.data?.error || response.error || 'Ошибка при добавлении отзыва');
      }
    } catch (err) {
      console.error('❌ Ошибка при добавлении отзыва:', err);
      alert('Ошибка при добавлении отзыва');
    }
  };

  const canLeaveReview = user && userBookings.some(booking => 
    (booking.status === 'completed' || booking.status === 'finished') && !booking.has_review
  );

  // Группируем отзывы в диалоги (только отзывы покупателей)
  const groupReviewsIntoDialogues = (reviews) => {
    const dialogues = [];
    const processedReviews = new Set();
    
    reviews.forEach((review) => {
      if (processedReviews.has(review.id)) return;
      
      // Определяем роль рецензента
      const reviewerRole = review.reviewer_role || 
                          (review.seller_id ? 'seller' : 'buyer') ||
                          (review.user_id ? 'buyer' : 'seller');
      
      // Пропускаем отзывы продавцов, показываем только покупателей
      if (reviewerRole === 'seller') {
        processedReviews.add(review.id);
        return;
      }
      
      // Ищем связанные отзывы по booking_id (только от покупателей)
      const relatedReviews = reviews.filter(r => 
        r.id !== review.id && 
        !processedReviews.has(r.id) &&
        r.booking_id === review.booking_id &&
        (r.reviewer_role === 'buyer' || 
         (!r.reviewer_role && !r.seller_id && r.user_id))
      );
      
      const dialogue = {
        id: review.id,
        buyerReview: review,  // Только отзыв покупателя
        bookingId: review.booking_id || `review-${review.id}`,
        createdAt: review.created_at
      };
      
      // Если есть связанные отзывы от других покупателей, добавляем их
      relatedReviews.forEach(relatedReview => {
        processedReviews.add(relatedReview.id);
      });
      
      dialogues.push(dialogue);
      processedReviews.add(review.id);
    });
    
    // Сортируем по дате отзыва покупателя
    return dialogues.sort((a, b) => {
      const aDate = new Date(a.buyerReview.created_at);
      const bDate = new Date(b.buyerReview.created_at);
      return bDate - aDate;
    });
  };

  const reviewDialogues = groupReviewsIntoDialogues(reviews);

  console.log('🔍 Проверка canLeaveReview:');
  console.log('   user:', user);
  console.log('   userBookings:', userBookings);
  console.log('   completedBookings:', userBookings.filter(b => b.status === 'completed' || b.status === 'finished'));
  console.log('   canLeaveReview:', canLeaveReview);
  console.log('   reviewDialogues:', reviewDialogues);

  if (loading) {
    return (
      <ReviewsSection>
        <ReviewsHeader>
          <ReviewsTitle>📝 Отзывы о товаре</ReviewsTitle>
        </ReviewsHeader>
        <div>Загрузка отзывов...</div>
      </ReviewsSection>
    );
  }

  if (error) {
    return (
      <ReviewsSection>
        <ReviewsHeader>
          <ReviewsTitle>📝 Отзывы о товаре</ReviewsTitle>
        </ReviewsHeader>
        <div>Ошибка: {error}</div>
      </ReviewsSection>
    );
  }

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : 0;

  console.log('🎯 Рендер компонента ProductReviews:');
  console.log('   productId:', productId);
  console.log('   reviews:', reviews);
  console.log('   averageRating:', averageRating);
  console.log('   userBookings:', userBookings);
  console.log('   canLeaveReview:', canLeaveReview);

  return (
    <>
      <ReviewsSection>
        <ReviewsHeader>
          <ReviewsTitle>📝 Отзывы о товаре</ReviewsTitle>
          <ReviewsStats>
            <AverageRating>
              {renderStars(Math.round(averageRating))}
              <span>{averageRating}</span>
            </AverageRating>
            <ReviewsCount>{reviews.length} отзывов</ReviewsCount>
            {canLeaveReview && (
              <AddReviewButton onClick={handleAddReview}>
                <FaPlus />
                Оставить отзыв
              </AddReviewButton>
            )}
          </ReviewsStats>
        </ReviewsHeader>

        {reviewDialogues.length === 0 ? (
          <NoReviews>
            <div className="icon">📝</div>
            <div className="title">Пока нет отзывов</div>
            <div className="subtitle">Будьте первым, кто оставит отзыв об этом товаре</div>
          </NoReviews>
        ) : (
          <ReviewsList>
            {reviewDialogues.map((dialogue) => (
              <DialogueCard key={dialogue.id}>
                <DialogueContent>
                  {/* Отзыв покупателя */}
                  <BuyerReview>
                    <ReviewContent>
                      <DialogueReviewRating>
                        <OverallRating>
                          {renderStars(dialogue.buyerReview.rating)}
                          <span style={{ fontWeight: '600', marginLeft: '0.5rem' }}>
                            {dialogue.buyerReview.rating}/5
                          </span>
                        </OverallRating>
                      </DialogueReviewRating>
                      
                      <DetailedRatings>
                        <RatingItem>
                          <span>Пунктуальность:</span>
                          {renderStars(dialogue.buyerReview.punctuality_rating, 3)}
                          <span>{dialogue.buyerReview.punctuality_rating}/3</span>
                        </RatingItem>
                        <RatingItem>
                          <span>Качество:</span>
                          {renderStars(dialogue.buyerReview.quality_rating, 3)}
                          <span>{dialogue.buyerReview.quality_rating}/3</span>
                        </RatingItem>
                      </DetailedRatings>
                      
                      <DialogueReviewComment>{dialogue.buyerReview.comment}</DialogueReviewComment>
                    </ReviewContent>
                  </BuyerReview>
                </DialogueContent>
              </DialogueCard>
            ))}
          </ReviewsList>
        )}
      </ReviewsSection>

      {showReviewModal && selectedBooking && (
        <ReviewModal
          isOpen={showReviewModal}
          onClose={() => {
            setShowReviewModal(false);
            setSelectedBooking(null);
          }}
          onSubmit={handleReviewSubmit}
          booking={selectedBooking}
          userRole={user.role}
          loading={false}
        />
      )}
    </>
  );
};

export default ProductReviews;
