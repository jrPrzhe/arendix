import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FaBell, FaArrowLeft, FaTrash, FaCheck, FaTimes, FaChevronDown, FaChevronUp, FaEye } from 'react-icons/fa';
import { useAuth } from '../utils/authContext';
import { notificationsAPI, apiUtils } from '../utils/api';

const NotificationsContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
`;

const NotificationsHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const BackButton = styled.button`
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
  transition: color 0.3s ease;
  
  &:hover {
    color: #2563eb;
  }
`;

const NotificationsTitle = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
`;

const ClearButton = styled.button`
  background: #ef4444;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  &:hover {
    background: #dc2626;
  }
`;

const NotificationsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const NotificationCard = styled(motion.div)`
  background: white;
  border-radius: 12px;
  margin-bottom: 1rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border: 1px solid #e1e5e9;
  transition: all 0.3s ease;
  overflow: hidden;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  }
`;

const NotificationCompact = styled.div`
  padding: 1rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  background: ${props => props.isRead ? '#fff' : '#f8f9ff'};
  
  &:hover {
    background: #f8f9fa;
  }
`;

const NotificationContent = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
`;

const StatusIndicator = styled.div`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: ${props => props.color || '#3b82f6'};
  flex-shrink: 0;
`;

const NotificationInfo = styled.div`
  flex: 1;
`;

const NotificationNumber = styled.span`
  font-size: 0.875rem;
  color: #6b7280;
  font-weight: 500;
  
  .unread-badge {
    margin-left: 0.5rem;
    color: #ef4444;
    font-weight: bold;
    background: #fef2f2;
    padding: 0.125rem 0.5rem;
    border-radius: 12px;
    font-size: 0.75rem;
  }
`;

const NotificationStatus = styled.span`
  font-size: 0.875rem;
  color: #1f2937;
  font-weight: 600;
  margin: 0 0.5rem;
`;

const NotificationDate = styled.span`
  font-size: 0.875rem;
  color: #6b7280;
`;

const GroupInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.25rem;
  font-size: 0.75rem;
  color: #6b7280;
`;

const GroupBadge = styled.span`
  background: #f3f4f6;
  color: #374151;
  padding: 0.125rem 0.5rem;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 500;
`;

const ExpandButton = styled.button`
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 4px;
  transition: all 0.2s;
  
  &:hover {
    background: #f3f4f6;
    color: #374151;
  }
`;

const NotificationDetails = styled(motion.div)`
  padding: 1.5rem;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
`;

const DetailSection = styled.div`
  margin-bottom: 1.5rem;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const DetailTitle = styled.h4`
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
`;

const DetailRow = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.25rem;
  font-size: 0.875rem;
`;

const DetailLabel = styled.span`
  color: #6b7280;
`;

const DetailValue = styled.span`
  color: #1f2937;
  font-weight: 500;
`;

const DetailMessage = styled.p`
  color: #374151;
  line-height: 1.5;
  margin: 0.5rem 0;
  font-size: 0.875rem;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;
`;

const HistorySection = styled.div`
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e5e7eb;
`;

const HistoryTitle = styled.h4`
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
`;

const HistoryItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid #f3f4f6;
  font-size: 0.875rem;
  
  &:last-child {
    border-bottom: none;
  }
`;

const HistoryDate = styled.span`
  color: #6b7280;
  min-width: 120px;
`;

const HistoryStatus = styled.span`
  color: #1f2937;
  font-weight: 500;
  min-width: 120px;
`;

const HistoryDescription = styled.span`
  color: #374151;
  flex: 1;
`;

const ActionButton = styled.button`
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  &.primary {
    background: #2563eb;
    color: white;
    
    &:hover {
      background: #1d4ed8;
    }
  }
  
  &.success {
    background: #10b981;
    color: white;
    
    &:hover {
      background: #059669;
    }
  }
  
  &.danger {
    background: #ef4444;
    color: white;
    
    &:hover {
      background: #dc2626;
    }
  }
  
  &.secondary {
    background: #f3f4f6;
    color: #374151;
    
    &:hover {
      background: #e5e7eb;
    }
  }
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;
  font-size: 1rem;
  color: #6b7280;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: #6b7280;
`;

const EmptyStateIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 1rem;
`;

const EmptyStateTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
`;

const EmptyStateText = styled.p`
  margin-bottom: 2rem;
`;

function NotificationsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedNotifications, setExpandedNotifications] = useState(new Set());
  const [notificationHistories, setNotificationHistories] = useState({});

  // Загрузка уведомлений
  useEffect(() => {
    if (user) {
      loadNotifications();
    }
  }, [user]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const response = await notificationsAPI.getNotifications();
      setNotifications(response.data.notifications);
    } catch (err) {
      setError(apiUtils.handleError(err));
    } finally {
      setLoading(false);
    }
  };

  // Группировка уведомлений по booking_id
  const groupedNotifications = notifications.reduce((groups, notification) => {
    const key = notification.booking_id || `single_${notification.id}`;
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(notification);
    return groups;
  }, {});

  // Проверяем, есть ли одиночные уведомления
  const hasSingleNotifications = Object.keys(groupedNotifications).some(key => key.startsWith('single_'));

  // Получение основного уведомления для группы (самое новое или непрочитанное)
  const getMainNotification = (notificationGroup) => {
    // Сначала ищем непрочитанные
    const unread = notificationGroup.find(n => !n.is_read);
    if (unread) return unread;
    
    // Если нет непрочитанных, берем самое новое
    return notificationGroup.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
  };

  // Получение количества непрочитанных в группе
  const getUnreadCountInGroup = (notificationGroup) => {
    return notificationGroup.filter(n => !n.is_read).length;
  };

  // Получение всех статусов в группе
  const getAllStatusesInGroup = (notificationGroup) => {
    return notificationGroup
      .map(n => ({
        type: n.type,
        created_at: n.created_at,
        color_hex: n.color_hex,
        title: n.message
      }))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)); // Сортируем по дате (новые сверху)
  };

  const toggleNotificationExpansion = async (bookingId) => {
    const newExpanded = new Set(expandedNotifications);
    
    if (newExpanded.has(bookingId)) {
      newExpanded.delete(bookingId);
    } else {
      newExpanded.add(bookingId);
      
      // Загружаем историю, если еще не загружена
      if (bookingId && !notificationHistories[bookingId]) {
        try {
          const response = await notificationsAPI.getBookingHistory(bookingId);
          setNotificationHistories(prev => ({
            ...prev,
            [bookingId]: response.data.history
          }));
        } catch (err) {
          console.error('Error loading notification history:', err);
        }
      }
    }
    
    setExpandedNotifications(newExpanded);
  };

  const markAsRead = async (notificationId) => {
    try {
      await notificationsAPI.markAsRead(notificationId);
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, is_read: true, read_at: new Date().toISOString() }
            : notification
        )
      );
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      await notificationsAPI.deleteNotification(notificationId);
      setNotifications(prev => 
        prev.filter(notification => notification.id !== notificationId)
      );
    } catch (err) {
      console.error('Error deleting notification:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationsAPI.markAllAsRead();
      setNotifications(prev =>
        prev.map(notification => ({
          ...notification,
          is_read: true,
          read_at: new Date().toISOString()
        }))
      );
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 60) {
      return `${minutes} мин назад`;
    } else if (hours < 24) {
      return `${hours} ч назад`;
    } else {
      return `${days} дн назад`;
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusText = (type) => {
    const statusMap = {
      'draft': 'Черновик создан',
      'pending': 'Запрос на аренду отправлен',
      'rejected': 'Бронирование отклонено',
      'confirmed': 'Бронирование подтверждено',
      'paid': 'Оплата получена',
      'ready': 'Товар готов к передаче',
      'in_progress': 'Декор передан',
      'completed': 'Декор возвращён',
      'cancelled': 'Бронирование отменено'
    };
    return statusMap[type] || type;
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  if (!user) {
    return <LoadingSpinner>Загрузка...</LoadingSpinner>;
  }

  if (loading) {
    return <LoadingSpinner>Загрузка уведомлений...</LoadingSpinner>;
  }

  if (error) {
    return (
      <NotificationsContainer>
        <div style={{ textAlign: 'center', color: '#ef4444', padding: '2rem' }}>
          Ошибка загрузки уведомлений: {error}
        </div>
      </NotificationsContainer>
    );
  }

  return (
    <NotificationsContainer>
      <NotificationsHeader>
        <HeaderLeft>
          <BackButton onClick={() => navigate('/')}>
            <FaArrowLeft />
            Назад
          </BackButton>
          <NotificationsTitle>
            Уведомления {unreadCount > 0 && `(${unreadCount})`}
          </NotificationsTitle>
        </HeaderLeft>
        
        {notifications.length > 0 && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {unreadCount > 0 && (
              <ActionButton className="success" onClick={markAllAsRead}>
                <FaCheck />
                Отметить все как прочитанные
              </ActionButton>
            )}
          </div>
        )}
      </NotificationsHeader>

      {Object.keys(groupedNotifications).length > 0 ? (
        <NotificationsList>
          {/* Групповые уведомления по заказам */}
          {Object.entries(groupedNotifications)
            .filter(([key]) => !key.startsWith('single_'))
            .length > 0 && (
            <>
              <div style={{ 
                marginBottom: '1rem', 
                padding: '0.5rem 1rem', 
                background: '#f8fafc', 
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                fontSize: '0.875rem',
                fontWeight: '600',
                color: '#475569'
              }}>
                📋 Уведомления по заказам
              </div>
              {Object.entries(groupedNotifications)
                .filter(([key]) => !key.startsWith('single_'))
                .map(([bookingId, notificationGroup]) => {
            const mainNotification = getMainNotification(notificationGroup);
            const unreadCountInGroup = getUnreadCountInGroup(notificationGroup);
            const allStatuses = getAllStatusesInGroup(notificationGroup);
            const isExpanded = expandedNotifications.has(bookingId);
            
            return (
              <NotificationCard
                key={bookingId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <NotificationCompact 
                  isRead={mainNotification.is_read}
                  onClick={() => toggleNotificationExpansion(bookingId)}
                >
                  <NotificationContent>
                    <StatusIndicator color={mainNotification.color_hex} />
                    <NotificationInfo>
                      <NotificationNumber>
                        {mainNotification.booking_number 
                          ? `Заказ №${mainNotification.booking_number}` 
                          : `Уведомление №${mainNotification.id.slice(0, 8)}`
                        }
                        {unreadCountInGroup > 1 && (
                          <span className="unread-badge">
                            ({unreadCountInGroup} новых)
                          </span>
                        )}
                      </NotificationNumber>
                      <NotificationStatus>
                        Текущий статус: "{getStatusText(mainNotification.type)}"
                      </NotificationStatus>
                      <NotificationDate>
                        Последнее обновление: {formatDateTime(mainNotification.created_at)}
                      </NotificationDate>
                      {notificationGroup.length > 1 && (
                        <GroupInfo>
                          <GroupBadge>
                            {notificationGroup.length} уведомлений
                          </GroupBadge>
                          {unreadCountInGroup > 0 && (
                            <GroupBadge style={{ background: '#fef2f2', color: '#ef4444' }}>
                              {unreadCountInGroup} непрочитанных
                            </GroupBadge>
                          )}
                        </GroupInfo>
                      )}
                    </NotificationInfo>
                  </NotificationContent>
                  <ExpandButton>
                    {isExpanded ? (
                      <>Свернуть <FaChevronUp /></>
                    ) : (
                      <>Подробнее <FaChevronDown /></>
                    )}
                  </ExpandButton>
                </NotificationCompact>

                <AnimatePresence>
                  {isExpanded && (
                    <NotificationDetails
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <DetailSection>
                        <DetailTitle>Основная информация</DetailTitle>
                        {mainNotification.booking_number && (
                          <DetailRow>
                            <DetailLabel>Номер заказа:</DetailLabel>
                            <DetailValue>№{mainNotification.booking_number}</DetailValue>
                          </DetailRow>
                        )}
                        {mainNotification.seller_name && (
                          <DetailRow>
                            <DetailLabel>Продавец:</DetailLabel>
                            <DetailValue>{mainNotification.seller_name}</DetailValue>
                          </DetailRow>
                        )}
                        {mainNotification.product_title && (
                          <DetailRow>
                            <DetailLabel>Товар:</DetailLabel>
                            <DetailValue>{mainNotification.product_title}</DetailValue>
                          </DetailRow>
                        )}
                        <DetailMessage>{mainNotification.message}</DetailMessage>
                      </DetailSection>

                      <ActionButtons>
                        {mainNotification.booking_id && (
                          <ActionButton 
                            className="primary"
                            onClick={() => navigate(`/bookings/${mainNotification.booking_id}`)}
                          >
                            <FaEye />
                            Перейти к заказу
                          </ActionButton>
                        )}
                        {unreadCountInGroup > 0 && (
                          <ActionButton
                            className="success"
                            onClick={() => {
                              // Отмечаем все уведомления в группе как прочитанные
                              notificationGroup.forEach(n => {
                                if (!n.is_read) markAsRead(n.id);
                              });
                            }}
                          >
                            <FaCheck />
                            Отметить все как прочитанные
                          </ActionButton>
                        )}
                        <ActionButton
                          className="danger"
                          onClick={() => {
                            // Удаляем все уведомления в группе
                            notificationGroup.forEach(n => deleteNotification(n.id));
                          }}
                        >
                          <FaTrash />
                          Удалить все
                        </ActionButton>
                      </ActionButtons>

                      <HistorySection>
                        <HistoryTitle>История статусов заказа</HistoryTitle>
                        {allStatuses.map((statusItem, index) => (
                          <HistoryItem key={index}>
                            <HistoryDate>{formatDateTime(statusItem.created_at)}</HistoryDate>
                            <StatusIndicator color={statusItem.color_hex} />
                            <HistoryStatus>{getStatusText(statusItem.type)}</HistoryStatus>
                            <HistoryDescription>{statusItem.title}</HistoryDescription>
                          </HistoryItem>
                        ))}
                      </HistorySection>

                      {mainNotification.booking_id && notificationHistories[mainNotification.booking_id] && (
                        <HistorySection>
                          <HistoryTitle>Дополнительная история</HistoryTitle>
                          {notificationHistories[mainNotification.booking_id].map((historyItem) => (
                            <HistoryItem key={historyItem.id}>
                              <HistoryDate>{formatDateTime(historyItem.created_at)}</HistoryDate>
                              <StatusIndicator color={historyItem.color_hex} />
                              <HistoryStatus>{getStatusText(historyItem.type)}</HistoryStatus>
                              <HistoryDescription>{historyItem.title}</HistoryDescription>
                            </HistoryItem>
                          ))}
                        </HistorySection>
                      )}
                    </NotificationDetails>
                  )}
                </AnimatePresence>
              </NotificationCard>
            );
          })}

          {/* Одиночные уведомления */}
          {Object.entries(groupedNotifications)
            .filter(([key]) => key.startsWith('single_'))
            .map(([key, notificationGroup]) => {
              const notification = notificationGroup[0]; // В одиночных уведомлениях всегда один элемент
              
              return (
            <NotificationCard
                  key={key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <NotificationCompact 
                isRead={notification.is_read}
                    onClick={() => toggleNotificationExpansion(key)}
              >
                <NotificationContent>
                  <StatusIndicator color={notification.color_hex} />
                  <NotificationInfo>
                    <NotificationNumber>
                      Уведомление №{notification.id.slice(0, 8)}
                    </NotificationNumber>
                    <NotificationStatus>
                      Статус: "{getStatusText(notification.type)}"
                    </NotificationStatus>
                    <NotificationDate>
                      Дата: {formatDateTime(notification.created_at)}
                    </NotificationDate>
                  </NotificationInfo>
                </NotificationContent>
                <ExpandButton>
                      {expandedNotifications.has(key) ? (
                    <>Свернуть <FaChevronUp /></>
                  ) : (
                    <>Подробнее <FaChevronDown /></>
                  )}
                </ExpandButton>
              </NotificationCompact>

              <AnimatePresence>
                    {expandedNotifications.has(key) && (
                  <NotificationDetails
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <DetailSection>
                      <DetailTitle>Основная информация</DetailTitle>
                      <DetailRow>
                        <DetailLabel>Тип события:</DetailLabel>
                        <DetailValue>{getStatusText(notification.type)}</DetailValue>
                      </DetailRow>
                      {notification.booking_number && (
                        <DetailRow>
                          <DetailLabel>Номер заказа:</DetailLabel>
                          <DetailValue>№{notification.booking_number}</DetailValue>
                        </DetailRow>
                      )}
                      {notification.seller_name && (
                        <DetailRow>
                          <DetailLabel>Продавец:</DetailLabel>
                          <DetailValue>{notification.seller_name}</DetailValue>
                        </DetailRow>
                      )}
                      {notification.product_title && (
                        <DetailRow>
                          <DetailLabel>Товар:</DetailLabel>
                          <DetailValue>{notification.product_title}</DetailValue>
                        </DetailRow>
                      )}
                      <DetailMessage>{notification.message}</DetailMessage>
                    </DetailSection>

                    <ActionButtons>
                      {notification.booking_id && (
                        <ActionButton 
                          className="primary"
                          onClick={() => navigate(`/bookings/${notification.booking_id}`)}
                        >
                          <FaEye />
                          Перейти к заказу
                        </ActionButton>
                      )}
                      {!notification.is_read && (
                        <ActionButton
                          className="success"
                          onClick={() => markAsRead(notification.id)}
                        >
                          <FaCheck />
                          Отметить как прочитанное
                        </ActionButton>
                      )}
                      <ActionButton
                        className="danger"
                        onClick={() => deleteNotification(notification.id)}
                      >
                        <FaTrash />
                        Удалить
                      </ActionButton>
                    </ActionButtons>
                      </NotificationDetails>
                    )}
                  </AnimatePresence>
                              </NotificationCard>
            );
          })}
            </>
          )}

          {/* Одиночные уведомления */}
          {Object.entries(groupedNotifications)
            .filter(([key]) => key.startsWith('single_'))
            .length > 0 && (
            <>
              <div style={{ 
                marginBottom: '1rem', 
                padding: '0.5rem 1rem', 
                background: '#f8fafc', 
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                fontSize: '0.875rem',
                fontWeight: '600',
                color: '#475569'
              }}>
                🔔 Общие уведомления
              </div>
              {Object.entries(groupedNotifications)
                .filter(([key]) => key.startsWith('single_'))
                .map(([key, notificationGroup]) => {
                  const notification = notificationGroup[0]; // В одиночных уведомлениях всегда один элемент
                  
                  return (
                    <NotificationCard
                      key={key}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                    >
                      <NotificationCompact 
                        isRead={notification.is_read}
                        onClick={() => toggleNotificationExpansion(key)}
                      >
                        <NotificationContent>
                          <StatusIndicator color={notification.color_hex} />
                          <NotificationInfo>
                            <NotificationNumber>
                              Уведомление №{notification.id.slice(0, 8)}
                            </NotificationNumber>
                            <NotificationStatus>
                              Статус: "{getStatusText(notification.type)}"
                            </NotificationStatus>
                            <NotificationDate>
                              Дата: {formatDateTime(notification.created_at)}
                            </NotificationDate>
                          </NotificationInfo>
                        </NotificationContent>
                        <ExpandButton>
                          {expandedNotifications.has(key) ? (
                            <>Свернуть <FaChevronUp /></>
                          ) : (
                            <>Подробнее <FaChevronDown /></>
                          )}
                        </ExpandButton>
                      </NotificationCompact>

                      <AnimatePresence>
                        {expandedNotifications.has(key) && (
                          <NotificationDetails
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                          >
                            <DetailSection>
                              <DetailTitle>Основная информация</DetailTitle>
                              <DetailRow>
                                <DetailLabel>Тип события:</DetailLabel>
                                <DetailValue>{getStatusText(notification.type)}</DetailValue>
                              </DetailRow>
                              {notification.booking_number && (
                                <DetailRow>
                                  <DetailLabel>Номер заказа:</DetailLabel>
                                  <DetailValue>№{notification.booking_number}</DetailValue>
                                </DetailRow>
                              )}
                              {notification.seller_name && (
                                <DetailRow>
                                  <DetailLabel>Продавец:</DetailLabel>
                                  <DetailValue>{notification.seller_name}</DetailValue>
                                </DetailRow>
                              )}
                              {notification.product_title && (
                                <DetailRow>
                                  <DetailLabel>Товар:</DetailLabel>
                                  <DetailValue>{notification.product_title}</DetailValue>
                                </DetailRow>
                              )}
                              <DetailMessage>{notification.message}</DetailMessage>
                            </DetailSection>

                            <ActionButtons>
                              {notification.booking_id && (
                                <ActionButton 
                                  className="primary"
                                  onClick={() => navigate(`/bookings/${notification.booking_id}`)}
                                >
                                  <FaEye />
                                  Перейти к заказу
                                </ActionButton>
                              )}
                              {!notification.is_read && (
                                <ActionButton
                                  className="success"
                                  onClick={() => markAsRead(notification.id)}
                                >
                                  <FaCheck />
                                  Отметить как прочитанное
                                </ActionButton>
                              )}
                              <ActionButton
                                className="danger"
                                onClick={() => deleteNotification(notification.id)}
                              >
                                <FaTrash />
                                Удалить
                              </ActionButton>
                            </ActionButtons>
                  </NotificationDetails>
                )}
              </AnimatePresence>
            </NotificationCard>
                  );
                })}
            </>
          )}
        </NotificationsList>
      ) : (
        <EmptyState>
          <EmptyStateIcon>🔔</EmptyStateIcon>
          <EmptyStateTitle>Уведомлений нет</EmptyStateTitle>
          <EmptyStateText>
            Здесь будут появляться важные уведомления о ваших заказах и акциях
          </EmptyStateText>
        </EmptyState>
      )}
    </NotificationsContainer>
  );
}

export default NotificationsPage; 