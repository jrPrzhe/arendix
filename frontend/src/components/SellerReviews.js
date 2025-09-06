import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaStar, FaRegStar, FaUser, FaCalendar } from 'react-icons/fa';
import { reviewsAPI } from '../utils/api';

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

const SellerReviews = ({ sellerId }) => {
  console.log('🎯 SellerReviews компонент получил sellerId:', sellerId);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        console.log('🔍 Загружаем отзывы для продавца:', sellerId);
        setLoading(true);
        const response = await reviewsAPI.getUserPublicReviews(sellerId);
        console.log('📡 Ответ API:', response);
        if (response.data && response.data.success) {
          setReviews(response.data.reviews || []);
          console.log('✅ Отзывы загружены:', response.data.reviews);
        } else {
          setError(response.data?.error || 'Ошибка загрузки отзывов');
          console.log('❌ Ошибка API:', response.data);
        }
      } catch (err) {
        console.error('❌ Ошибка загрузки отзывов:', err);
        setError('Ошибка загрузки отзывов');
      } finally {
        setLoading(false);
      }
    };

    if (sellerId) {
      fetchReviews();
    }
  }, [sellerId]);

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

  if (loading) {
    return (
      <ReviewsSection>
        <ReviewsHeader>
          <ReviewsTitle>📝 Отзывы о продавце</ReviewsTitle>
        </ReviewsHeader>
        <div>Загрузка отзывов...</div>
      </ReviewsSection>
    );
  }

  if (error) {
    return (
      <ReviewsSection>
        <ReviewsHeader>
          <ReviewsTitle>📝 Отзывы о продавце</ReviewsTitle>
        </ReviewsHeader>
        <div>Ошибка: {error}</div>
      </ReviewsSection>
    );
  }

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <ReviewsSection>
      <ReviewsHeader>
        <ReviewsTitle>📝 Отзывы о продавце</ReviewsTitle>
        <ReviewsStats>
          <AverageRating>
            {renderStars(Math.round(averageRating))}
            <span>{averageRating}</span>
          </AverageRating>
          <ReviewsCount>{reviews.length} отзывов</ReviewsCount>
        </ReviewsStats>
      </ReviewsHeader>

      {reviews.length === 0 ? (
        <NoReviews>
          <div className="icon">📝</div>
          <div className="title">Пока нет отзывов</div>
          <div className="subtitle">Будьте первым, кто оставит отзыв о продавце</div>
        </NoReviews>
      ) : (
        <ReviewsList>
          {reviews.map((review) => (
            <ReviewCard key={review.id}>
              <ReviewHeader>
                <ReviewerInfo>
                  <ReviewerAvatar>
                    {getInitials(review.reviewer_first_name, review.reviewer_last_name)}
                  </ReviewerAvatar>
                  <ReviewerDetails>
                    <ReviewerName>
                      {review.reviewer_store_name || `${review.reviewer_first_name} ${review.reviewer_last_name}`}
                    </ReviewerName>
                    <ReviewDate>
                      <FaCalendar />
                      {formatDate(review.created_at)}
                    </ReviewDate>
                  </ReviewerDetails>
                </ReviewerInfo>
                <ReviewRating>
                  <OverallRating>
                    {renderStars(review.rating)}
                    <span style={{ fontWeight: '600', marginLeft: '0.5rem' }}>
                      {review.rating}/5
                    </span>
                  </OverallRating>
                </ReviewRating>
              </ReviewHeader>
              
              <DetailedRatings>
                <RatingItem>
                  <span>Пунктуальность:</span>
                  {renderStars(review.punctuality_rating, 3)}
                  <span>{review.punctuality_rating}/3</span>
                </RatingItem>
                <RatingItem>
                  <span>Качество:</span>
                  {renderStars(review.quality_rating, 3)}
                  <span>{review.quality_rating}/3</span>
                </RatingItem>
              </DetailedRatings>
              
              <ReviewComment>{review.comment}</ReviewComment>
            </ReviewCard>
          ))}
        </ReviewsList>
      )}
    </ReviewsSection>
  );
};

export default SellerReviews;
