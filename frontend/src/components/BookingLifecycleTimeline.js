import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  Package, 
  Rocket, 
  CheckSquare,
  Download,
  Star
} from 'lucide-react';

const LifecycleContainer = styled.div`
  padding: 24px;
  background-color: var(--bg-secondary);
  border-radius: 12px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-secondary);
`;



const Timeline = styled.div`
  position: relative;
  padding-left: 30px;
  margin: 0 0 24px 0;
  
  &::before {
    content: '';
    position: absolute;
    left: 12px;
    top: 0;
    bottom: 0;
    width: 2px;
    background: linear-gradient(180deg, #10b981 0%, #3b82f6 25%, #6b7280 50%, #6b7280 100%);
    border-radius: 2px;
  }
`;

const TimelineItem = styled.div`
  position: relative;
  padding: 16px 0;
  opacity: 0.6;
  transition: all 0.3s ease;
  
  &.completed {
    opacity: 1;
  }
  
  &.active {
    opacity: 1;
  }
  
  &::before {
    content: '';
    position: absolute;
    left: -34px;
    top: 12px;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    border: 2px solid #374151;
    background: #374151;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1;
    transition: all 0.3s ease;
  }
  
  &.completed::before {
    background: #10b981;
    border-color: #10b981;
  }
  
  &.active::before {
    background: #10b981;
    border-color: #10b981;
  }
`;

const TimelineIcon = styled.div`
  position: absolute;
  left: -28px;
  top: 8px;
  width: 16px;
  height: 16px;
  color: #9ca3af;
  opacity: 0.8;
  transition: all 0.3s ease;
  z-index: 2;
  
  ${TimelineItem}.completed &,
  ${TimelineItem}.active & {
    color: #ffffff;
    opacity: 1;
  }
`;

const TimelineContent = styled.div`
  padding-left: 8px;
`;

const TimelineTitle = styled.h4`
  font-weight: 600;
  margin-bottom: 4px;
  color: #d1d5db;
  transition: all 0.3s ease;
  font-size: 14px;
  
  ${TimelineItem}.completed &,
  ${TimelineItem}.active & {
    color: #10b981;
  }
`;

const TimelineDescription = styled.p`
  font-size: 12px;
  color: #9ca3af;
  line-height: 1.4;
  margin-bottom: 12px;
`;

const TimelineDate = styled.span`
  font-size: 11px;
  color: #9ca3af;
  margin-left: 8px;
`;

const TimelineActions = styled.div`
  margin-top: 12px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const ActionButton = styled.button`
  padding: 6px 12px;
  border: none;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 4px;
  
  &.primary {
    background: #8b5cf6;
    color: white;
    
    &:hover {
      background: #7c3aed;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
    }
  }
  
  &.secondary {
    background: #6b7280;
    color: white;
    
    &:hover {
      background: #4b5563;
      transform: translateY(-1px);
    }
  }
  
  &.success {
    background: #10b981;
    color: white;
    
    &:hover {
      background: #059669;
      transform: translateY(-1px);
    }
  }
  
  &.danger {
    background: #ef4444;
    color: white;
    
    &:hover {
      background: #dc2626;
      transform: translateY(-1px);
    }
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none !important;
  }
`;

const Arrow = styled.div`
  position: absolute;
  left: 12px;
  width: 20px;
  height: 2px;
  background: transparent;
  border: 1px dashed #6b7280;
  opacity: 0;
  transform: scaleX(0);
  transform-origin: left;
  transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1;
  
  &.active {
    opacity: 1;
    transform: scaleX(1);
    border-color: #10b981;
    background: #10b981;
    animation: arrowPulse 2s ease-in-out infinite;
  }
  
  &.completed {
    border-color: #10b981;
    background: #10b981;
    opacity: 1;
    transform: scaleX(1);
  }
  
  &:hover {
    transform: scaleX(1.1);
  }
  
  @keyframes arrowPulse {
    0%, 100% {
      opacity: 1;
      transform: scaleX(1);
    }
    50% {
      opacity: 0.7;
      transform: scaleX(1.05);
    }
  }
`;

const ProgressInfo = styled.div`
  margin-top: 24px;
  padding: 16px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-secondary);
  border-radius: 8px;
  text-align: center;
`;

const ProgressLabel = styled.div`
  font-size: 12px;
  color: #9ca3af;
  margin-bottom: 4px;
`;

const ProgressValue = styled.div`
  font-weight: 600;
  font-size: 14px;
  color: #10b981;
`;

const StatusBadge = styled.span`
  display: inline-block;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-top: 8px;
  
  &.status-completed {
    background: #6b7280;
    color: #374151;
  }
  
  &.status-pending {
    background: #fbbf24;
    color: #92400e;
  }
  
  &.status-confirmed {
    background: #10b981;
    color: #064e3b;
  }
`;

const RejectionInfo = styled.div`
  margin-top: 12px;
  padding: 8px 12px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 6px;
  border-left: 3px solid #ef4444;
`;

const RejectionLabel = styled.div`
  font-size: 11px;
  font-weight: 600;
  color: #ef4444;
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const RejectionReason = styled.div`
  font-size: 12px;
  color: #dc2626;
  line-height: 1.3;
  word-wrap: break-word;
`;

const ReasonButton = styled.button`
  background: var(--accent-warning);
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 8px;
  
  &:hover {
    background: #d97706;
    transform: translateY(-1px);
  }
  
  &:active {
    transform: translateY(0);
  }
`;

const BookingLifecycleTimeline = ({ booking, onStageAction, canConfirmStage, userRole = 'client' }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [arrowsAnimated, setArrowsAnimated] = useState(false);
  const [showRejectionReason, setShowRejectionReason] = useState(false);

  // Отладочный вывод для проверки данных об отклонении
  console.log('🔄 BookingLifecycleTimeline данные:', {
    booking_id: booking.id,
    status: booking.status,
    rejection_reason: booking.rejection_reason,
    rejection_reason_text: booking.rejection_reason_text,
    reason: booking.reason,
    comment: booking.comment,
    userRole
  });

  // Определяем текущий шаг на основе статуса бронирования
  useEffect(() => {
    let step = 1; // Черновик
    
    // Если это черновик и клиент еще не подписал, то это активный этап
    if (booking.status === 'draft' || !booking.status) {
      const clientSigned = booking.client_agreement_accepted === true || 
                          booking.client_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН' ||
                          booking.seller_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН';
      
      if (!clientSigned) {
        step = 1; // Черновик - активный этап
      } else {
        step = 2; // Черновик завершен, переходим к следующему
      }
    } else if (booking.status === 'pending') {
      step = 2; // Ожидает подтверждения
    } else if (['confirmed', 'paid'].includes(booking.status)) {
      step = 3; // Подтвержден
    } else if (booking.status === 'ready') {
      step = 4; // Готов к передаче
    } else if (booking.status === 'in_progress') {
      step = 5; // В аренде
    } else if (booking.status === 'completed') {
      step = 6; // Завершено
    }
    
    setCurrentStep(step);
  }, [booking.status, booking.client_agreement_accepted, booking.client_contract_data, booking.seller_contract_data]);

  // Функция для определения, является ли этап активным (текущим)
  const isStageActive = (stage) => {
    if (stage === 'draft') {
      // Черновик активен, если клиент еще не подписал
      const clientSigned = booking.client_agreement_accepted === true || 
                          booking.client_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН' ||
                          booking.seller_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН';
      return !clientSigned;
    }
    
    if (stage === 'pending') {
      // Ожидает подтверждения активен, если статус pending
      return booking.status === 'pending';
    }
    
    if (stage === 'confirmed') {
      // Подтвержден активен, если статус confirmed и клиент подписал, но продавец еще нет
      const clientSigned = booking.client_agreement_accepted === true || 
                          booking.client_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН' ||
                          booking.seller_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН';
      const sellerSigned = booking.seller_agreement_accepted === true || 
                           booking.client_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН' ||
                           booking.seller_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН';
      return booking.status === 'confirmed' && clientSigned && !sellerSigned;
    }
    
    if (stage === 'ready') {
      // Готов к передаче активен, если оба подписали
      const clientSigned = booking.client_agreement_accepted === true || 
                          booking.client_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН' ||
                          booking.seller_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН';
      const sellerSigned = booking.seller_agreement_accepted === true || 
                           booking.client_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН' ||
                           booking.seller_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН';
      return booking.status === 'ready' && clientSigned && sellerSigned;
    }
    
    if (stage === 'in_progress') {
      return booking.status === 'in_progress';
    }
    
    return false;
  };

  // Анимация стрелок
  useEffect(() => {
    if (!arrowsAnimated) {
      // Анимируем стрелки последовательно
      const animateArrows = () => {
        const arrows = document.querySelectorAll('.timeline-arrow');
        arrows.forEach((arrow, index) => {
          setTimeout(() => {
            arrow.classList.add('active');
          }, 500 + index * 200); // Каждая стрелка анимируется с задержкой
        });
      };
      
      const timer = setTimeout(() => {
        setArrowsAnimated(true);
        animateArrows();
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [arrowsAnimated]);

  // Функция для определения, может ли пользователь взаимодействовать с этапом
  const canUserInteractWithStage = (stage) => {
    if (userRole === 'seller') {
      // Продавец может взаимодействовать с этапами: pending, confirmed, ready
      return ['pending', 'confirmed', 'ready'].includes(stage);
    } else if (userRole === 'client') {
      // Клиент может взаимодействовать с этапами: draft, confirmed, ready, in_progress
      return ['draft', 'confirmed', 'ready', 'in_progress'].includes(stage);
    }
    return false;
  };

  // Функция для определения, может ли пользователь отменить на этапе
  const canUserCancelStage = (stage) => {
    // Отмена доступна на всех этапах, кроме завершенных
    if (['completed', 'cancelled', 'rejected'].includes(stage)) {
      return false;
    }
    
    if (userRole === 'seller') {
      // Продавец может отменить на этапах: pending, confirmed, ready
      return ['pending', 'confirmed', 'ready'].includes(stage);
    } else if (userRole === 'client') {
      // Клиент может отменить на этапах: draft, pending, confirmed, ready, in_progress
      return ['draft', 'pending', 'confirmed', 'ready', 'in_progress'].includes(stage);
    }
    return false;
  };

  // Функция для определения, нужно ли показывать кнопки на этапе
  const shouldShowButtons = (stage, isActive) => {
    // Кнопки показываются только на активном этапе
    if (!isActive) return false;
    
    // Проверяем, может ли пользователь взаимодействовать с этапом
    if (!canUserInteractWithStage(stage)) return false;
    
    // Дополнительные проверки в зависимости от роли и этапа
    if (userRole === 'seller') {
      switch (stage) {
        case 'pending':
          // Продавец может подтвердить или отклонить заказ на этапе pending
          return true;
        
        case 'confirmed':
          // Продавец может подписать только если клиент уже подписал
          return booking.client_agreement_accepted === true || 
                 booking.client_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН' ||
                 booking.seller_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН';
        
        case 'ready':
          // Продавец может передать товар только если оба подписали
          const clientSignedForSeller = booking.client_agreement_accepted === true || 
                                      booking.client_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН' ||
                                      booking.seller_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН';
          const sellerSignedForSeller = booking.seller_agreement_accepted === true || 
                                      booking.seller_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН' ||
                                      booking.client_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН';
          return clientSignedForSeller && sellerSignedForSeller;
        
        default:
          return false;
      }
    } else if (userRole === 'client') {
      switch (stage) {
        case 'draft':
          // Клиент может подписать договор на этапе черновика
          // Проверяем, что клиент еще не подписал
          const clientSignedForDraft = booking.client_agreement_accepted === true || 
                                     booking.client_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН' ||
                                     booking.seller_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН';
          return !clientSignedForDraft; // Показываем кнопку только если клиент еще не подписал
        
        case 'confirmed':
          // Клиент может подтвердить получение только если оба подписали
          const clientSignedForConfirmed = booking.client_agreement_accepted === true || 
                                         booking.client_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН' ||
                                         booking.seller_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН';
          const sellerSignedForConfirmed = booking.seller_agreement_accepted === true || 
                                         booking.seller_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН' ||
                                         booking.client_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН';
          return clientSignedForConfirmed && sellerSignedForConfirmed;
        
        case 'ready':
          // Клиент может забрать товар только если продавец готов
          return booking.status === 'ready';
        
        case 'in_progress':
          // Клиент может начать аренду только если товар передан
          return booking.status === 'in_progress';
        
        default:
          return false;
      }
    }
    
    return false;
  };

  // Функция для определения, нужно ли показывать кнопки завершения
  const shouldShowCompletedButtons = () => {
    // Кнопки завершения показываются только если бронирование действительно завершено
    if (booking.status !== 'completed') return false;
    
    // Дополнительные проверки в зависимости от роли
    if (userRole === 'seller') {
      // Продавец может скачать отчет и оставить отзыв только если аренда завершена
      return true;
    } else if (userRole === 'client') {
      // Клиент может скачать отчет и оставить отзыв только если аренда завершена
      return true;
    }
    
    return false;
  };

  // Функция для получения текста кнопки в зависимости от этапа и роли
  const getButtonText = (stage) => {
    if (userRole === 'seller') {
      switch (stage) {
        case 'pending': return 'Подтвердить';
        case 'confirmed': return 'Подписать';
        case 'ready': return 'Передать товар';
        default: return 'Подтвердить';
      }
    } else if (userRole === 'client') {
      switch (stage) {
        case 'confirmed': return 'Подтвердить получение';
        case 'ready': return 'Забрать товар';
        case 'in_progress': return 'Начать аренду';
        default: return 'Подтвердить';
      }
    }
    return 'Подтвердить';
  };

  const getStageDescription = (stage) => {
    const descriptions = {
      draft: userRole === 'seller' 
        ? 'Заказ создан, ожидается отправка клиентом'
        : 'Заказ создан, подпишите договор для отправки продавцу. После подписания заказ будет отправлен на рассмотрение.',
      pending: userRole === 'seller'
        ? 'Заказ отправлен, ожидается ваше решение'
        : 'Заказ отправлен продавцу, ожидается подтверждение',
      confirmed: userRole === 'seller' 
        ? 'Клиент подписал договор, ожидается подпись продавца'
        : 'Продавец согласился, ожидается подпись клиента',
      ready: userRole === 'seller'
        ? 'Оба подписали договор, товар готов к передаче'
        : 'Оба подписали договор, можно забирать товар',
      in_progress: userRole === 'seller'
        ? 'Товар передан клиенту, аренда активна'
        : 'Товар у вас, аренда активна',
      completed: userRole === 'seller'
        ? 'Товар возвращен, аренда завершена'
        : 'Товар возвращен, аренда завершена'
    };
    return descriptions[stage] || '';
  };

  // Функция для получения причины отклонения
  const getRejectionReason = () => {
    return booking.rejection_reason || 
           booking.rejection_reason_text || 
           booking.reason || 
           booking.comment || 
           'Причина не указана';
  };



  const getStageIcon = (stage) => {
    const icons = {
      draft: FileText,
      pending: Clock,
      confirmed: CheckCircle,
      ready: Package,
      in_progress: Rocket,
      completed: CheckSquare
    };
    return icons[stage] || FileText;
  };

  const getStageDate = (stage) => {
    const dates = {
      draft: booking.created_at,
      pending: booking.confirmed_at,
      confirmed: booking.confirmed_at,
      ready: booking.ready_at,
      in_progress: booking.started_at,
      completed: booking.completed_at
    };
    
    const date = dates[stage];
    if (!date) return null;
    
    return new Date(date).toLocaleDateString('ru-RU', { 
      day: '2-digit', 
      month: '2-digit' 
    });
  };

  const steps = [
    { key: 'draft', label: 'Черновик', stage: 'draft' },
    { key: 'pending', label: 'Ожидает подтверждения', stage: 'pending' },
    { key: 'confirmed', label: 'Подтвержден', stage: 'confirmed' },
    { key: 'ready', label: 'Готов к передаче', stage: 'ready' },
    { key: 'in_progress', label: 'В аренде', stage: 'in_progress' },
    { key: 'completed', label: 'Завершено', stage: 'completed' }
  ];

  return (
    <LifecycleContainer>
      <Timeline>
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isActive = index === currentStep - 1;
          const hasActiveButtons = shouldShowButtons(step.stage, isActive);
          const IconComponent = getStageIcon(step.stage);
          const date = getStageDate(step.stage);
          
          return (
            <React.Fragment key={step.key}>
              <TimelineItem 
                className={`${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
                id={`step${index + 1}`}
              >
                <TimelineIcon>
                  <IconComponent size={16} />
                </TimelineIcon>
                <TimelineContent>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <TimelineTitle>{step.label}</TimelineTitle>
                    {date && <TimelineDate>{date}</TimelineDate>}
                  </div>
                  <TimelineDescription>
                    {getStageDescription(step.stage)}
                    
                    {/* Показываем причину отклонения при нажатии кнопки */}
                    {step.stage === 'pending' && 
                     booking.status === 'rejected' && 
                     showRejectionReason && (
                      <RejectionInfo>
                        <RejectionLabel>Причина отклонения:</RejectionLabel>
                        <RejectionReason>{getRejectionReason()}</RejectionReason>
                      </RejectionInfo>
                    )}
                  </TimelineDescription>
                  
                                     <TimelineActions>
                     {isCompleted && !hasActiveButtons ? (
                       <ActionButton className="secondary" disabled>
                         <CheckSquare size={12} />
                         Завершено
                       </ActionButton>
                     ) : isStageActive(step.stage) && canConfirmStage && canConfirmStage(step.stage) ? (
                       <>
                         {step.stage === 'draft' && userRole === 'client' ? (
                           <ActionButton 
                             className="primary"
                             onClick={() => onStageAction && onStageAction('sign_contract', 'draft')}
                           >
                             ✍️ Подписать договор
                           </ActionButton>
                         ) : (
                           <ActionButton 
                             className="success"
                             onClick={() => onStageAction && onStageAction('confirm', step.stage)}
                           >
                             <CheckCircle size={12} />
                             {getButtonText(step.stage)}
                           </ActionButton>
                         )}
                         
                         {/* Кнопка отмены для всех активных этапов */}
                         {canUserCancelStage(step.stage) && (
                           <ActionButton 
                             className="danger"
                             onClick={() => onStageAction && onStageAction('cancel', 'cancelled', step.stage)}
                             style={{ marginLeft: '8px' }}
                           >
                             Отменить
                           </ActionButton>
                         )}
                         
                         {/* Кнопка отклонения для продавца на этапе pending */}
                         {step.stage === 'pending' && userRole === 'seller' && (
                           <ActionButton 
                             className="secondary"
                             onClick={() => onStageAction && onStageAction('reject', 'rejected', 'pending')}
                             style={{ marginLeft: '8px' }}
                           >
                             Отклонить
                           </ActionButton>
                         )}
                       </>
                     ) : step.stage === 'pending' && booking.status === 'rejected' ? (
                       <ReasonButton 
                         onClick={() => setShowRejectionReason(!showRejectionReason)}
                       >
                         {showRejectionReason ? 'Скрыть причину' : 'Показать причину'}
                       </ReasonButton>
                     ) : step.stage === 'completed' && shouldShowCompletedButtons() ? (
                       <>
                         <ActionButton className="success">
                           <Download size={12} />
                           Скачать отчет
                         </ActionButton>
                         <ActionButton className="primary">
                           <Star size={12} />
                           Оставить отзыв
                         </ActionButton>
                       </>
                     ) : null}
                   </TimelineActions>
                </TimelineContent>
              </TimelineItem>
              
                             {index < steps.length - 1 && (
                 <Arrow 
                   id={`arrow${index + 1}`}
                   className={`timeline-arrow ${arrowsAnimated && (isCompleted || hasActiveButtons) ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
                 />
               )}
            </React.Fragment>
          );
        })}
      </Timeline>
      
      <ProgressInfo>
        <ProgressLabel>Текущий статус:</ProgressLabel>
        <ProgressValue id="currentStatus">
          {steps[currentStep - 1]?.label || 'Неизвестно'}
        </ProgressValue>
        <div style={{ marginTop: '8px' }}>
          <StatusBadge className={`status-${booking.status === 'completed' ? 'completed' : 'pending'}`}>
            {booking.status === 'completed' ? 'Завершено' : 'В процессе'}
          </StatusBadge>
        </div>
      </ProgressInfo>
    </LifecycleContainer>
  );
};

export default BookingLifecycleTimeline;
