import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FaArrowLeft, FaCalendar, FaUser, FaMapMarkerAlt, FaMoneyBillWave, FaCheck, FaTimes, FaBan, FaClock, FaCheckCircle, FaFlagCheckered } from 'react-icons/fa';
import { bookingsAPI } from '../utils/api';
import { useAuth } from '../utils/authContext';

const BookingsContainer = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
  min-height: 100vh;
  background: #f8fafc;
`;

const PageHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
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

const PageTitle = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
`;

const KanbanBoard = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.5rem;
  height: calc(100vh - 200px);
  min-height: 600px;
`;

const KanbanColumn = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  border-top: 4px solid ${props => {
    switch (props.status) {
      case 'draft': return '#6b7280';
      case 'pending': return '#f59e0b';
      case 'confirmed': return '#10b981';
      case 'completed': return '#059669';
      default: return '#6b7280';
    }
  }};
`;

const ColumnHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f3f4f6;
`;

const ColumnIcon = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1rem;
  background: ${props => {
    switch (props.status) {
      case 'draft': return '#6b7280';
      case 'pending': return '#f59e0b';
      case 'confirmed': return '#10b981';
      case 'completed': return '#059669';
      default: return '#6b7280';
    }
  }};
`;

const ColumnTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
`;

const ColumnCount = styled.span`
  background: #f3f4f6;
  color: #6b7280;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
  margin-left: auto;
`;

const CardsContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding-right: 0.5rem;
  
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }
`;

const BookingCard = styled.div`
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 1.25rem;
  margin-bottom: 1rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  cursor: pointer;
  
  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const BookingNumber = styled.div`
  font-size: 0.875rem;
  font-weight: 600;
  color: #2563eb;
  margin-bottom: 0.5rem;
`;

const ProductTitle = styled.h4`
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.75rem 0;
  line-height: 1.4;
`;

const BookingPeriod = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #6b7280;
  font-size: 0.875rem;
  margin-bottom: 0.75rem;
`;

const BookingDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
`;

const DetailRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.875rem;
`;

const DetailLabel = styled.span`
  color: #6b7280;
`;

const DetailValue = styled.span`
  color: #1f2937;
  font-weight: 500;
`;

const SellerName = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #2563eb;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.3s ease;
  
  &:hover {
    color: #1d4ed8;
    text-decoration: underline;
  }
`;

const StatusBadge = styled.span`
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
  background: ${props => {
    switch (props.status) {
      case 'draft': return '#f3f4f6';
      case 'pending': return '#fef3c7';
      case 'confirmed': return '#d1fae5';
      case 'completed': return '#d1fae5';
      default: return '#f3f4f6';
    }
  }};
  color: ${props => {
    switch (props.status) {
      case 'draft': return '#374151';
      case 'pending': return '#92400e';
      case 'confirmed': return '#065f46';
      case 'completed': return '#065f46';
      default: return '#374151';
    }
  }};
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;
  flex-wrap: wrap;
`;

const ActionButton = styled.button`
  padding: 0.5rem 0.75rem;
  border: none;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  
  &.primary {
    background: #2563eb;
    color: white;
    
    &:hover {
      background: #1d4ed8;
    }
    
    &:disabled {
      background: #9ca3af;
      cursor: not-allowed;
    }
  }
  
  &.secondary {
    background: #f3f4f6;
    color: #374151;
    
    &:hover {
      background: #e5e7eb;
    }
  }
  
  &.danger {
    background: #ef4444;
    color: white;
    
    &:hover {
      background: #dc2626;
    }
  }
`;

const EmptyColumn = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #9ca3af;
  font-size: 0.875rem;
  text-align: center;
  border: 2px dashed #d1d5db;
  border-radius: 8px;
  margin: 1rem 0;
`;

const LoadingSpinner = styled.div`
  text-align: center;
  padding: 3rem;
  color: #6b7280;
`;

const getStatusText = (status) => {
  const statusMap = {
    'draft': 'Черновик',
    'pending': 'Ожидает подтверждения',
    'confirmed': 'Подтверждён',
    'paid': 'Оплачен',
    'ready': 'Готов к передаче',
    'in_progress': 'В аренде',
    'completed': 'Завершён',
    'cancelled': 'Отменён',
    'rejected': 'Отклонён'
  };
  return statusMap[status] || status;
};

const getStatusDescription = (status) => {
  const descriptionMap = {
    'draft': 'Заказ создан, но не отправлен продавцу',
    'pending': 'Продавец должен подтвердить',
    'confirmed': 'Продавец согласился, ждёт оплаты',
    'paid': 'Деньги заблокированы',
    'ready': 'Продавец готов передать',
    'in_progress': 'Декор у клиента',
    'completed': 'Возврат подтверждён, залог возвращён',
    'cancelled': 'Одна из сторон отменила до оплаты',
    'rejected': 'Продавец отказал'
  };
  return descriptionMap[status] || '';
};

const generateBookingNumber = (id) => {
  // Генерируем красивый номер заказа на основе ID
  const paddedId = id.toString().padStart(6, '0');
  return `Заказ №${paddedId}`;
};

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('ru-RU');
};

const formatPrice = (price) => {
  return new Intl.NumberFormat('ru-RU').format(price);
};

function BookingsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      setLoading(true);
      const response = await bookingsAPI.getUserBookings();
      
      if (response.data.success) {
        setBookings(response.data.bookings);
      } else {
        console.error('Ошибка загрузки бронирований:', response.data.error);
      }
    } catch (error) {
      console.error('Ошибка загрузки бронирований:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action, bookingId, data = {}) => {
    try {
      setActionLoading(prev => ({ ...prev, [bookingId]: true }));
      
      let response;
      switch (action) {
        case 'submit':
          response = await bookingsAPI.submitBooking(bookingId);
          break;
        case 'confirm':
          response = await bookingsAPI.confirmBooking(bookingId);
          break;
        case 'reject':
          const reason = prompt('Укажите причину отклонения:');
          if (!reason) return;
          response = await bookingsAPI.rejectBooking(bookingId, reason);
          break;
        case 'cancel':
          const cancelReason = prompt('Укажите причину отмены:');
          if (!cancelReason) return;
          response = await bookingsAPI.cancelBooking(bookingId, cancelReason);
          break;
        default:
          return;
      }

      if (response.data.success) {
        alert(response.data.message || 'Действие выполнено успешно');
        loadBookings(); // Перезагружаем список
      } else {
        alert('Ошибка: ' + response.data.error);
      }
    } catch (error) {
      console.error('Ошибка выполнения действия:', error);
      alert('Ошибка выполнения действия');
    } finally {
      setActionLoading(prev => ({ ...prev, [bookingId]: false }));
    }
  };

  const canPerformAction = (booking, action) => {
    const userRole = user?.role;
    const isClient = booking.client_id === user?.id;
    const isSeller = booking.seller_id === user?.id;

    switch (action) {
      case 'submit':
        return isClient && booking.status === 'draft';
      case 'confirm':
        return isSeller && booking.status === 'pending';
      case 'reject':
        return isSeller && booking.status === 'pending';
      case 'cancel':
        return (isClient || isSeller) && ['draft', 'pending', 'confirmed'].includes(booking.status);
      default:
        return false;
    }
  };

  const getActionButtons = (booking) => {
    const buttons = [];

    if (canPerformAction(booking, 'submit')) {
      buttons.push(
        <ActionButton
          key="submit"
          className="primary"
          onClick={() => handleAction('submit', booking.id)}
          disabled={actionLoading[booking.id]}
        >
          Отправить продавцу
        </ActionButton>
      );
    }

    if (canPerformAction(booking, 'confirm')) {
      buttons.push(
        <ActionButton
          key="confirm"
          className="primary"
          onClick={() => handleAction('confirm', booking.id)}
          disabled={actionLoading[booking.id]}
        >
          <FaCheck />
          Подтвердить
        </ActionButton>
      );
    }

    if (canPerformAction(booking, 'reject')) {
      buttons.push(
        <ActionButton
          key="reject"
          className="danger"
          onClick={() => handleAction('reject', booking.id)}
          disabled={actionLoading[booking.id]}
        >
          <FaTimes />
          Отклонить
        </ActionButton>
      );
    }

    if (canPerformAction(booking, 'cancel')) {
      buttons.push(
        <ActionButton
          key="cancel"
          className="danger"
          onClick={() => handleAction('cancel', booking.id)}
          disabled={actionLoading[booking.id]}
        >
          <FaBan />
          Отменить
        </ActionButton>
      );
    }

    return buttons;
  };

  const getColumnBookings = (status) => {
    if (status === 'completed') {
      return bookings.filter(booking => ['completed', 'cancelled', 'rejected'].includes(booking.status));
    }
    return bookings.filter(booking => booking.status === status);
  };

  const getColumnIcon = (status) => {
    switch (status) {
      case 'draft': return <FaClock />;
      case 'pending': return <FaClock />;
      case 'confirmed': return <FaCheckCircle />;
      case 'completed': return <FaFlagCheckered />;
      default: return <FaClock />;
    }
  };

  const getColumnTitle = (status) => {
    switch (status) {
      case 'draft': return 'Черновики';
      case 'pending': return 'Ожидают';
      case 'confirmed': return 'Подтверждённые';
      case 'completed': return 'Завершённые';
      default: return status;
    }
  };

  const handleSellerClick = (sellerId) => {
    // Переход на страницу магазина продавца
    navigate(`/seller/${sellerId}`);
  };

  if (loading) {
    return <LoadingSpinner>Загрузка бронирований...</LoadingSpinner>;
  }

  const columns = ['draft', 'pending', 'confirmed', 'completed'];

  return (
    <BookingsContainer>
      <PageHeader>
        <BackButton onClick={() => navigate('/')}>
          <FaArrowLeft />
          Назад
        </BackButton>
        <PageTitle>Мои бронирования</PageTitle>
      </PageHeader>

      <KanbanBoard>
        {columns.map(status => {
          const columnBookings = getColumnBookings(status);
          
          return (
            <KanbanColumn key={status} status={status}>
              <ColumnHeader>
                <ColumnIcon status={status}>
                  {getColumnIcon(status)}
                </ColumnIcon>
                <ColumnTitle>{getColumnTitle(status)}</ColumnTitle>
                <ColumnCount>{columnBookings.length}</ColumnCount>
              </ColumnHeader>
              
              <CardsContainer>
                {columnBookings.length === 0 ? (
                  <EmptyColumn>
                    Нет бронирований
                  </EmptyColumn>
                ) : (
                  columnBookings.map(booking => (
                    <BookingCard key={booking.id}>
                      <BookingNumber>
                        {generateBookingNumber(booking.id)}
                      </BookingNumber>
                      
                      <ProductTitle>
                        {booking.product_title}
                      </ProductTitle>
                      
                      <BookingPeriod>
                        <FaCalendar />
                        {formatDate(booking.start_date)} - {formatDate(booking.end_date)}
                      </BookingPeriod>
                      
                      <BookingDetails>
                        <DetailRow>
                          <DetailLabel>Общая сумма:</DetailLabel>
                          <DetailValue>{formatPrice(booking.total_amount)} ₽</DetailValue>
                        </DetailRow>
                        <DetailRow>
                          <DetailLabel>Количество дней:</DetailLabel>
                          <DetailValue>{booking.total_days} дней</DetailValue>
                        </DetailRow>
                        <DetailRow>
                          <DetailLabel>Продавец:</DetailLabel>
                          <SellerName onClick={() => handleSellerClick(booking.seller_id)}>
                            <FaUser />
                            {booking.seller_first_name} {booking.seller_last_name}
                          </SellerName>
                        </DetailRow>
                      </BookingDetails>
                      
                      <StatusBadge status={booking.status}>
                        {getStatusText(booking.status)}
                      </StatusBadge>
                      
                      {getActionButtons(booking).length > 0 && (
                        <ActionButtons>
                          {getActionButtons(booking)}
                        </ActionButtons>
                      )}
                    </BookingCard>
                  ))
                )}
              </CardsContainer>
            </KanbanColumn>
          );
        })}
      </KanbanBoard>
    </BookingsContainer>
  );
}

export default BookingsPage; 