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
  z-index: 10;
  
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

const BookingUpdatesBadge = React.forwardRef(({ children, className, userRole }, ref) => {
  const [unreadCount, setUnreadCount] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadBookingUpdatesCount();
      
      // Обновляем каждые 30 секунд
      const interval = setInterval(loadBookingUpdatesCount, 30000);
      
      return () => clearInterval(interval);
    }
  }, [user, userRole]);

  const loadBookingUpdatesCount = async () => {
    try {
      // Получаем уведомления с фильтром по типу "booking_status_changed"
      const response = await notificationsAPI.getNotifications(1, 100);
      
      if (response.data && response.data.notifications) {
        // Фильтруем непрочитанные уведомления об изменениях статуса бронирований
        const bookingUpdates = response.data.notifications.filter(notification => 
          !notification.is_read && 
          (notification.type === 'booking_status_changed' || 
           notification.type === 'booking_updated' ||
           notification.type === 'booking_confirmed' ||
           notification.type === 'booking_rejected' ||
           notification.type === 'booking_cancelled')
        );
        
        setUnreadCount(bookingUpdates.length);
      }
    } catch (error) {
      console.error('Ошибка загрузки обновлений бронирований:', error);
    }
  };

  // Функция для пометки уведомлений как прочитанные при открытии вкладки
  const markBookingNotificationsAsRead = async () => {
    try {
      const response = await notificationsAPI.getNotifications(1, 100);
      
      if (response.data && response.data.notifications) {
        const bookingUpdates = response.data.notifications.filter(notification => 
          !notification.is_read && 
          (notification.type === 'booking_status_changed' || 
           notification.type === 'booking_updated' ||
           notification.type === 'booking_confirmed' ||
           notification.type === 'booking_rejected' ||
           notification.type === 'booking_cancelled')
        );
        
        // Помечаем все уведомления о бронированиях как прочитанные
        await Promise.all(
          bookingUpdates.map(notification => 
            notificationsAPI.markAsRead(notification.id)
          )
        );
        
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Ошибка при пометке уведомлений как прочитанные:', error);
    }
  };

  // Используем useImperativeHandle для предоставления методов родительскому компоненту
  React.useImperativeHandle(ref, () => ({
    markAsRead: markBookingNotificationsAsRead
  }), []);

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
});

BookingUpdatesBadge.displayName = 'BookingUpdatesBadge';

export default BookingUpdatesBadge;
