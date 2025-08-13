import React from 'react';
import styled from 'styled-components';

const LifecycleContainer = styled.div`
  margin: 20px 0;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
`;

const LifecycleTitle = styled.h3`
  margin: 0 0 20px 0;
  color: #495057;
  font-size: 1.1rem;
  font-weight: 600;
`;

const StepsContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  margin: 0 20px;
`;

const Step = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 2;
  flex: 1;
`;

const StepCircle = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 14px;
  margin-bottom: 8px;
  border: 3px solid;
  transition: all 0.3s ease;
  
  ${props => {
    if (props.isCompleted) {
      return `
        background: #28a745;
        border-color: #28a745;
        color: white;
      `;
    } else if (props.isCurrent) {
      return `
        background: #007bff;
        border-color: #007bff;
        color: white;
      `;
    } else if (props.isRejected) {
      return `
        background: #dc3545;
        border-color: #dc3545;
        color: white;
      `;
    } else {
      return `
        background: white;
        border-color: #dee2e6;
        color: #6c757d;
      `;
    }
  }}
`;

const StepLabel = styled.div`
  font-size: 12px;
  text-align: center;
  color: ${props => props.isActive ? '#495057' : '#6c757d'};
  font-weight: ${props => props.isActive ? '600' : '400'};
  max-width: 80px;
  line-height: 1.2;
`;

const StepDate = styled.div`
  font-size: 10px;
  color: #6c757d;
  margin-top: 4px;
  text-align: center;
`;

const ProgressLine = styled.div`
  position: absolute;
  top: 20px;
  left: 20px;
  right: 20px;
  height: 3px;
  background: #dee2e6;
  z-index: 1;
`;

const ProgressFill = styled.div`
  height: 100%;
  background: #28a745;
  transition: width 0.3s ease;
  width: ${props => props.progress}%;
`;

const BookingLifecycle = ({ booking, userRole }) => {
  // Определяем этапы жизненного цикла
  const lifecycleSteps = [
    {
      key: 'draft',
      label: 'Черновик',
      description: 'Создание бронирования'
    },
    {
      key: 'pending',
      label: 'Ожидает подтверждения',
      description: 'Отправлено продавцу'
    },
    {
      key: 'confirmed',
      label: 'Подтверждено',
      description: 'Продавец согласился'
    },
    {
      key: 'paid',
      label: 'Оплачено',
      description: 'Оплата получена'
    },
    {
      key: 'ready',
      label: 'Готово к передаче',
      description: 'Товар подготовлен'
    },
    {
      key: 'in_progress',
      label: 'В аренде',
      description: 'Аренда активна'
    },
    {
      key: 'completed',
      label: 'Завершено',
      description: 'Аренда завершена'
    }
  ];

  // Определяем текущий статус и прогресс
  const currentStatus = booking.status;
  const currentStepIndex = lifecycleSteps.findIndex(step => step.key === currentStatus);
  
  // Определяем прогресс (процент завершения)
  let progress = 0;
  if (currentStepIndex >= 0) {
    progress = ((currentStepIndex + 1) / lifecycleSteps.length) * 100;
  }

  // Определяем статус каждого этапа
  const getStepStatus = (stepKey) => {
    if (currentStatus === 'cancelled') {
      return stepKey === 'draft' ? 'current' : 'inactive';
    }
    
    if (currentStatus === 'rejected') {
      return stepKey === 'pending' ? 'rejected' : 'inactive';
    }

    const stepIndex = lifecycleSteps.findIndex(step => step.key === stepKey);
    
    if (stepIndex < currentStepIndex) {
      return 'completed';
    } else if (stepIndex === currentStepIndex) {
      return 'current';
    } else {
      return 'inactive';
    }
  };

  // Получаем дату для этапа
  const getStepDate = (stepKey) => {
    switch (stepKey) {
      case 'draft':
        return booking.created_at;
      case 'pending':
        return booking.submitted_at;
      case 'confirmed':
        return booking.confirmed_at;
      case 'paid':
        return booking.paid_at;
      case 'ready':
        return booking.ready_at;
      case 'in_progress':
        return booking.started_at;
      case 'completed':
        return booking.completed_at;
      default:
        return null;
    }
  };

  // Форматируем дату
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit'
    });
  };

  // Определяем иконку для этапа
  const getStepIcon = (stepKey) => {
    switch (stepKey) {
      case 'draft':
        return '📝';
      case 'pending':
        return '⏳';
      case 'confirmed':
        return '✅';
      case 'paid':
        return '💰';
      case 'ready':
        return '📦';
      case 'in_progress':
        return '🚀';
      case 'completed':
        return '🎉';
      default:
        return '•';
    }
  };

  // Если бронирование отменено или отклонено, показываем специальный статус
  if (currentStatus === 'cancelled') {
    return (
      <LifecycleContainer>
        <LifecycleTitle>Жизненный цикл заказа</LifecycleTitle>
        <div style={{ textAlign: 'center', color: '#dc3545' }}>
          <div style={{ fontSize: '2rem', marginBottom: '10px' }}>❌</div>
          <div style={{ fontWeight: '600', marginBottom: '5px' }}>Заказ отменен</div>
          <div style={{ fontSize: '0.9rem' }}>
            {booking.cancel_reason && `Причина: ${booking.cancel_reason}`}
          </div>
          {booking.cancelled_at && (
            <div style={{ fontSize: '0.8rem', marginTop: '5px' }}>
              Отменен: {formatDate(booking.cancelled_at)}
            </div>
          )}
        </div>
      </LifecycleContainer>
    );
  }

  if (currentStatus === 'rejected') {
    return (
      <LifecycleContainer>
        <LifecycleTitle>Жизненный цикл заказа</LifecycleTitle>
        <div style={{ textAlign: 'center', color: '#dc3545' }}>
          <div style={{ fontSize: '2rem', marginBottom: '10px' }}>🚫</div>
          <div style={{ fontWeight: '600', marginBottom: '5px' }}>Заказ отклонен</div>
          {booking.rejection_reason && (
            <div style={{ fontSize: '0.9rem' }}>
              Причина: {booking.rejection_reason}
            </div>
          )}
        </div>
      </LifecycleContainer>
    );
  }

  return (
    <LifecycleContainer>
      <LifecycleTitle>Жизненный цикл заказа</LifecycleTitle>
      
      <StepsContainer>
        <ProgressLine>
          <ProgressFill progress={progress} />
        </ProgressLine>
        
        {lifecycleSteps.map((step, index) => {
          const stepStatus = getStepStatus(step.key);
          const stepDate = getStepDate(step.key);
          
          return (
            <Step key={step.key}>
              <StepCircle
                isCompleted={stepStatus === 'completed'}
                isCurrent={stepStatus === 'current'}
                isRejected={stepStatus === 'rejected'}
              >
                {getStepIcon(step.key)}
              </StepCircle>
              <StepLabel isActive={stepStatus !== 'inactive'}>
                {step.label}
              </StepLabel>
              {stepDate && (
                <StepDate>
                  {formatDate(stepDate)}
                </StepDate>
              )}
            </Step>
          );
        })}
      </StepsContainer>
      
      <div style={{ 
        marginTop: '20px', 
        padding: '15px', 
        background: 'white', 
        borderRadius: '6px',
        border: '1px solid #e9ecef'
      }}>
        <div style={{ fontWeight: '600', marginBottom: '8px' }}>
          Текущий статус: {lifecycleSteps.find(s => s.key === currentStatus)?.label}
        </div>
        <div style={{ fontSize: '0.9rem', color: '#6c757d' }}>
          {lifecycleSteps.find(s => s.key === currentStatus)?.description}
        </div>
      </div>
    </LifecycleContainer>
  );
};

export default BookingLifecycle;
