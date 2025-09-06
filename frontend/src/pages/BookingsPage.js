import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FaArrowLeft, FaCalendar, FaUser, FaCheck, FaTimes, FaClock, FaCheckCircle, FaFlagCheckered, FaPaperPlane, FaExclamationTriangle } from 'react-icons/fa';
import { FaCreditCard } from 'react-icons/fa';
import ContractModal from '../components/ContractModal';
// Временно отключаем drag-and-drop для отладки
// import { 
//   DndContext, 
//   DragOverlay, 
//   closestCorners,
//   KeyboardSensor,
//   PointerSensor,
//   useSensor,
//   useSensors,
//   DragEndEvent
// } from '@dnd-kit/core';
// import {
//   arrayMove,
//   SortableContext,
//   sortableKeyboardCoordinates,
//   verticalListSortingStrategy,
// } from '@dnd-kit/sortable';
// import {
//   useSortable,
// } from '@dnd-kit/sortable';
// import {
//   useDroppable,
// } from '@dnd-kit/core';
// import { CSS } from '@dnd-kit/utilities';
import { bookingsAPI, clientAPI, sellerAPI } from '../utils/api';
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
  flex-wrap: wrap;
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
  min-height: 400px;
  transition: all 0.3s ease;
  
  &:hover {
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1);
  }
  
  &.droppable {
    background: #f8fafc;
    border: 2px dashed #cbd5e1;
    transform: scale(1.02);
  }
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
  cursor: grab;
  position: relative;
  overflow: hidden;
  user-select: none;
  
  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }
  
  &:active {
    cursor: grabbing;
  }
  
  &:last-child {
    margin-bottom: 0;
  }

  &.dragging {
    opacity: 0.5;
    transform: rotate(5deg);
  }

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: ${props => {
      switch (props.status) {
        case 'draft': return '#6b7280';
        case 'pending': return '#f59e0b';
        case 'confirmed': return '#10b981';
        case 'completed': return '#059669';
        case 'cancelled': return '#dc2626';
        case 'rejected': return '#dc2626';
        default: return '#6b7280';
      }
    }};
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
  margin-bottom: 12px;
  font-size: 14px;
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
  padding: 4px 8px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
  display: inline-block;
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

  /* Темная тема */
  body.dark-mode & {
    background: ${props => {
      switch (props.status) {
        case 'draft': return '#374151';
        case 'pending': return '#92400e';
        case 'confirmed': return '#2d7a4c';
        case 'completed': return '#2d7a4c';
        default: return '#374151';
      }
    }};
    color: ${props => {
      switch (props.status) {
        case 'draft': return '#e0e0e0';
        case 'pending': return '#fef3c7';
        case 'confirmed': return '#c3e6cb';
        case 'completed': return '#c3e6cb';
        default: return '#e0e0e0';
      }
    }};
  }
`;

const Actions = styled.div`
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e0e0e0;

  /* Темная тема */
  body.dark-mode & {
    border-top: 1px solid #444;
  }
`;

const ActionBtn = styled.button`
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-right: 8px;

  &.btn-view {
    background-color: #005AFF;
    color: white;
  }

  &.btn-download {
    background-color: #26B04C;
    color: white;
  }

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 6px rgba(0,0,0,0.1);
  }

  /* Темная тема */
  body.dark-mode &:hover {
    box-shadow: 0 2px 6px rgba(0,0,0,0.3);
  }
`;

const DateInfo = styled.div`
  font-size: 13px;
  color: #666;
  margin-top: 12px;

  /* Темная тема */
  body.dark-mode & {
    color: #aaa;
  }
`;

const ContractSection = styled.div`
  margin-top: 24px;
  border-top: 1px solid #e0e0e0;
  padding-top: 16px;

  /* Темная тема */
  body.dark-mode & {
    border-top: 1px solid #444;
  }
`;

const ContractHeader = styled.h3`
  font-size: 16px;
  margin-bottom: 12px;
  color: #222;

  /* Темная тема */
  body.dark-mode & {
    color: #e0e0e0;
  }
`;

const ContractStatus = styled.div`
  font-size: 14px;
  color: #666;

  /* Темная тема */
  body.dark-mode & {
    color: #aaa;
  }
`;

const ThemeToggleContainer = styled.div`
  position: absolute;
  top: 20px;
  right: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  z-index: 1001;
`;

const ThemeToggle = styled.div`
  position: relative;
  width: 50px;
  height: 24px;
  background: #ccc;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.3s ease;

  &::before {
    content: '';
    position: absolute;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    top: 2px;
    left: 2px;
    background: white;
    transition: transform 0.3s ease;
  }

  body.dark-mode & {
    background: #444;
  }

  body.dark-mode &::before {
    transform: translateX(26px);
    background: #fff;
  }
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
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.375rem;
  width: 100%;
  justify-content: center;
  margin-top: 0.375rem;
  position: relative;
  overflow: hidden;

  &.primary {
    background: #3b82f6;
    color: white;
    
    &:hover:not(:disabled) {
      background: #2563eb;
      transform: translateY(-1px);
    }
  }

  &.danger {
    background: #ef4444;
    color: white;
    
    &:hover:not(:disabled) {
      background: #dc2626;
      transform: translateY(-1px);
    }
  }

  &.warning {
    background: #f59e0b;
    color: white;
    
    &:hover:not(:disabled) {
      background: #d97706;
      transform: translateY(-1px);
    }
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none !important;
  }
`;

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
  opacity: 0;
  visibility: hidden;
  animation: fadeIn 0.3s ease forwards;

  &.show {
    opacity: 1;
    visibility: visible;
  }

  &.hide {
    animation: fadeOut 0.3s ease forwards;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes fadeOut {
    from { opacity: 1; }
    to { opacity: 0; }
  }
`;

const Modal = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  max-width: 400px;
  width: 90%;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  animation: modalSlideIn 0.3s ease-out;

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

const ModalTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ModalContent = styled.p`
  color: #6b7280;
  margin-bottom: 1.5rem;
  line-height: 1.6;
`;

const ModalButtons = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
`;

const ModalButton = styled.button`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &.cancel {
    background: #f3f4f6;
    color: #6b7280;
    
    &:hover {
      background: #e5e7eb;
    }
  }

  &.confirm {
    background: ${props => props.variant === 'danger' ? '#dc2626' : '#2563eb'};
    color: white;
    
    &:hover {
      background: ${props => props.variant === 'danger' ? '#b91c1c' : '#1d4ed8'};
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

const DetailsModal = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  max-width: 600px;
  width: 100%;
  padding: 24px;
  transform: scale(0.95);
  animation: growIn 0.3s ease forwards;
  min-height: 480px;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;

  &.hide {
    animation: shrinkOut 0.3s ease forwards;
  }

  @keyframes growIn {
    from { transform: scale(0.95); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
  }

  @keyframes shrinkOut {
    from { transform: scale(1); opacity: 1; }
    to { transform: scale(0.95); opacity: 0; }
  }

  /* Темная тема */
  body.dark-mode & {
    background: #1e1e1e;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  }
`;

const DetailsModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const DetailsModalTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: #222;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 400px;
  margin: 0;

  /* Темная тема */
  body.dark-mode & {
    color: #e0e0e0;
  }
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 24px;
  color: #999;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  transition: all 0.2s ease;
  
  &:hover {
    color: #666;
  }

  /* Темная тема */
  body.dark-mode & {
    color: #aaa;
    
    &:hover {
      color: #ccc;
    }
  }
`;

const TabContainer = styled.div`
  display: flex;
  border-bottom: 1px solid #e0e0e0;
  margin-bottom: 16px;

  /* Темная тема */
  body.dark-mode & {
    border-bottom: 1px solid #444;
  }
`;

const Tab = styled.div`
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #666;

  &.active {
    border-bottom: 2px solid #005AFF;
    color: #005AFF;
  }

  /* Темная тема */
  body.dark-mode & {
    color: #aaa;
    
    &.active {
      color: #4d90ff;
    }
  }
`;

const DetailsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  flex: 1;
  overflow-y: auto;
  padding-right: 4px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const TabContent = styled.div`
  display: none;
  flex: 1;
  overflow-y: auto;
  padding-right: 4px;

  &.active {
    display: block;
  }
`;

const DetailsSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 24px;
`;

const DetailsSectionTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #222;
  margin: 0;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e5e7eb;

  /* Темная тема */
  body.dark-mode & {
    color: #e0e0e0;
  }
`;

const DetailsRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-size: 14px;
`;

const DetailsLabel = styled.span`
  color: #666;
  font-weight: 500;
  flex: 1;
  font-size: 14px;

  /* Темная тема */
  body.dark-mode & {
    color: #aaa;
  }
`;

const DetailsValue = styled.span`
  color: #222;
  text-align: right;
  flex: 1;
  font-size: 14px;
  font-weight: 600;

  /* Темная тема */
  body.dark-mode & {
    color: #e0e0e0;
  }
`;

const DetailsStatus = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0;
`;

const ContractActionButton = styled.button`
  background: #3b82f6;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
  
  &:hover {
    background: #2563eb;
    transform: translateY(-1px);
  }
  
  &:active {
    transform: translateY(0);
  }
`;

const formatDateTime = (dateString) => {
  return new Date(dateString).toLocaleString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Временно отключаем drag-and-drop компоненты
// const DroppableKanbanColumn = ({ status, children, ...props }) => {
//   const { setNodeRef, isOver } = useDroppable({
//     id: status,
//   });

//   return (
//     <KanbanColumn
//       ref={setNodeRef}
//       status={status}
//       className={isOver ? 'droppable' : ''}
//       {...props}
//     >
//       {children}
//     </KanbanColumn>
//   );
// };

// const SortableBookingCard = ({ booking, ...props }) => {
//   const {
//     attributes,
//     listeners,
//     setNodeRef,
//     transform,
//     transition,
//     isDragging,
//   } = useSortable({ id: booking.id });

//   const style = {
//     transform: CSS.Transform.toString(transform),
//     transition,
//     opacity: isDragging ? 0.5 : 1,
//   };

//   return (
//     <BookingCard
//       ref={setNodeRef}
//       style={style}
//       status={booking.status}
//       {...attributes}
//       {...listeners}
//       {...props}
//     >
//       <BookingNumber>
//         {generateBookingNumber(booking.id)}
//       </BookingNumber>
      
//       <ProductTitle>
//         {booking.product_title}
//       </ProductTitle>
      
//       <BookingPeriod>
//         <FaCalendar />
//         {formatDate(booking.start_date)} - {formatDate(booking.end_date)}
//       </BookingPeriod>
      
//       <BookingDetails>
//         <DetailRow>
//           <DetailLabel>Общая сумма:</DetailLabel>
//           <DetailValue>{formatPrice(booking.total_amount)} ₽</DetailValue>
//         </DetailRow>
//         <DetailRow>
//           <DetailLabel>Количество дней:</DetailLabel>
//           <DetailValue>{booking.total_days} дней</DetailValue>
//         </DetailRow>
//         <DetailRow>
//           <DetailLabel>Продавец:</DetailLabel>
//           <SellerName onClick={(e) => {
//             e.stopPropagation();
//             props.onSellerClick(booking.seller_id);
//           }}>
//             <FaUser />
//             {booking.seller_first_name} {booking.seller_last_name}
//           </SellerName>
//         </DetailRow>
//       </BookingDetails>
      
//       <StatusBadge status={booking.status}>
//         {getStatusText(booking.status)}
//       </StatusBadge>
      
//       {props.actionButtons && props.actionButtons.length > 0 && (
//         <ActionButtons>
//           {props.actionButtons}
//         </ActionButtons>
//       )}
//     </BookingCard>
//   );
// };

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

const generateBookingNumber = (id) => {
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
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});
  // const [activeId, setActiveId] = useState(null); // Временно не используется
  const [draggedBooking, setDraggedBooking] = useState(null);
  const [droppableStatus, setDroppableStatus] = useState(null);
  const [modalState, setModalState] = useState({
    isOpen: false,
    action: null,
    bookingId: null,
    title: '',
    content: '',
    variant: 'primary'
  });

  const [detailsModal, setDetailsModal] = useState({
    isOpen: false,
    booking: null
  });

  const [contractModal, setContractModal] = useState({
    isOpen: false,
    booking: null,
    mode: 'client' // 'client' или 'seller'
  });



  const [activeTab, setActiveTab] = useState('main');

  // Временно отключаем drag-and-drop
  // const sensors = useSensors(
  //   useSensor(PointerSensor),
  //   useSensor(KeyboardSensor, {
  //     coordinateGetter: sortableKeyboardCoordinates,
  //   })
  // );

  useEffect(() => {
    // Загружаем бронирования только после аутентификации
    if (!authLoading && user) {
      loadBookings();
    }
  }, [authLoading, user]);

  useEffect(() => {
    // Инициализация темы
    const darkMode = localStorage.getItem('darkMode') === 'true';
    if (darkMode) {
      document.body.classList.add('dark-mode');
    }
  }, []);

  // Показываем загрузку пока проверяется аутентификация
  if (authLoading) {
    return <LoadingSpinner>Проверка аутентификации...</LoadingSpinner>;
  }

  // Проверяем, что пользователь авторизован
  if (!user) {
    return (
      <BookingsContainer>
        <PageHeader>
          <BackButton onClick={() => navigate(-1)}>
            <FaArrowLeft />
            Назад
          </BackButton>
          <PageTitle>Доступ запрещен</PageTitle>
        </PageHeader>
        <div style={{ 
          textAlign: 'center', 
          padding: '2rem',
          background: '#fef2f2',
          color: '#dc2626',
          borderRadius: '8px',
          margin: '2rem'
        }}>
          <h3>У вас нет прав для просмотра этой страницы</h3>
          <p>Необходимо войти в систему для доступа к бронированиям.</p>
          <button 
            onClick={() => navigate('/login')}
            style={{
              background: '#dc2626',
              color: 'white',
              border: 'none',
              padding: '0.75rem 1.5rem',
              borderRadius: '6px',
              cursor: 'pointer',
              marginTop: '1rem'
            }}
          >
            Войти в систему
          </button>
        </div>
      </BookingsContainer>
    );
  }

  const loadBookings = async () => {
    try {
      console.log('🔄 Загрузка бронирований...');
      console.log('👤 Текущий пользователь:', user);
      
      // Дополнительная проверка пользователя
      if (!user) {
        console.error('❌ Пользователь не авторизован');
        setLoading(false);
        return;
      }
      
      setLoading(true);
      
      let response;
      
      // Если пользователь администратор, загружаем все бронирования
      if (user && user.role === 'admin') {
        console.log('👑 Загрузка всех бронирований (админ)...');
        response = await bookingsAPI.getAllBookings();
      } else if (user && user.role === 'client') {
        console.log('👤 Загрузка бронирований клиента...');
        response = await bookingsAPI.getUserBookings({ role: 'client' });
      } else if (user && user.role === 'seller') {
        console.log('🏪 Загрузка бронирований продавца...');
        response = await bookingsAPI.getUserBookings({ role: 'seller' });
      } else {
        console.log('👤 Загрузка бронирований пользователя...');
        response = await bookingsAPI.getUserBookings();
      }
      
      console.log('📋 Ответ API бронирований:', response.data);
      
      if (response.data.success) {
        setBookings(response.data.bookings);
        console.log('✅ Бронирования загружены:', response.data.bookings.length);
        
        // Отладочная информация о каждом бронировании
        response.data.bookings.forEach((booking, index) => {
          console.log(`📋 Бронирование ${index + 1}:`, {
            id: booking.id,
            status: booking.status,
            client_id: booking.client_id,
            seller_id: booking.seller_id,
            client_email: booking.client_email,
            seller_email: booking.seller_email,
            product_title: booking.product_title
          });
        });
      } else {
        console.error('❌ Ошибка в ответе API:', response.data.error);
      }
    } catch (error) {
      console.error('❌ Ошибка загрузки бронирований:', error);
      console.error('Детали ошибки:', error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action, bookingId, data = {}) => {
    try {
      console.log(`🔄 Выполнение действия: ${action} для бронирования ${bookingId}`);
      setActionLoading(prev => ({ ...prev, [bookingId]: true }));
      
      let response;
      switch (action) {
        case 'submit':
          console.log('📤 Клиент подписывает договор и отправляет продавцу...');
          // Новый метод с подписанием договора
          if (data.contractData) {
            response = await bookingsAPI.signContractAndSubmit(bookingId, data.contractData);
          } else {
            // Старый метод для обратной совместимости
            response = await bookingsAPI.submitBooking(bookingId);
          }
          break;
        case 'confirm':
          console.log('✅ Продавец подписывает договор и подтверждает...');
          // Новый метод с подписанием договора
          if (data.contractData) {
            response = await bookingsAPI.signContractAndConfirm(bookingId, data.contractData);
          } else {
            // Старый метод для обратной совместимости
            response = await bookingsAPI.confirmBooking(bookingId);
          }
          break;
        case 'transfer':
          console.log('📦 Передача товара в аренду...');
          response = await bookingsAPI.transferItem(bookingId);
          break;
        case 'complete':
          console.log('🏁 Завершение аренды (возврат товара)...');
          response = await bookingsAPI.completeBooking(bookingId);
          break;
        case 'reject':
          console.log('❌ Отклонение бронирования...');
          const reason = prompt('Укажите причину отклонения:');
          if (!reason) return;
          response = await bookingsAPI.rejectBooking(bookingId, reason);
          break;
        case 'cancel':
          console.log('🚫 Отмена бронирования...');
          const cancelReason = prompt('Укажите причину отмены:');
          if (!cancelReason) return;
          
          // Используем правильный API в зависимости от роли пользователя
          if (user.role === 'client') {
            response = await clientAPI.cancelBooking(bookingId, cancelReason);
          } else if (user.role === 'seller') {
            response = await sellerAPI.cancelBooking(bookingId, cancelReason);
          } else {
            // Для других ролей (например, админ) используем общий API
            response = await bookingsAPI.cancelBooking(bookingId, cancelReason);
          }
          break;
        case 'delete':
          console.log('🗑️ Удаление бронирования...');
          response = await handleDeleteBooking(bookingId);
          break;
        default:
          console.error('❌ Неизвестное действие:', action);
          return;
      }

      if (response && response.data.success) {
        console.log('✅ Действие выполнено успешно');
        await loadBookings(); // Перезагружаем список
      } else {
        console.error('❌ Ошибка выполнения действия:', response?.data?.error);
        alert('Ошибка выполнения действия: ' + (response?.data?.error || 'Неизвестная ошибка'));
      }
    } catch (error) {
      console.error('❌ Ошибка выполнения действия:', error);
      alert('Ошибка выполнения действия: ' + (error.response?.data?.error || error.message));
    } finally {
      setActionLoading(prev => ({ ...prev, [bookingId]: false }));
    }
  };

  const handleDeleteBooking = async (bookingId) => {
    const confirmed = window.confirm('Вы уверены, что хотите удалить это бронирование? Это действие нельзя отменить.');
    if (!confirmed) {
      return null;
    }

    try {
      const response = await bookingsAPI.deleteBooking(bookingId);
      if (response.data.success) {
        alert('Бронирование успешно удалено');
        return response;
      } else {
        throw new Error(response.data.error || 'Ошибка удаления');
      }
    } catch (error) {
      console.error('❌ Ошибка удаления бронирования:', error);
      alert('Ошибка удаления бронирования: ' + (error.response?.data?.error || error.message));
      throw error;
    }
  };

  const handleDeleteAllBookings = async () => {
    const confirmed = window.confirm('Вы уверены, что хотите удалить все бронирования? Это действие нельзя отменить.');
    if (!confirmed) {
      return;
    }

    try {
      const response = await bookingsAPI.deleteAllBookings();
      if (response.data.success) {
        alert('Все бронирования успешно удалены');
        await loadBookings();
      } else {
        throw new Error(response.data.error || 'Ошибка удаления всех бронирований');
      }
    } catch (error) {
      console.error('❌ Ошибка удаления всех бронирований:', error);
      alert('Ошибка удаления всех бронирований: ' + (error.response?.data?.error || error.message));
    }
  };

  const canPerformAction = (booking, action) => {
    // Проверяем, что user существует и имеет id
    if (!user || !user.id) {
      console.log('❌ No user or user.id');
      return false;
    }

    // Сравниваем по ID пользователя (более надежно, чем по email)
    const userId = user.id;
    const clientId = booking.client_id;
    const sellerId = booking.seller_id;

    const isClient = clientId === userId;
    const isSeller = sellerId === userId;

    console.log('🔍 Checking permissions:', {
      action,
      bookingId: booking.id,
      bookingStatus: booking.status,
      userId,
      clientId,
      sellerId,
      isClient,
      isSeller,
      userType: user.role || 'unknown',
      userEmail: user.email // Добавляем email для дополнительной отладки
    });

    let canPerform = false;
    switch (action) {
      case 'submit':
        canPerform = isClient && booking.status === 'draft';
        console.log(`🎯 Submit action check: isClient=${isClient}, status=${booking.status}, canPerform=${canPerform}`);
        console.log(`🎯 Submit action details:`, {
          userId: user.id,
          clientId: booking.client_id,
          isClient: isClient,
          status: booking.status,
          statusCheck: booking.status === 'draft',
          finalResult: canPerform
        });
        break;
      case 'confirm':
        canPerform = isSeller && booking.status === 'pending';
        console.log(`🎯 Confirm action check: isSeller=${isSeller}, status=${booking.status}, canPerform=${canPerform}`);
        break;
        case 'transfer':
          canPerform = isSeller && booking.status === 'confirmed';
          console.log(`🎯 Transfer action check: isSeller=${isSeller}, status=${booking.status}, canPerform=${canPerform}`);
          break;
        case 'complete':
          canPerform = isSeller && booking.status === 'in_progress';
          console.log(`🎯 Complete action check: isSeller=${isSeller}, status=${booking.status}, canPerform=${canPerform}`);
          break;
      case 'reject':
        canPerform = isSeller && booking.status === 'pending';
        console.log(`🎯 Reject action check: isSeller=${isSeller}, status=${booking.status}, canPerform=${canPerform}`);
        break;
      case 'cancel':
        canPerform = (isClient || isSeller) && ['draft', 'pending', 'confirmed'].includes(booking.status);
        console.log(`🎯 Cancel action check: isClient=${isClient}, isSeller=${isSeller}, status=${booking.status}, canPerform=${canPerform}`);
        break;
      case 'delete':
        // Администратор может удалять бронирования
        if (user.role === 'admin') {
          console.log('🔍 Delete action: User is admin - can delete');
          canPerform = true;
        } else {
          console.log('🔍 Delete action: User is NOT admin - cannot delete');
          canPerform = false; // По умолчанию для неадминистраторов
        }
        break;
      default:
        canPerform = false;
        console.log(`🎯 Unknown action: ${action}, canPerform=${canPerform}`);
    }

    console.log(`🎯 Can perform ${action}:`, canPerform);
    console.log(`🎯 Final permission check for ${action}:`, {
      action,
      bookingId: booking.id,
      userId: user.id,
      clientId: booking.client_id,
      sellerId: booking.seller_id,
      isClient,
      isSeller,
      userRole: user.role,
      bookingStatus: booking.status,
      canPerform
    });
    return canPerform;
  };

  // Функция для проверки, может ли пользователь видеть кнопки действий
  const canSeeActionButtons = (booking) => {
    if (!user || !user.id) {
      console.log('❌ Can see action buttons: No user or user.id');
      return false;
    }

    // Администраторы могут видеть кнопки действий для всех бронирований
    if (user.role === 'admin') {
      console.log('👁️ Can see action buttons: Admin user - can see all');
      return true;
    }

    const userId = user.id;
    const clientId = booking.client_id;
    const sellerId = booking.seller_id;

    const isClient = clientId === userId;
    const isSeller = sellerId === userId;

    console.log('👁️ Can see action buttons:', {
      userId,
      clientId,
      sellerId,
      isClient,
      isSeller,
      canSee: isClient || isSeller,
      userEmail: user.email, // Добавляем email для дополнительной отладки
      userRole: user.role,
      bookingStatus: booking.status
    });

    const result = isClient || isSeller;
    console.log(`👁️ Final result for canSeeActionButtons: ${result}`);
    return result;
  };

  const getActionButtons = (booking) => {
    const buttons = [];
    
    console.log(`🔍 Getting action buttons for booking ${booking.id}:`, {
      status: booking.status,
      clientId: booking.client_id,
      sellerId: booking.seller_id,
      user: user ? { id: user.id, email: user.email, role: user.role } : null
    });

    // Кнопка "Отправить продавцу" (только для клиентов с черновиками)
    if (canPerformAction(booking, 'submit')) {
      console.log(`✅ Adding submit button for booking ${booking.id}`);
      buttons.push(
        <ActionButton
          key="submit"
          className="primary"
          onClick={(e) => {
            e.stopPropagation();
            openContractModal(booking, 'client');
          }}
          disabled={actionLoading[booking.id]}
        >
          <FaPaperPlane />
          Отправить продавцу
        </ActionButton>
      );
    } else {
      console.log(`❌ Cannot add submit button for booking ${booking.id}`);
    }

    // Кнопка "Подтвердить" (для продавцов с ожидающими бронированиями)
    if (canPerformAction(booking, 'confirm')) {
      console.log(`✅ Adding confirm button for booking ${booking.id}`);
      buttons.push(
        <ActionButton
          key="confirm"
          className="primary"
          onClick={(e) => {
            e.stopPropagation();
            openContractModal(booking, 'seller');
          }}
          disabled={actionLoading[booking.id]}
        >
          <FaCheck />
          Подтвердить
        </ActionButton>
      );
    } else {
      console.log(`❌ Cannot add confirm button for booking ${booking.id}`);
    }

    // Кнопка "Отклонить" (для продавцов с ожидающими бронированиями)
    if (canPerformAction(booking, 'reject')) {
      console.log(`✅ Adding reject button for booking ${booking.id}`);
      buttons.push(
                 <ActionButton
           key="reject"
           className="danger"
           onClick={(e) => {
             e.stopPropagation();
             showConfirmModal('reject', booking.id, {
               title: 'Отклонить бронирование',
               content: 'Вы уверены, что хотите отклонить это бронирование? Это действие нельзя отменить.',
               variant: 'danger'
             });
           }}
           disabled={actionLoading[booking.id]}
         >
          <FaTimes />
          Отклонить
        </ActionButton>
      );
    } else {
      console.log(`❌ Cannot add reject button for booking ${booking.id}`);
    }

    // Кнопка "Отменить" (для всех статусов, кроме завершённых)
    if (canPerformAction(booking, 'cancel')) {
      console.log(`✅ Adding cancel button for booking ${booking.id}`);
      buttons.push(
                 <ActionButton
           key="cancel"
           className="warning"
           onClick={(e) => {
             e.stopPropagation();
             showConfirmModal('cancel', booking.id, {
               title: 'Отменить бронирование',
               content: 'Вы уверены, что хотите отменить это бронирование? Это действие нельзя отменить.',
               variant: 'danger'
             });
           }}
           disabled={actionLoading[booking.id]}
         >
          <FaExclamationTriangle />
          Отменить
        </ActionButton>
      );
    } else {
      console.log(`❌ Cannot add cancel button for booking ${booking.id}`);
    }

    // Кнопка "Передать в аренду" (для продавца при confirmed)
    if (canPerformAction(booking, 'transfer')) {
      console.log(`✅ Adding transfer button for booking ${booking.id}`);
      buttons.push(
        <ActionButton
          key="transfer"
          className="primary"
          onClick={async (e) => {
            e.stopPropagation();
            await handleAction('transfer', booking.id);
          }}
          disabled={actionLoading[booking.id]}
        >
          <FaCheck />
          Передать в аренду
        </ActionButton>
      );
    } else {
      console.log(`❌ Cannot add transfer button for booking ${booking.id}`);
    }

    // Кнопка "Подтвердить возврат декора" (для продавца при in_progress)
    if (canPerformAction(booking, 'complete')) {
      console.log(`✅ Adding complete button for booking ${booking.id}`);
      buttons.push(
        <ActionButton
          key="complete"
          className="primary"
          onClick={async (e) => {
            e.stopPropagation();
            await handleAction('complete', booking.id);
          }}
          disabled={actionLoading[booking.id]}
        >
          <FaCheck />
          Подтвердить возврат декора
        </ActionButton>
      );
    } else {
      console.log(`❌ Cannot add complete button for booking ${booking.id}`);
    }



    // Кнопка "Удалить" (только для администраторов)
    if (canPerformAction(booking, 'delete')) {
      console.log('🔍 Adding delete button for booking:', booking.id);
      buttons.push(
        <ActionButton
          key="delete"
          className="danger"
          onClick={(e) => {
            e.stopPropagation();
            showConfirmModal('delete', booking.id, {
              title: 'Удалить бронирование',
              content: 'Вы уверены, что хотите удалить это бронирование? Это действие нельзя отменить.',
              variant: 'danger'
            });
          }}
          disabled={actionLoading[booking.id]}
        >
          <FaTimes />
          Удалить
        </ActionButton>
      );
    }

    console.log('🔍 Final buttons for booking:', booking.id, 'Count:', buttons.length, 'Buttons:', buttons.map(btn => btn.key));
    console.log('🔍 Action buttons summary for booking:', {
      id: booking.id,
      status: booking.status,
      clientId: booking.client_id,
      sellerId: booking.seller_id,
      buttonsCount: buttons.length,
      buttonKeys: buttons.map(btn => btn.key),
      user: user ? { id: user.id, email: user.email, role: user.role } : null
    });
    return buttons;
  };

  const getColumnBookings = (status) => {
    switch (status) {
      case 'draft':
        return bookings.filter(booking => booking.status === 'draft');
      case 'pending':
        return bookings.filter(booking => booking.status === 'pending');
      case 'confirmed':
        // Подтверждённые, готовые к передаче и переданные в аренду
        return bookings.filter(booking => ['confirmed', 'ready'].includes(booking.status));
      case 'in_progress':
        return bookings.filter(booking => booking.status === 'in_progress');
      case 'completed':
        // Только успешно завершённые
        return bookings.filter(booking => booking.status === 'completed');
      case 'cancelled':
        // Неудачные брони
        return bookings.filter(booking => ['rejected', 'cancelled'].includes(booking.status));
      default:
        return bookings.filter(booking => booking.status === status);
    }
  };

  const getColumnIcon = (status) => {
    switch (status) {
      case 'draft': return <FaClock />;
      case 'pending': return <FaClock />;
      case 'confirmed': return <FaCheckCircle />;
      case 'active': return <FaCheckCircle />;
      case 'completed': return <FaFlagCheckered />;
      case 'cancelled': return <FaTimes />;
      default: return <FaClock />;
    }
  };

  const getColumnTitle = (status) => {
    switch (status) {
      case 'draft': return 'Черновики';
      case 'pending': return 'Ожидают подтверждения';
      case 'confirmed': return 'Подтверждённые';
      case 'in_progress': return 'В аренде';
      case 'completed': return 'Завершённые';
      case 'cancelled': return 'Отменённые / Отклонённые';
      default: return status;
    }
  };

  const showConfirmModal = (action, bookingId, modalConfig) => {
    setModalState({
      isOpen: true,
      action,
      bookingId,
      title: modalConfig.title,
      content: modalConfig.content,
      variant: modalConfig.variant
    });
  };

  const closeModal = () => {
    setModalState({
      isOpen: false,
      action: null,
      bookingId: null,
      title: '',
      content: '',
      variant: 'primary'
    });
  };

  const confirmAction = async () => {
    if (modalState.action && modalState.bookingId) {
      await handleAction(modalState.action, modalState.bookingId);
      closeModal();
    }
  };

  const handleSellerClick = (sellerEmail) => {
    // Пока просто показываем алерт, так как у нас нет ID продавца
    alert(`Переход к профилю продавца: ${sellerEmail}`);
    // navigate(`/seller/${sellerId}`); // Раскомментировать, когда будет ID
  };

  const openDetailsModal = (booking) => {
    setDetailsModal({
      isOpen: true,
      booking
    });
    setActiveTab('main'); // Устанавливаем активную вкладку по умолчанию
  };

  const closeDetailsModal = () => {
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
      modal.classList.remove('show');
      modal.classList.add('hide');
      
      setTimeout(() => {
        setDetailsModal({
          isOpen: false,
          booking: null
        });
        setActiveTab('main'); // Сбрасываем активную вкладку
      }, 300);
    } else {
      setDetailsModal({
        isOpen: false,
        booking: null
      });
      setActiveTab('main'); // Сбрасываем активную вкладку
    }
  };

  const toggleTheme = () => {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
  };

  const showTab = (tabName) => {
    setActiveTab(tabName);
  };

  const openContractModal = (booking, mode) => {
    console.log('📋 Opening contract modal:', { 
      bookingId: booking.id, 
      mode,
      contractType: booking.contract_type,
      deliveryType: booking.delivery_type,
      bookingData: booking
    });
    setContractModal({
      isOpen: true,
      booking,
      mode
    });
  };

  const closeContractModal = () => {
    setContractModal({ isOpen: false, booking: null, mode: 'client' });
  };



  const handleContractAgreement = async (contractData) => {
    try {
      console.log('📋 Подписание договора и выполнение действия...');
      
      // Выполняем действие с данными договора
      if (contractModal.mode === 'client') {
        // Клиент подписывает договор и отправляет продавцу
        await handleAction('submit', contractModal.booking.id, { contractData });
      } else if (contractModal.mode === 'seller') {
        // Продавец подписывает договор и подтверждает бронирование
        await handleAction('confirm', contractModal.booking.id, { contractData });
      }
      
      closeContractModal();
      
      // Показываем уведомление об успехе
      alert('Договор успешно подписан!');
      
    } catch (error) {
      console.error('❌ Ошибка при подписании договора:', error);
      alert('Произошла ошибка при подписании договора');
    }
  };

  // Простые функции для drag-and-drop
  const handleDragStart = (e, booking) => {
    console.log('🔄 Drag start:', booking.id);
    setDraggedBooking(booking);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', booking.id);
  };

  const handleDragEnd = (e) => {
    console.log('🔄 Drag end');
    setDraggedBooking(null);
    setDroppableStatus(null);
  };

  const handleDragOver = (e, status) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDroppableStatus(status);
  };

  const handleDragLeave = (e) => {
    setDroppableStatus(null);
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    setDroppableStatus(null);
    console.log('🎯 Drop on status:', targetStatus);

    if (!draggedBooking) {
      console.log('❌ No dragged booking');
      return;
    }

    console.log('📋 Dragged booking details:', {
      id: draggedBooking.id,
      status: draggedBooking.status,
      client_id: draggedBooking.client_id,
      seller_id: draggedBooking.seller_id,
      product_title: draggedBooking.product_title
    });

    if (draggedBooking.status === targetStatus) {
      console.log('❌ Same status, no action needed');
      return;
    }

    // Определяем действие на основе перехода статуса
    let action = null;
    let mode = null;
    
    if (draggedBooking.status === 'draft' && targetStatus === 'pending') {
      action = 'submit';
      mode = 'client';
    } else if (draggedBooking.status === 'pending' && targetStatus === 'confirmed') {
      action = 'confirm';
      mode = 'seller';
    } else if (draggedBooking.status === 'pending' && targetStatus === 'completed') {
      action = 'reject';
    } else if (['draft', 'pending', 'confirmed'].includes(draggedBooking.status) && targetStatus === 'completed') {
      action = 'cancel';
    }

    console.log('🎯 Determined action:', action, 'mode:', mode);
    console.log('🎯 Drag and drop details:', {
      draggedBookingId: draggedBooking.id,
      draggedStatus: draggedBooking.status,
      targetStatus,
      action,
      mode,
      user: user ? { id: user.id, email: user.email, role: user.role } : null
    });

    if (action && canPerformAction(draggedBooking, action)) {
      console.log('✅ Action allowed, checking if contract required...');
      
      // Для submit и confirm действий требуется подписание договора
      if (action === 'submit' || action === 'confirm') {
        console.log('📋 Opening contract modal for drag-and-drop...');
        openContractModal(draggedBooking, mode);
      } else {
        // Для других действий (reject, cancel) выполняем напрямую
        console.log('✅ Executing action directly...');
        await handleAction(action, draggedBooking.id);
      }
    } else {
      console.log('❌ Action not allowed or not found');
      if (action) {
        console.log('❌ Action found but not allowed for this user/booking');
        console.log('🔍 User details:', user);
        console.log('🔍 Booking details:', draggedBooking);
        console.log('🔍 Action check result:', canPerformAction(draggedBooking, action));
        alert('У вас нет прав для выполнения этого действия');
      } else {
        console.log('❌ No valid action found for this transition');
        alert('Недопустимый переход статуса');
      }
    }
  };



  const handleDownloadContract = async (bookingId) => {
    try {
      console.log('📄 Скачивание договора...');
      const response = await bookingsAPI.downloadContractPDF(bookingId);
      
      if (response.data.success) {
        console.log('✅ PDF договора готов к скачиванию');
        
        // Генерируем PDF на фронтенде
        const { generateContractPDF } = require('../utils/pdfGenerator');
        const contractData = response.data.contractData;
        
        // Создаем HTML шаблон для PDF
        const htmlTemplate = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <title>Договор аренды</title>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .section { margin-bottom: 20px; }
              .signature { margin-top: 40px; display: flex; justify-content: space-between; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>ДОГОВОР АРЕНДЫ № ${contractData.contractNumber}</h1>
              <p>от ${contractData.contractDate}</p>
            </div>
            
            <div class="section">
              <h2>Стороны договора:</h2>
              <p><strong>Арендодатель:</strong> ${contractData.contractData.ФИО_Арендодателя_или_НаименованиеЮЛ}</p>
              <p><strong>Арендатор:</strong> ${contractData.contractData.ФИО_Арендатора}</p>
            </div>
            
            <div class="section">
              <h2>Предмет договора:</h2>
              <p><strong>Товар:</strong> ${contractData.contractData.Название_декора}</p>
              <p><strong>Количество:</strong> ${contractData.contractData.Количество}</p>
              <p><strong>Срок аренды:</strong> ${contractData.contractData.Количество_суток} суток</p>
              <p><strong>Сумма:</strong> ${contractData.contractData.Сумма_аренды} ₽</p>
            </div>
            
            <div class="signature">
              <div>
                <p><strong>Арендодатель:</strong></p>
                <p>Подпись: ___________</p>
                <p>Дата: ${contractData.contractData.Дата_подписания_ДД_ММ_ГГГГ}</p>
              </div>
              <div>
                <p><strong>Арендатор:</strong></p>
                <p>Подпись: ___________</p>
                <p>Дата: ${contractData.contractData.Дата_подписания_ДД_ММ_ГГГГ}</p>
              </div>
            </div>
          </body>
          </html>
        `;
        
        // Генерируем и скачиваем PDF
        await generateContractPDF(contractData.contractData, htmlTemplate, `Договор_аренды_${contractData.contractNumber}`);
        
      } else {
        console.error('❌ Ошибка подготовки PDF:', response.data.error);
        alert('Ошибка подготовки PDF: ' + response.data.error);
      }
    } catch (error) {
      console.error('❌ Ошибка при скачивании договора:', error);
      alert('Произошла ошибка при скачивании договора');
    }
  };

  if (loading) {
    return <LoadingSpinner>Загрузка бронирований...</LoadingSpinner>;
  }

      const columns = ['draft', 'pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];

  return (
    <>
      <BookingsContainer>
        
        
        <PageHeader>
          <BackButton onClick={() => navigate(-1)}>
            <FaArrowLeft />
            Назад
          </BackButton>
          <PageTitle>
            {user && user.role === 'admin' ? 'Все бронирования (Админ)' : 'Мои бронирования'}
          </PageTitle>
          {user && user.role === 'admin' && (
            <div style={{ 
              background: '#fef3c7', 
              color: '#92400e', 
              padding: '0.5rem 1rem', 
              borderRadius: '8px', 
              fontSize: '0.875rem',
              marginLeft: 'auto'
            }}>
              👑 Администратор: просмотр всех бронирований
            </div>
          )}
          {user && user.role === 'admin' && (
            <button
              onClick={handleDeleteAllBookings}
              style={{
                background: '#dc2626',
                color: 'white',
                border: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginLeft: '1rem',
                transition: 'background-color 0.3s ease'
              }}
              onMouseEnter={(e) => e.target.style.background = '#b91c1c'}
              onMouseLeave={(e) => e.target.style.background = '#dc2626'}
            >
              🗑️ Удалить все бронирования
            </button>
          )}
        </PageHeader>



        <KanbanBoard>
          {columns.map(status => {
            const columnBookings = getColumnBookings(status);
            
            return (
                             <KanbanColumn 
                 key={status} 
                 status={status}
                 className={droppableStatus === status ? 'droppable' : ''}
               >
                 <ColumnHeader>
                   <ColumnIcon status={status}>
                     {getColumnIcon(status)}
                   </ColumnIcon>
                   <ColumnTitle>{getColumnTitle(status)}</ColumnTitle>
                   <ColumnCount>{columnBookings.length}</ColumnCount>
                 </ColumnHeader>
                 
                 <CardsContainer
                   onDragOver={(e) => handleDragOver(e, status)}
                   onDragLeave={handleDragLeave}
                   onDrop={(e) => handleDrop(e, status)}
                 >
                  {columnBookings.length === 0 ? (
                    <EmptyColumn>
                      Нет бронирований
                    </EmptyColumn>
                  ) : (
                    columnBookings.map(booking => (
                                             <BookingCard 
                         key={booking.id} 
                         status={booking.status}
                         draggable={true}
                         onDragStart={(e) => handleDragStart(e, booking)}
                         onDragEnd={handleDragEnd}
                         className={draggedBooking?.id === booking.id ? 'dragging' : ''}
                         onClick={() => openDetailsModal(booking)}
                       >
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
                          {booking.payment_required && (
                            <DetailRow>
                              <DetailLabel>Оплата:</DetailLabel>
                              <DetailValue style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#92400e' }}>
                                <FaCreditCard /> Требуется оплата
                              </DetailValue>
                            </DetailRow>
                          )}
                          <DetailRow>
                            <DetailLabel>Количество дней:</DetailLabel>
                            <DetailValue>{booking.total_days} дней</DetailValue>
                          </DetailRow>
                          <DetailRow>
                            <DetailLabel>Продавец:</DetailLabel>
                                                         <SellerName onClick={(e) => {
                               e.stopPropagation();
                               handleSellerClick(booking.seller_email);
                             }}>
                              <FaUser />
                              {booking.seller_first_name} {booking.seller_last_name}
                            </SellerName>
                          </DetailRow>
                        </BookingDetails>
                        
                        <StatusBadge status={booking.status}>
                          {getStatusText(booking.status)}
                        </StatusBadge>
                        {booking.payment_required && (
                          <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#92400e', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <FaCreditCard /> Оплата будет доступна в следующей версии
                          </div>
                        )}
                        
                        
                        
                        {(() => {
                          const canSee = canSeeActionButtons(booking);
                          const buttons = getActionButtons(booking);
                          console.log(`🎯 Card ${booking.id} buttons:`, {
                            canSee,
                            buttonsCount: buttons.length,
                            bookingStatus: booking.status,
                            userEmail: user?.email,
                            userRole: user?.role,
                            clientEmail: booking.client_email,
                            sellerEmail: booking.seller_email,
                            willRender: canSee && buttons.length > 0
                          });
                          return canSee && buttons.length > 0 ? (
                            <ActionButtons>
                              {buttons}
                            </ActionButtons>
                          ) : null;
                        })()}
                      </BookingCard>
                    ))
                  )}
                </CardsContainer>
              </KanbanColumn>
            );
          })}
        </KanbanBoard>
      </BookingsContainer>

             {/* Модальное окно подтверждения */}
       {modalState.isOpen && (
         <ModalOverlay onClick={closeModal}>
           <Modal onClick={(e) => e.stopPropagation()}>
             <ModalTitle>
               {modalState.variant === 'danger' ? <FaExclamationTriangle style={{ color: '#dc2626' }} /> : <FaCheck style={{ color: '#2563eb' }} />}
               {modalState.title}
             </ModalTitle>
             <ModalContent>
               {modalState.content}
             </ModalContent>
             <ModalButtons>
               <ModalButton className="cancel" onClick={closeModal}>
                 Отмена
               </ModalButton>
               <ModalButton 
                 className="confirm" 
                 variant={modalState.variant}
                 onClick={confirmAction}
               >
                 Подтвердить
               </ModalButton>
             </ModalButtons>
           </Modal>
         </ModalOverlay>
       )}

       {/* Модальное окно деталей бронирования */}
       {detailsModal.isOpen && detailsModal.booking && (
         <ModalOverlay onClick={closeDetailsModal} className="modal-overlay show">
           <DetailsModal onClick={(e) => e.stopPropagation()}>
             {/* Переключатель темы */}
             <ThemeToggleContainer>
               <span>Светлая</span>
               <ThemeToggle onClick={toggleTheme}></ThemeToggle>
               <span>Тёмная</span>
             </ThemeToggleContainer>

             <DetailsModalHeader>
               <DetailsModalTitle>
                 {generateBookingNumber(detailsModal.booking.id)}
               </DetailsModalTitle>
               <CloseButton onClick={closeDetailsModal}>
                 ×
               </CloseButton>
             </DetailsModalHeader>

             {/* Вкладки */}
             <TabContainer>
               <Tab 
                 className={activeTab === 'main' ? 'active' : ''} 
                 onClick={() => showTab('main')}
               >
                 Основная информация
               </Tab>
               <Tab 
                 className={activeTab === 'financial' ? 'active' : ''} 
                 onClick={() => showTab('financial')}
               >
                 Финансовая информация
               </Tab>
             </TabContainer>

             {/* Основная информация */}
             <TabContent 
               id="main" 
               className={activeTab === 'main' ? 'active' : ''}
             >
               <DetailsRow>
                 <DetailsLabel>Статус:</DetailsLabel>
                 <DetailsStatus>
                   <StatusBadge status={detailsModal.booking.status}>
                     {getStatusText(detailsModal.booking.status)}
                   </StatusBadge>
                 </DetailsStatus>
               </DetailsRow>

               <DetailsRow>
                 <DetailsLabel>Товар:</DetailsLabel>
                 <DetailsValue>{detailsModal.booking.product_title}</DetailsValue>
               </DetailsRow>

               <DetailsRow>
                 <DetailsLabel>Дата создания:</DetailsLabel>
                 <DetailsValue>{formatDateTime(detailsModal.booking.created_at)}</DetailsValue>
               </DetailsRow>

               <DetailsRow>
                 <DetailsLabel>Период аренды:</DetailsLabel>
                 <DetailsValue>
                   {formatDate(detailsModal.booking.start_date)} - {formatDate(detailsModal.booking.end_date)}
                 </DetailsValue>
               </DetailsRow>

               <DetailsRow>
                 <DetailsLabel>Количество дней:</DetailsLabel>
                 <DetailsValue>{detailsModal.booking.total_days} дней</DetailsValue>
               </DetailsRow>
             </TabContent>

             {/* Финансовая информация */}
             <TabContent 
               id="financial"
               className={activeTab === 'financial' ? 'active' : ''}
             >
               <DetailsRow>
                 <DetailsLabel>Цена за день:</DetailsLabel>
                 <DetailsValue>{formatPrice(detailsModal.booking.price_per_day)} ₽</DetailsValue>
               </DetailsRow>

               <DetailsRow>
                 <DetailsLabel>Общая сумма:</DetailsLabel>
                 <DetailsValue>{formatPrice(detailsModal.booking.total_amount)} ₽</DetailsValue>
               </DetailsRow>

               <DetailsRow>
                 <DetailsLabel>Сумма залога:</DetailsLabel>
                 <DetailsValue>{formatPrice(detailsModal.booking.deposit_amount || 0)} ₽</DetailsValue>
               </DetailsRow>
             </TabContent>

             {/* Договор аренды */}
             <ContractSection>
               <ContractHeader>Договор аренды</ContractHeader>
               <DetailsRow>
                 <DetailsLabel>Статус клиента:</DetailsLabel>
                 <DetailsValue>
                   {(() => {
                     // Проверяем все источники данных о подписи клиента
                     const clientSigned = detailsModal.booking.client_agreement_accepted === true || 
                                          detailsModal.booking.client_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН' ||
                                          detailsModal.booking.seller_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН';
                     
                     if (clientSigned) {
                       const signDate = detailsModal.booking.client_agreement_accepted_at ||
                                       detailsModal.booking.client_contract_data?.['Дата_согласия_клиента'] ||
                                       detailsModal.booking.seller_contract_data?.['Дата_согласия_клиента'];
                       return (
                         <span style={{ color: '#10b981', fontWeight: 'bold' }}>
                            ✅ Подписан {signDate && `(${signDate.includes?.('.') ? signDate : new Date(signDate).toLocaleString('ru-RU')})`}
                          </span>
                       );
                     } else {
                       return <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>⏳ Ожидает подписи</span>;
                     }
                   })()}
                 </DetailsValue>
               </DetailsRow>

               <DetailsRow>
                 <DetailsLabel>Статус продавца:</DetailsLabel>
                 <DetailsValue>
                   {(() => {
                     // Проверяем все источники данных о подписи продавца
                     const sellerSigned = detailsModal.booking.seller_agreement_accepted === true || 
                                          detailsModal.booking.seller_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН' ||
                                          detailsModal.booking.client_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН';
                     
                     if (sellerSigned) {
                       const signDate = detailsModal.booking.seller_agreement_accepted_at ||
                                       detailsModal.booking.seller_contract_data?.['Дата_согласия_продавца'] ||
                                       detailsModal.booking.client_contract_data?.['Дата_согласия_продавца'];
                       return (
                         <span style={{ color: '#10b981', fontWeight: 'bold' }}>
                            ✅ Подписан {signDate && `(${signDate.includes?.('.') ? signDate : new Date(signDate).toLocaleString('ru-RU')})`}
                          </span>
                       );
                     } else {
                       return <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>⏳ Ожидает подписи</span>;
                     }
                   })()}
                 </DetailsValue>
               </DetailsRow>
             </ContractSection>

             {/* Действия */}
             <Actions>
               <ActionBtn 
                 className="btn-view"
                 onClick={() => openContractModal(detailsModal.booking, 'view')}
               >
                 Просмотреть договор
               </ActionBtn>
               
               {(() => {
                 // Проверяем все источники данных о подписи (как в статусах выше)
                 const clientSigned = detailsModal.booking.client_agreement_accepted === true || 
                                    detailsModal.booking.client_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН' ||
                                    detailsModal.booking.seller_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН';
                 
                 const sellerSigned = detailsModal.booking.seller_agreement_accepted === true || 
                                    detailsModal.booking.seller_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН' ||
                                    detailsModal.booking.client_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН';
                 
                 return clientSigned && sellerSigned && (
                   <ActionBtn 
                     className="btn-download"
                     onClick={() => handleDownloadContract(detailsModal.booking.id)}
                   >
                     Скачать PDF
                   </ActionBtn>
                 );
               })()}
             </Actions>

             {/* Дополнительная информация */}
             {detailsModal.booking.pickup_notes && (
               <DetailsSection>
                 <DetailsSectionTitle>Дополнительная информация</DetailsSectionTitle>
                 <div style={{ padding: '0.5rem 0' }}>
                   <DetailsLabel>Примечания к передаче:</DetailsLabel>
                   <div style={{ marginTop: '0.5rem', padding: '0.75rem', background: '#f9fafb', borderRadius: '6px', fontSize: '0.875rem' }}>
                     {detailsModal.booking.pickup_notes || 'Не указано'}
                   </div>
                 </div>
               </DetailsSection>
             )}

             {/* Даты */}
             {detailsModal.booking.confirmed_at && (
               <DetailsRow>
                 <DetailsLabel>Дата подтверждения:</DetailsLabel>
                 <DetailsValue>{formatDateTime(detailsModal.booking.confirmed_at)}</DetailsValue>
               </DetailsRow>
             )}

             {detailsModal.booking.cancelled_at && (
               <DetailsRow>
                 <DetailsLabel>Дата отмены:</DetailsLabel>
                 <DetailsValue>{formatDateTime(detailsModal.booking.cancelled_at)}</DetailsValue>
               </DetailsRow>
             )}

             {/* Дата подтверждения */}
             {detailsModal.booking.confirmed_at && (
               <DateInfo>
                 Дата подтверждения: {formatDateTime(detailsModal.booking.confirmed_at)}
               </DateInfo>
             )}
           </DetailsModal>
         </ModalOverlay>
       )}

       {/* Модальное окно договора */}
       <ContractModal
         isOpen={contractModal.isOpen}
         onClose={closeContractModal}
         booking={contractModal.booking}
         user={user}
         onAgree={handleContractAgreement}
         mode={contractModal.mode}
       />


     </>
   );
 }

export default BookingsPage; 