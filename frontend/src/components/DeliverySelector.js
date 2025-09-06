import React from 'react';
import styled, { keyframes, css } from 'styled-components';
import { FaTruck, FaStore, FaClock, FaRubleSign, FaCheckCircle, FaMapMarkerAlt } from 'react-icons/fa';

// Анимации в стиле 2025
const slideIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const scaleIn = keyframes`
  from {
    transform: scale(0.95);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
`;

const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
`;

// Главный контейнер
const DeliveryContainer = styled.div`
  margin: 1.5rem 0;
  animation: ${css`${slideIn} 0.3s ease-out`};
`;

const SectionTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  &::before {
    content: '';
    width: 4px;
    height: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 2px;
  }
`;

// Контейнер для опций доставки
const DeliveryOptions = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

// Карточка опции доставки
const DeliveryOption = styled.div`
  position: relative;
  padding: 1.5rem;
  background: ${props => props.selected 
    ? 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)'
    : 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)'
  };
  border: 2px solid ${props => props.selected ? '#0ea5e9' : '#e2e8f0'};
  border-radius: 16px;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  opacity: ${props => props.disabled ? 0.5 : 1};
  animation: ${props => props.selected ? css`${pulse} 0.3s ease-out` : 'none'};
  
  &:hover {
    ${props => !props.disabled && `
      transform: translateY(-2px);
      box-shadow: 
        0 20px 25px -5px rgba(0, 0, 0, 0.1),
        0 10px 10px -5px rgba(0, 0, 0, 0.04),
        0 0 0 1px ${props.selected ? '#0ea5e9' : '#cbd5e1'};
    `}
  }

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: ${props => props.selected 
      ? 'linear-gradient(90deg, #0ea5e9, #3b82f6)' 
      : 'transparent'
    };
    border-radius: 16px 16px 0 0;
    transition: all 0.3s ease;
  }
`;

// Хедер карточки
const OptionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
`;

const OptionIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: ${props => props.selected 
    ? 'linear-gradient(135deg, #0ea5e9, #3b82f6)'
    : 'linear-gradient(135deg, #f1f5f9, #e2e8f0)'
  };
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.selected ? 'white' : '#64748b'};
  font-size: 1.25rem;
  transition: all 0.3s ease;
  box-shadow: ${props => props.selected 
    ? '0 8px 16px rgba(14, 165, 233, 0.3)'
    : '0 2px 4px rgba(0, 0, 0, 0.1)'
  };
`;

const SelectedIndicator = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: ${props => props.selected 
    ? 'linear-gradient(135deg, #10b981, #059669)'
    : 'transparent'
  };
  border: 2px solid ${props => props.selected ? '#10b981' : '#cbd5e1'};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 0.75rem;
  transition: all 0.3s ease;
  animation: ${props => props.selected ? css`${scaleIn} 0.2s ease-out` : 'none'};
`;

// Контент карточки
const OptionContent = styled.div`
  text-align: left;
`;

const OptionTitle = styled.h4`
  font-size: 1.1rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const OptionDescription = styled.p`
  font-size: 0.9rem;
  color: #64748b;
  margin-bottom: 1rem;
  line-height: 1.5;
`;

// Детали опции
const OptionDetails = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
`;

const DetailBadge = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.375rem 0.75rem;
  background: ${props => {
    if (props.type === 'time') return 'linear-gradient(135deg, #fef3c7, #fde68a)';
    if (props.type === 'cost') return props.free 
      ? 'linear-gradient(135deg, #d1fae5, #a7f3d0)' 
      : 'linear-gradient(135deg, #fee2e2, #fecaca)';
    return 'linear-gradient(135deg, #e0e7ff, #c7d2fe)';
  }};
  color: ${props => {
    if (props.type === 'time') return '#92400e';
    if (props.type === 'cost') return props.free ? '#065f46' : '#991b1b';
    return '#3730a3';
  }};
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  border: 1px solid ${props => {
    if (props.type === 'time') return '#fde68a';
    if (props.type === 'cost') return props.free ? '#a7f3d0' : '#fecaca';
    return '#c7d2fe';
  }};
`;

// Информационное сообщение
const InfoMessage = styled.div`
  padding: 1rem 1.5rem;
  background: linear-gradient(135deg, #f0f9ff, #e0f2fe);
  border: 1px solid #7dd3fc;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9rem;
  color: #0c4a6e;
  font-weight: 500;
  animation: ${css`${slideIn} 0.4s ease-out 0.1s both`};
`;

const InfoIcon = styled.div`
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #0ea5e9, #3b82f6);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1rem;
  flex-shrink: 0;
`;

// Компонент селектора
function DeliverySelector({ 
  deliveryType, 
  selectedDeliveryType, 
  onDeliveryTypeChange, 
  deliveryCost = 0, 
  deliveryRadius = null 
}) {
  const isPickupAvailable = deliveryType === 'pickup' || deliveryType === 'both';
  const isDeliveryAvailable = deliveryType === 'delivery' || deliveryType === 'both';
  const showBothOptions = deliveryType === 'both';

  const handleOptionClick = (type) => {
    if ((type === 'pickup' && isPickupAvailable) || (type === 'delivery' && isDeliveryAvailable)) {
      onDeliveryTypeChange(type);
    }
  };

  return (
    <DeliveryContainer>
      <SectionTitle>
        Способ получения товара
      </SectionTitle>
      
      <DeliveryOptions>
        {/* Опция самовывоза */}
        {(showBothOptions || deliveryType === 'pickup') && (
          <DeliveryOption
            selected={selectedDeliveryType === 'pickup'}
            disabled={!isPickupAvailable}
            onClick={() => handleOptionClick('pickup')}
          >
            <OptionHeader>
              <OptionIcon selected={selectedDeliveryType === 'pickup'}>
                <FaStore />
              </OptionIcon>
              <SelectedIndicator selected={selectedDeliveryType === 'pickup'}>
                {selectedDeliveryType === 'pickup' && <FaCheckCircle />}
              </SelectedIndicator>
            </OptionHeader>
            
            <OptionContent>
              <OptionTitle>
                Самовывоз
                {selectedDeliveryType === 'pickup' && <span style={{ color: '#10b981' }}>✓</span>}
              </OptionTitle>
              <OptionDescription>
                Заберите товар самостоятельно по указанному адресу. 
                Экономьте на доставке и получите товар в удобное время.
              </OptionDescription>
              
              <OptionDetails>
                <DetailBadge type="cost" free>
                  <FaRubleSign />
                  Бесплатно
                </DetailBadge>
                <DetailBadge type="time">
                  <FaClock />
                  Сразу
                </DetailBadge>
                <DetailBadge>
                  <FaMapMarkerAlt />
                  По адресу
                </DetailBadge>
              </OptionDetails>
            </OptionContent>
          </DeliveryOption>
        )}

        {/* Опция доставки */}
        {(showBothOptions || deliveryType === 'delivery') && (
          <DeliveryOption
            selected={selectedDeliveryType === 'delivery'}
            disabled={!isDeliveryAvailable}
            onClick={() => handleOptionClick('delivery')}
          >
            <OptionHeader>
              <OptionIcon selected={selectedDeliveryType === 'delivery'}>
                <FaTruck />
              </OptionIcon>
              <SelectedIndicator selected={selectedDeliveryType === 'delivery'}>
                {selectedDeliveryType === 'delivery' && <FaCheckCircle />}
              </SelectedIndicator>
            </OptionHeader>
            
            <OptionContent>
              <OptionTitle>
                Доставка курьером
                {selectedDeliveryType === 'delivery' && <span style={{ color: '#10b981' }}>✓</span>}
              </OptionTitle>
              <OptionDescription>
                Доставим товар прямо к вам домой или в офис. 
                Удобно и безопасно, не нужно никуда ехать.
              </OptionDescription>
              
              <OptionDetails>
                <DetailBadge type="cost" free={!deliveryCost || deliveryCost === 0}>
                  <FaRubleSign />
                  {deliveryCost && deliveryCost > 0 ? `${deliveryCost} ₽` : 'Бесплатно'}
                </DetailBadge>
                <DetailBadge type="time">
                  <FaClock />
                  1-2 часа
                </DetailBadge>
                {deliveryRadius && (
                  <DetailBadge>
                    <FaMapMarkerAlt />
                    до {deliveryRadius} км
                  </DetailBadge>
                )}
              </OptionDetails>
            </OptionContent>
          </DeliveryOption>
        )}
      </DeliveryOptions>

      {/* Информационное сообщение */}
      {showBothOptions && (
        <InfoMessage>
          <InfoIcon>
            💡
          </InfoIcon>
          <div>
            <strong>Выберите удобный способ:</strong> Вы можете забрать товар самостоятельно 
            или заказать доставку. Способ получения можно изменить до подтверждения заказа.
          </div>
        </InfoMessage>
      )}
    </DeliveryContainer>
  );
}

export default DeliverySelector;
