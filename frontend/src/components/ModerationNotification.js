import React from 'react';
import styled, { css, keyframes } from 'styled-components';

const slideIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const NotificationContainer = styled.div`
  background: ${props => props.type === 'success' ? '#d4edda' : '#f8d7da'};
  color: ${props => props.type === 'success' ? '#155724' : '#721c24'};
  padding: 15px 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  border: 1px solid ${props => props.type === 'success' ? '#c3e6cb' : '#f5c6cb'};
  display: flex;
  align-items: center;
  justify-content: space-between;
  animation: ${css`${slideIn} 0.3s ease-out`};


`;

const NotificationContent = styled.div`
  flex: 1;
`;

const NotificationTitle = styled.div`
  font-weight: 600;
  margin-bottom: 5px;
  font-size: 1rem;
`;

const NotificationMessage = styled.div`
  font-size: 0.9rem;
  opacity: 0.9;
`;

const NotificationIcon = styled.div`
  font-size: 1.5rem;
  margin-right: 15px;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  color: inherit;
  opacity: 0.7;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s;

  &:hover {
    opacity: 1;
    background: rgba(0, 0, 0, 0.1);
  }
`;

const ModerationNotification = ({ 
  product, 
  status, 
  reason, 
  onClose, 
  type = 'info' 
}) => {
  const getNotificationData = () => {
    if (status === 'active') {
      return {
        icon: '✅',
        title: 'Товар одобрен',
        message: `Ваш товар "${product.title}" был одобрен модератором и теперь доступен для аренды.`
      };
    } else if (status === 'inactive') {
      return {
        icon: '❌',
        title: 'Товар отклонен',
        message: `Ваш товар "${product.title}" был отклонен модератором. Причина: ${reason}`
      };
    }
    return {
      icon: 'ℹ️',
      title: 'Информация',
      message: `Статус товара "${product.title}" изменен на ${status}`
    };
  };

  const notificationData = getNotificationData();

  return (
    <NotificationContainer type={type}>
      <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
        <NotificationIcon>{notificationData.icon}</NotificationIcon>
        <NotificationContent>
          <NotificationTitle>{notificationData.title}</NotificationTitle>
          <NotificationMessage>{notificationData.message}</NotificationMessage>
        </NotificationContent>
      </div>
      <CloseButton onClick={onClose}>&times;</CloseButton>
    </NotificationContainer>
  );
};

export default ModerationNotification; 