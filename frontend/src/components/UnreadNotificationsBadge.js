import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { notificationsAPI } from '../utils/api';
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

const UnreadNotificationsBadge = ({ children, className }) => {
  const [unreadCount, setUnreadCount] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadUnreadCount();
      
      // Обновляем каждые 30 секунд
      const interval = setInterval(loadUnreadCount, 30000);
      
      return () => clearInterval(interval);
    }
  }, [user]);

  const loadUnreadCount = async () => {
    try {
      const response = await notificationsAPI.getUnreadCount();
      if (response.data.unread_count !== undefined) {
        setUnreadCount(response.data.unread_count);
      }
    } catch (error) {
      console.error('Ошибка загрузки количества непрочитанных уведомлений:', error);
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

export default UnreadNotificationsBadge;