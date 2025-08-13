import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { messagesAPI } from '../utils/api';

const BadgeContainer = styled.div`
  position: relative;
  display: inline-block;
`;

const Badge = styled.div`
  position: absolute;
  top: -8px;
  right: -8px;
  background: #e74c3c;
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

const UnreadMessagesBadge = ({ children, className }) => {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    loadUnreadCount();
    
    // Обновляем каждые 30 секунд
    const interval = setInterval(loadUnreadCount, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const loadUnreadCount = async () => {
    try {
      const response = await messagesAPI.getUnreadCount();
      if (response.data.success) {
        setUnreadCount(response.data.unread_count);
      }
    } catch (error) {
      console.error('Ошибка загрузки количества непрочитанных сообщений:', error);
    }
  };

  return (
    <BadgeContainer className={className}>
      {children}
      {unreadCount > 0 && (
        <Badge hasNew={unreadCount > 0}>
          {unreadCount > 99 ? '99+' : unreadCount}
        </Badge>
      )}
    </BadgeContainer>
  );
};

export default UnreadMessagesBadge; 