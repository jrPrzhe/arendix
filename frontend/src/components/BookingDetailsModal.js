import React, { useState } from 'react';
import styled from 'styled-components';
import { FaTimes, FaEye, FaDownload, FaCheck, FaClock, FaBan } from 'react-icons/fa';
import { useTheme } from '../utils/themeContext';
import BookingLifecycleTimeline from './BookingLifecycleTimeline';
import RejectionReasonModal from './RejectionReasonModal';

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: var(--bg-overlay);
  z-index: 9999;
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

const ModalContent = styled.div`
  background: var(--bg-card);
  border-radius: 16px;
  box-shadow: var(--shadow-lg);
  max-width: 1000px;
  width: 100%;
  padding: 24px;
  transform: scale(0.95);
  animation: growIn 0.3s ease forwards;
  min-height: 600px;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--border-primary);

  @keyframes growIn {
    from { transform: scale(0.95); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
  }

  @keyframes shrinkOut {
    from { transform: scale(1); opacity: 1; }
    to { transform: scale(0.95); opacity: 0; }
  }

  &.hide {
    animation: shrinkOut 0.3s ease forwards;
  }
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const ModalTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 400px;
  margin: 0;
`;

const TwoColumnLayout = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-top: 24px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 16px;
  }
`;

const LeftColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const RightColumn = styled.div`
  display: flex;
  flex-direction: column;
`;

const SectionTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 2px solid var(--border-primary);
`;

const CloseButton = styled.button`
  cursor: pointer;
  font-size: 24px;
  color: var(--text-secondary);
  background: none;
  border: none;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  transition: all 0.2s ease;

  &:hover {
    color: var(--text-primary);
    background: var(--bg-tertiary);
  }
`;

const InfoRow = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 14px;
`;

const InfoLabel = styled.div`
  color: var(--text-secondary);
  font-weight: 500;
  flex: 1;
`;

const InfoValue = styled.div`
  color: var(--text-primary);
  text-align: right;
  flex: 1;
`;

const StatusBadge = styled.span`
  padding: 4px 8px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
  display: inline-block;
`;

const StatusCompleted = styled(StatusBadge)`
  background-color: var(--accent-success);
  color: white;
`;

const StatusSuccess = styled(StatusBadge)`
  background-color: var(--accent-success);
  color: white;
`;



const ContractSection = styled.div`
  margin-top: 24px;
  border-top: 1px solid var(--border-primary);
  padding-top: 16px;
`;

const ContractHeader = styled.h3`
  font-size: 16px;
  margin-bottom: 12px;
  color: var(--text-primary);
`;

const ContractStatus = styled.div`
  font-size: 14px;
  color: var(--text-secondary);
`;

const Actions = styled.div`
  margin-top: 16px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const ActionBtn = styled.button`
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 8px;

  &.btn-view {
    background-color: var(--accent-info);
    color: white;
  }

  &.btn-download {
    background-color: var(--accent-success);
    color: white;
  }

  &:hover {
    transform: translateY(-1px);
    box-shadow: var(--shadow-md);
  }

  &:active {
    transform: translateY(0);
  }
`;



const StageActionButton = styled.button`
  padding: 6px 12px;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-left: 8px;
  
  &.confirm {
    background: var(--accent-success);
    color: white;
    
    &:hover {
      background: #10b981;
      transform: translateY(-1px);
    }
  }
  
  &.reject {
    background: var(--accent-danger);
    color: white;
    
    &:hover {
      background: #dc2626;
      transform: translateY(-1px);
    }
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none !important;
  }
`;



const FileUploadContainer = styled.div`
  margin-left: 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const FileUploadInput = styled.input`
  display: none;
`;

const FileUploadButton = styled.button`
  padding: 6px 12px;
  border: 2px dashed #ddd;
  border-radius: 6px;
  background: #f9f9f9;
  color: #666;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #007bff;
    background: #f0f8ff;
    color: #007bff;
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const UploadedFileInfo = styled.div`
  padding: 8px 12px;
  background: #e8f5e8;
  border: 1px solid #d4edda;
  border-radius: 6px;
  font-size: 12px;
  color: #155724;
  display: flex;
  align-items: center;
  gap: 8px;
  
  img {
    max-width: 50px;
    max-height: 50px;
    border-radius: 4px;
    border: 1px solid #ccc;
  }
  
  .file-info {
    flex: 1;
  }
  
  .file-name {
    font-weight: 500;
    margin-bottom: 2px;
  }
  
  .file-size {
    color: #6c757d;
    font-size: 11px;
  }
`;

const BookingDetailsModal = ({ 
  isOpen, 
  onClose, 
  booking, 
  onViewContract, 
  onDownloadContract,
  onStatusChange,
  userRole = 'client' // 'client' или 'seller'
}) => {
  const { isDark } = useTheme();
  const [showRejectionModal, setShowRejectionModal] = useState(false);

  if (!isOpen || !booking) return null;

  const handleClose = () => {
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
      modal.classList.remove('show');
      modal.classList.add('hide');
      
      setTimeout(() => {
        onClose();
      }, 300);
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'draft': return 'Черновик';
      case 'pending': return 'Ожидает подтверждения';
      case 'confirmed': return 'Подтвержден';
      case 'completed': return 'Завершено';
      case 'cancelled': return 'Отменено';
      default: return status;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'draft': return 'var(--text-muted)';
      case 'pending': return 'var(--accent-warning)';
      case 'confirmed': return 'var(--accent-success)';
      case 'completed': return 'var(--accent-success)';
      case 'cancelled': return 'var(--accent-danger)';
      default: return 'var(--text-muted)';
    }
  };

  // Отладочный вывод данных бронирования
  console.log('📋 BookingDetailsModal данные:', {
    booking_id: booking.id,
    status: booking.status,
    payment_receipt: booking.payment_receipt,
    payment_receipt_url: booking.payment_receipt_url,
    payment_uploaded_at: booking.payment_uploaded_at,
    rejection_reason: booking.rejection_reason,
    userRole,
    onStatusChange: !!onStatusChange
  });

  const calculateDays = () => {
    if (!booking.start_date || !booking.end_date) return 0;
    const start = new Date(booking.start_date);
    const end = new Date(booking.end_date);
    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Определяем доступные действия для текущей роли и статуса
  const canConfirmStage = (stage) => {
    if (!onStatusChange) return false;
    
    const currentStatus = booking.status;
    
    // Отладочный вывод
    console.log('🔍 canConfirmStage проверка:', {
      stage,
      userRole,
      currentStatus,
      payment_receipt: booking.payment_receipt,
      hasPaymentReceipt: !!booking.payment_receipt
    });
    
    // Логика для продавца
    if (userRole === 'seller') {
      switch (stage) {
        case 'pending':
          return currentStatus === 'pending'; // Может подтвердить или отклонить заявку
        case 'paid':
          const canConfirmPayment = currentStatus === 'payment_pending' && !!booking.payment_receipt;
          console.log('💰 Проверка подтверждения оплаты:', {
            canConfirmPayment,
            currentStatus,
            hasReceipt: !!booking.payment_receipt
          });
          return canConfirmPayment; // Может подтвердить оплату после загрузки чека
        case 'ready':
          return currentStatus === 'paid'; // Может подтвердить готовность к передаче
        case 'completed':
          return currentStatus === 'in_progress'; // Может подтвердить возврат товара
        default:
          return false;
      }
    }
    
    // Логика для клиента
    if (userRole === 'client') {
      switch (stage) {
        case 'payment_pending':
          return currentStatus === 'confirmed'; // Может загрузить чек об оплате
        case 'in_progress':
          return currentStatus === 'ready'; // Может подтвердить получение товара
        default:
          return false;
      }
    }
    
    return false;
  };

  const handleStageAction = (action, nextStatus, stage) => {
    if (action === 'reject' && stage === 'pending') {
      // Открываем модальное окно для ввода причины отклонения
      setShowRejectionModal(true);
    } else if (onStatusChange) {
      onStatusChange(booking.id, nextStatus);
    }
  };

  const handleRejectWithReason = (reason) => {
    console.log('🚫 handleRejectWithReason вызван:', {
      booking_id: booking.id,
      reason,
      onStatusChange: !!onStatusChange
    });
    
    if (onStatusChange) {
      onStatusChange(booking.id, 'rejected', { rejection_reason: reason });
    }
  };

  const handleFileUpload = async (file) => {
    try {
      if (!file) return;

      // Проверяем тип файла (изображения)
      if (!file.type.startsWith('image/')) {
        alert('Пожалуйста, загрузите изображение чека или скриншота перевода');
        return;
      }

      // Проверяем размер файла (максимум 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Размер файла не должен превышать 5MB');
        return;
      }

      console.log('Загружаем файл:', file.name);
      
      // Создаем URL для предварительного просмотра
      const fileUrl = URL.createObjectURL(file);
      
      // После успешной "загрузки" обновляем статус на payment_pending
      if (onStatusChange) {
        await onStatusChange(booking.id, 'payment_pending', { 
          payment_receipt: file.name,
          payment_receipt_url: fileUrl
        });
      }

    } catch (error) {
      console.error('Ошибка загрузки файла:', error);
      alert('Ошибка загрузки файла. Попробуйте снова.');
    }
  };



  return (
    <ModalOverlay className="modal-overlay show" onClick={handleClose}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>Детали бронирования</ModalTitle>
          <CloseButton onClick={handleClose}>
            <FaTimes />
          </CloseButton>
        </ModalHeader>

        {/* Контейнер для двух столбцов */}
        <TwoColumnLayout>
          {/* Левый столбец - Детали бронирования */}
          <LeftColumn>
            <SectionTitle>Детали бронирования</SectionTitle>

        {/* Основная информация */}
        <InfoRow>
          <InfoLabel>Номер бронирования:</InfoLabel>
          <InfoValue>#{booking.id}</InfoValue>
        </InfoRow>
        <InfoRow>
          <InfoLabel>Товар:</InfoLabel>
          <InfoValue>{booking.product_name || booking.product_title}</InfoValue>
        </InfoRow>
        <InfoRow>
          <InfoLabel>Продавец:</InfoLabel>
          <InfoValue>{booking.seller_name}</InfoValue>
        </InfoRow>
        <InfoRow>
          <InfoLabel>Дата начала:</InfoLabel>
          <InfoValue>
            {new Date(booking.start_date).toLocaleDateString('ru-RU')}
          </InfoValue>
        </InfoRow>
        <InfoRow>
          <InfoLabel>Дата окончания:</InfoLabel>
          <InfoValue>
            {new Date(booking.end_date).toLocaleDateString('ru-RU')}
          </InfoValue>
        </InfoRow>
        <InfoRow>
          <InfoLabel>Количество дней:</InfoLabel>
          <InfoValue>{calculateDays()} дней</InfoValue>
        </InfoRow>

        {/* Статус */}
        <InfoRow>
          <InfoLabel>Статус:</InfoLabel>
          <InfoValue>
            <StatusBadge style={{ background: getStatusColor(booking.status) }}>
              {getStatusText(booking.status)}
            </StatusBadge>
          </InfoValue>
        </InfoRow>



        {/* Договор аренды */}
        <ContractSection>
          <ContractHeader>Договор аренды</ContractHeader>
          <InfoRow>
            <InfoLabel>Клиент:</InfoLabel>
            <InfoValue>
                  {(() => {
                    // Проверяем все источники данных о подписи клиента (как в таблице)
                    const clientSigned = booking.client_agreement_accepted === true || 
                                       booking.client_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН' ||
                                       booking.seller_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН';
                    
                    return clientSigned ? (
                <StatusSuccess>
                  Подписан {booking.client_agreement_accepted_at && 
                    new Date(booking.client_agreement_accepted_at).toLocaleDateString('ru-RU')
                  }
                </StatusSuccess>
              ) : (
                <StatusBadge style={{ background: 'var(--accent-warning)', color: 'white' }}>
                  Ожидает подписи
                </StatusBadge>
                    );
                  })()}
            </InfoValue>
          </InfoRow>
          <InfoRow>
            <InfoLabel>Продавец:</InfoLabel>
            <InfoValue>
                  {(() => {
                    // Проверяем все источники данных о подписи продавца (как в таблице)
                    const sellerSigned = booking.seller_agreement_accepted === true || 
                                       booking.seller_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН' ||
                                       booking.client_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН';
                    
                    return sellerSigned ? (
                <StatusSuccess>
                  Подписан {booking.seller_agreement_accepted_at && 
                    new Date(booking.seller_agreement_accepted_at).toLocaleDateString('ru-RU')
                  }
                </StatusSuccess>
              ) : (
                <StatusBadge style={{ background: 'var(--accent-warning)', color: 'white' }}>
                  Ожидает подписи
                </StatusBadge>
                    );
                  })()}
            </InfoValue>
          </InfoRow>
          <Actions>
            <ActionBtn 
              className="btn-view" 
              onClick={() => onViewContract && onViewContract(booking)}
            >
              <FaEye />
              Просмотреть договор
            </ActionBtn>
                {(() => {
                  // Проверяем все источники данных о подписи (как в статусах выше)
                  const clientSigned = booking.client_agreement_accepted === true || 
                                     booking.client_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН' ||
                                     booking.seller_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН';
                  
                  const sellerSigned = booking.seller_agreement_accepted === true || 
                                     booking.seller_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН' ||
                                     booking.client_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН';
                  
                  return clientSigned && sellerSigned && (
              <ActionBtn 
                className="btn-download" 
                onClick={() => onDownloadContract && onDownloadContract(booking.id)}
              >
                <FaDownload />
                Скачать PDF
              </ActionBtn>
                  );
                })()}
          </Actions>
        </ContractSection>

        {/* Финансовая информация */}
        <InfoRow>
          <InfoLabel>Сумма за день:</InfoLabel>
          <InfoValue>₽{booking.price_per_day || 0}</InfoValue>
        </InfoRow>
        <InfoRow>
          <InfoLabel>Общая сумма:</InfoLabel>
          <InfoValue style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--accent-primary)' }}>
            ₽{booking.total_amount}
          </InfoValue>
        </InfoRow>
        <InfoRow>
          <InfoLabel>Депозит:</InfoLabel>
          <InfoValue>₽{booking.deposit_amount || 0}</InfoValue>
        </InfoRow>
        <InfoRow>
          <InfoLabel>Дата создания:</InfoLabel>
          <InfoValue>
            {new Date(booking.created_at).toLocaleDateString('ru-RU', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </InfoValue>
        </InfoRow>
          </LeftColumn>

          {/* Правый столбец - Жизненный цикл заказа */}
          <RightColumn>
            <SectionTitle>Жизненный цикл заказа</SectionTitle>
            <BookingLifecycleTimeline 
              booking={booking}
              onStageAction={handleStageAction}
              canConfirmStage={canConfirmStage}
              userRole={userRole || 'client'}
            />
          </RightColumn>
        </TwoColumnLayout>
      </ModalContent>
      
      {/* Модальное окно для ввода причины отклонения */}
      <RejectionReasonModal
        isOpen={showRejectionModal}
        onClose={() => setShowRejectionModal(false)}
        onReject={handleRejectWithReason}
        booking={booking}
      />
    </ModalOverlay>
  );
};

export default BookingDetailsModal;
