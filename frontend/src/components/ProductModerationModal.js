import React, { useState } from 'react';
import styled from 'styled-components';

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 30px;
  max-width: 600px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #e9ecef;
`;

const ModalTitle = styled.h2`
  color: #2c3e50;
  margin: 0;
  font-size: 1.5rem;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6c757d;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.2s;

  &:hover {
    background-color: #f8f9fa;
  }
`;

const ProductInfo = styled.div`
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
`;

const ProductTitle = styled.h3`
  color: #2c3e50;
  margin: 0 0 10px 0;
  font-size: 1.2rem;
`;

const ProductDetails = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  font-size: 0.9rem;
  color: #6c757d;
`;

const DetailItem = styled.div`
  display: flex;
  flex-direction: column;
`;

const DetailLabel = styled.span`
  font-weight: 600;
  color: #495057;
  margin-bottom: 4px;
`;

const DetailValue = styled.span`
  color: #6c757d;
`;

const ActionSection = styled.div`
  margin-bottom: 20px;
`;

const ActionTitle = styled.h4`
  color: #2c3e50;
  margin: 0 0 15px 0;
  font-size: 1.1rem;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
`;

const ActionButton = styled.button`
  flex: 1;
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;

  &.approve {
    background: #28a745;
    color: white;

    &:hover {
      background: #218838;
    }
  }

  &.reject {
    background: #dc3545;
    color: white;

    &:hover {
      background: #c82333;
    }
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ReasonSection = styled.div`
  margin-bottom: 20px;
`;

const ReasonLabel = styled.label`
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #495057;
`;

const ReasonSelect = styled.select`
  width: 100%;
  padding: 12px;
  border: 2px solid #dee2e6;
  border-radius: 8px;
  font-size: 1rem;
  background: white;
  transition: border-color 0.3s;

  &:focus {
    outline: none;
    border-color: #3498db;
  }
`;

const CustomReasonInput = styled.textarea`
  width: 100%;
  padding: 12px;
  border: 2px solid #dee2e6;
  border-radius: 8px;
  font-size: 1rem;
  min-height: 100px;
  resize: vertical;
  font-family: inherit;
  transition: border-color 0.3s;

  &:focus {
    outline: none;
    border-color: #3498db;
  }
`;

const ModalFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 15px;
  padding-top: 20px;
  border-top: 2px solid #e9ecef;
`;

const FooterButton = styled.button`
  padding: 10px 20px;
  border: 2px solid #dee2e6;
  border-radius: 8px;
  background: white;
  color: #495057;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: #f8f9fa;
    border-color: #adb5bd;
  }

  &.primary {
    background: #3498db;
    color: white;
    border-color: #3498db;

    &:hover {
      background: #2980b9;
      border-color: #2980b9;
    }
  }
`;

const LoadingSpinner = styled.div`
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-right: 10px;

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const ProductModerationModal = ({ 
  product, 
  isOpen, 
  onClose, 
  onModerate, 
  loading = false 
}) => {
  const [action, setAction] = useState('');
  const [reason, setReason] = useState('');
  const [customReason, setCustomReason] = useState('');

  const predefinedReasons = {
    approve: [
      { value: 'quality_ok', label: 'Товар соответствует требованиям качества' },
      { value: 'description_clear', label: 'Описание товара полное и понятное' },
      { value: 'pricing_reasonable', label: 'Цена соответствует рыночной' },
      { value: 'images_good', label: 'Качественные фотографии товара' }
    ],
    reject: [
      { value: 'poor_quality', label: 'Низкое качество товара' },
      { value: 'incomplete_description', label: 'Неполное описание товара' },
      { value: 'overpriced', label: 'Завышенная цена' },
      { value: 'inappropriate_content', label: 'Неприемлемый контент' },
      { value: 'fake_product', label: 'Поддельный товар' },
      { value: 'other', label: 'Другая причина' }
    ]
  };

  const handleActionSelect = (selectedAction) => {
    setAction(selectedAction);
    setReason('');
    setCustomReason('');
  };

  const handleReasonChange = (selectedReason) => {
    setReason(selectedReason);
    if (selectedReason !== 'other') {
      setCustomReason('');
    }
  };

  const handleSubmit = () => {
    const finalReason = reason === 'other' ? customReason : reason;
    if (!action || !finalReason) {
      alert('Пожалуйста, выберите действие и укажите причину');
      return;
    }

    const status = action === 'approve' ? 'active' : 'inactive';
    onModerate(product.id, status, finalReason);
  };

  const handleClose = () => {
    setAction('');
    setReason('');
    setCustomReason('');
    onClose();
  };

  if (!isOpen || !product) return null;

  return (
    <ModalOverlay onClick={handleClose}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>Модерация товара</ModalTitle>
          <CloseButton onClick={handleClose}>&times;</CloseButton>
        </ModalHeader>

        <ProductInfo>
          <ProductTitle>{product.title}</ProductTitle>
          <ProductDetails>
            <DetailItem>
              <DetailLabel>Категория:</DetailLabel>
              <DetailValue>{product.category_name || 'Не указана'}</DetailValue>
            </DetailItem>
            <DetailItem>
              <DetailLabel>Цена:</DetailLabel>
              <DetailValue>₽{product.price_per_day}/день</DetailValue>
            </DetailItem>
            <DetailItem>
              <DetailLabel>Продавец:</DetailLabel>
              <DetailValue>{product.seller_name}</DetailValue>
            </DetailItem>
            <DetailItem>
              <DetailLabel>Статус:</DetailLabel>
              <DetailValue style={{ 
                color: product.status === 'moderation' ? '#ffc107' : '#6c757d',
                fontWeight: '600'
              }}>
                {product.status === 'moderation' ? 'На модерации' : product.status}
              </DetailValue>
            </DetailItem>
          </ProductDetails>
          {product.description && (
            <div style={{ marginTop: 15 }}>
              <DetailLabel>Описание:</DetailLabel>
              <DetailValue style={{ marginTop: 5, display: 'block' }}>
                {product.description}
              </DetailValue>
            </div>
          )}
        </ProductInfo>

        <ActionSection>
          <ActionTitle>Выберите действие:</ActionTitle>
          <ActionButtons>
            <ActionButton
              className={`approve ${action === 'approve' ? 'active' : ''}`}
              onClick={() => handleActionSelect('approve')}
              disabled={loading}
            >
              ✅ Одобрить
            </ActionButton>
            <ActionButton
              className={`reject ${action === 'reject' ? 'active' : ''}`}
              onClick={() => handleActionSelect('reject')}
              disabled={loading}
            >
              ❌ Отклонить
            </ActionButton>
          </ActionButtons>
        </ActionSection>

        {action && (
          <ReasonSection>
            <ReasonLabel>Причина:</ReasonLabel>
            <ReasonSelect
              value={reason}
              onChange={(e) => handleReasonChange(e.target.value)}
              disabled={loading}
            >
              <option value="">Выберите причину</option>
              {predefinedReasons[action].map(reasonOption => (
                <option key={reasonOption.value} value={reasonOption.value}>
                  {reasonOption.label}
                </option>
              ))}
            </ReasonSelect>

            {reason === 'other' && (
              <div style={{ marginTop: 15 }}>
                <ReasonLabel>Укажите причину:</ReasonLabel>
                <CustomReasonInput
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  placeholder="Опишите причину отклонения..."
                  disabled={loading}
                />
              </div>
            )}
          </ReasonSection>
        )}

        <ModalFooter>
          <FooterButton onClick={handleClose} disabled={loading}>
            Отмена
          </FooterButton>
          <FooterButton
            className="primary"
            onClick={handleSubmit}
            disabled={loading || !action || !reason || (reason === 'other' && !customReason)}
          >
            {loading && <LoadingSpinner />}
            {action === 'approve' ? 'Одобрить' : action === 'reject' ? 'Отклонить' : 'Подтвердить'}
          </FooterButton>
        </ModalFooter>
      </ModalContent>
    </ModalOverlay>
  );
};

export default ProductModerationModal; 