import React from 'react';
import styled from 'styled-components';
import { FaTimes, FaMapMarkerAlt, FaStar, FaPhone, FaEnvelope } from 'react-icons/fa';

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
  z-index: 20000;
`;

const ModalContent = styled.div`
  background: linear-gradient(135deg, #2C2F36 0%, #1E2025 100%);
  border-radius: 16px;
  padding: 24px;
  width: 400px;
  max-width: 90vw;
  max-height: 80vh;
  overflow-y: auto;
  position: relative;
  border: 1px solid #3A3C41;
  color: #FFFFFF;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 16px;
  right: 16px;
  background: none;
  border: none;
  color: #B0B6BB;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.2s ease;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: #3A3C41;
    color: #FFFFFF;
  }
`;

const SellerAvatar = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #0088CC;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 1.5rem;
  margin: 0 auto 16px;
`;

const SellerName = styled.h4`
  margin: 0 0 8px 0;
  color: #FFFFFF;
  font-size: 1.25rem;
  font-weight: 600;
  text-align: center;
`;

const SellerLocation = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #B0B6BB;
  font-size: 0.9rem;
  margin-bottom: 16px;

  .icon {
    color: #0088CC;
  }
`;

const SellerRating = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 16px;
  color: #B0B6BB;
  font-size: 0.9rem;

  .stars {
    color: #FFD700;
  }
`;

const SellerStats = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 20px;
`;

const StatItem = styled.div`
  text-align: center;
  padding: 16px;
  background: #3A3C41;
  border-radius: 8px;

  .number {
    font-size: 1.5rem;
    font-weight: 700;
    color: #0088CC;
    margin-bottom: 4px;
  }

  .label {
    color: #B0B6BB;
    font-size: 0.8rem;
  }
`;

const ContactInfo = styled.div`
  margin-bottom: 20px;
`;

const ContactItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  color: #B0B6BB;
  font-size: 0.9rem;

  .icon {
    color: #0088CC;
    width: 16px;
  }
`;



const getInitials = (firstName, lastName) => {
  return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
};

const renderStars = (rating) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;

  for (let i = 0; i < fullStars; i++) {
    stars.push(<FaStar key={i} />);
  }

  if (hasHalfStar) {
    stars.push(<FaStar key="half" style={{ opacity: 0.5 }} />);
  }

  return stars.length > 0 ? stars : <span>Нет оценок</span>;
};

const SellerProfileModal = ({ seller, onClose }) => {

  return (
    <ModalOverlay onClick={onClose}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <CloseButton onClick={onClose}>
          <FaTimes />
        </CloseButton>
        
        <SellerAvatar>
          {getInitials(seller.first_name, seller.last_name)}
        </SellerAvatar>
        
        <SellerName>
          {seller.store_name || `${seller.first_name} ${seller.last_name}`}
        </SellerName>
        
        {seller.address && (
          <SellerLocation>
            <FaMapMarkerAlt className="icon" />
            {seller.address}
          </SellerLocation>
        )}
        
        <SellerRating>
          <div className="stars">{renderStars(seller.rating)}</div>
          <span>({seller.totalReviews})</span>
        </SellerRating>
        
        <SellerStats>
          <StatItem>
            <div className="number">{seller.totalProducts || 0}</div>
            <div className="label">Продуктов</div>
          </StatItem>
          <StatItem>
            <div className="number">{seller.totalOrders || 0}</div>
            <div className="label">Заказов</div>
          </StatItem>
        </SellerStats>
        
        <ContactInfo>
          {seller.phone && (
            <ContactItem>
              <FaPhone className="icon" />
              {seller.phone}
            </ContactItem>
          )}
          {seller.email && (
            <ContactItem>
              <FaEnvelope className="icon" />
              {seller.email}
            </ContactItem>
          )}
        </ContactInfo>
      </ModalContent>
    </ModalOverlay>
  );
};

export default SellerProfileModal;
