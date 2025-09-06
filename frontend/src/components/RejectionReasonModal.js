import React, { useState } from 'react';
import styled from 'styled-components';
import { X, AlertTriangle } from 'lucide-react';

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
  
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
`;

const ModalContent = styled.div`
  background: var(--bg-card);
  border-radius: 16px;
  box-shadow: var(--shadow-lg);
  max-width: 500px;
  width: 100%;
  padding: 24px;
  transform: scale(0.95);
  animation: growIn 0.3s ease forwards;
  border: 1px solid var(--border-primary);
  
  @keyframes growIn {
    to { transform: scale(1); }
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
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.2s ease;
  
  &:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }
`;

const ReasonSection = styled.div`
  margin-bottom: 24px;
`;

const SectionTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 16px;
`;

const PopularReasons = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 20px;
  
  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const ReasonButton = styled.button`
  padding: 12px 16px;
  border: 2px solid var(--border-secondary);
  background: var(--bg-secondary);
  color: var(--text-primary);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
  font-size: 14px;
  
  &:hover {
    border-color: var(--accent-warning);
    background: var(--accent-warning);
    color: white;
  }
  
  &.selected {
    border-color: var(--accent-warning);
    background: var(--accent-warning);
    color: white;
  }
`;

const CustomReasonSection = styled.div`
  margin-top: 20px;
`;

const CustomReasonLabel = styled.label`
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 8px;
`;

const CustomReasonInput = styled.textarea`
  width: 100%;
  min-height: 100px;
  padding: 12px;
  border: 2px solid var(--border-secondary);
  border-radius: 8px;
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 14px;
  resize: vertical;
  transition: border-color 0.2s ease;
  
  &:focus {
    outline: none;
    border-color: var(--accent-warning);
  }
  
  &::placeholder {
    color: var(--text-tertiary);
  }
`;

const Actions = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
`;

const ActionButton = styled.button`
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &.cancel {
    background: var(--bg-secondary);
    color: var(--text-primary);
    border: 1px solid var(--border-secondary);
    
    &:hover {
      background: var(--bg-hover);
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
`;

const RejectionReasonModal = ({ 
  isOpen, 
  onClose, 
  onReject, 
  booking 
}) => {
  const [selectedReason, setSelectedReason] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [useCustomReason, setUseCustomReason] = useState(false);

  const popularReasons = [
    'Товар временно недоступен',
    'Не подходит по техническим характеристикам',
    'Слишком короткий срок аренды',
    'Неудобное время передачи',
    'Проблемы с оплатой',
    'Другой клиент уже забронировал',
    'Товар в ремонте',
    'Изменение цены'
  ];

  const handleReasonSelect = (reason) => {
    if (selectedReason === reason) {
      setSelectedReason('');
      setUseCustomReason(false);
    } else {
      setSelectedReason(reason);
      setUseCustomReason(false);
      setCustomReason('');
    }
  };

  const handleCustomReasonChange = (e) => {
    setCustomReason(e.target.value);
    setUseCustomReason(true);
    setSelectedReason('');
  };

  const handleReject = () => {
    const finalReason = useCustomReason ? customReason : selectedReason;
    
    if (!finalReason.trim()) {
      alert('Пожалуйста, укажите причину отклонения');
      return;
    }
    
    console.log('🚫 Отклонение заказа с причиной:', {
      booking_id: booking.id,
      reason: finalReason,
      useCustomReason
    });
    
    onReject(finalReason);
    handleClose();
  };

  const handleClose = () => {
    setSelectedReason('');
    setCustomReason('');
    setUseCustomReason(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <ModalOverlay onClick={handleClose}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>
            <AlertTriangle size={24} color="#fbbf24" />
            Отклонить заказ
          </ModalTitle>
          <CloseButton onClick={handleClose}>
            <X size={20} />
          </CloseButton>
        </ModalHeader>

        <ReasonSection>
          <SectionTitle>Выберите причину отклонения:</SectionTitle>
          
          <PopularReasons>
            {popularReasons.map((reason) => (
              <ReasonButton
                key={reason}
                className={selectedReason === reason ? 'selected' : ''}
                onClick={() => handleReasonSelect(reason)}
              >
                {reason}
              </ReasonButton>
            ))}
          </PopularReasons>
        </ReasonSection>

        <CustomReasonSection>
          <CustomReasonLabel>Или укажите свою причину:</CustomReasonLabel>
          <CustomReasonInput
            placeholder="Введите причину отклонения заказа..."
            value={customReason}
            onChange={handleCustomReasonChange}
            maxLength={500}
          />
        </CustomReasonSection>

        <Actions>
          <ActionButton className="cancel" onClick={handleClose}>
            Отмена
          </ActionButton>
          <ActionButton 
            className="reject" 
            onClick={handleReject}
            disabled={!selectedReason.trim() && !customReason.trim()}
          >
            Отклонить заказ
          </ActionButton>
        </Actions>
      </ModalContent>
    </ModalOverlay>
  );
};

export default RejectionReasonModal;
