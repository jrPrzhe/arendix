import React from 'react';
import styled from 'styled-components';
import { FaTruck, FaStore, FaInfoCircle } from 'react-icons/fa';

const DeliveryContainer = styled.div`
  padding: 1rem;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  margin: 1rem 0;
`;

const DeliveryTitle = styled.h4`
  margin: 0 0 0.75rem 0;
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const DeliveryOption = styled.div`
  padding: 0.5rem;
  margin: 0.5rem 0;
  border-radius: 6px;
  background: ${props => props.available ? '#e8f5e8' : '#f8f9fa'};
  color: ${props => props.available ? '#065f46' : '#6b7280'};
  border: 1px solid ${props => props.available ? '#bbf7d0' : '#e5e7eb'};
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const DeliveryIcon = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const DeliveryCost = styled.span`
  font-weight: 600;
  color: ${props => props.cost > 0 ? '#dc2626' : '#059669'};
`;

function DeliveryInfo({ deliveryType, deliveryCost, deliveryRadius }) {
  const isPickupAvailable = deliveryType === 'pickup' || deliveryType === 'both';
  const isDeliveryAvailable = deliveryType === 'delivery' || deliveryType === 'both';

  return (
    <DeliveryContainer>
      <DeliveryTitle>
        <FaInfoCircle />
        Способы получения товара
      </DeliveryTitle>
      
      <DeliveryOption available={isPickupAvailable}>
        <DeliveryIcon>
          <FaStore />
          Самовывоз
        </DeliveryIcon>
        {isPickupAvailable && <span style={{ color: '#059669', fontWeight: '600' }}>Бесплатно</span>}
        {!isPickupAvailable && <span>Недоступно</span>}
      </DeliveryOption>
      
      <DeliveryOption available={isDeliveryAvailable}>
        <DeliveryIcon>
          <FaTruck />
          Доставка
          {isDeliveryAvailable && deliveryRadius && (
            <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>
              (радиус {deliveryRadius} км)
            </span>
          )}
        </DeliveryIcon>
        {isDeliveryAvailable && (
          <DeliveryCost cost={deliveryCost || 0}>
            {(deliveryCost && deliveryCost > 0) ? `${deliveryCost} ₽` : 'Бесплатно'}
          </DeliveryCost>
        )}
        {!isDeliveryAvailable && <span>Недоступно</span>}
      </DeliveryOption>
      
      {deliveryType === 'both' && (
        <div style={{ 
          marginTop: '0.75rem', 
          padding: '0.5rem', 
          background: '#e0f2fe', 
          border: '1px solid #0891b2', 
          borderRadius: '6px',
          fontSize: '0.85rem',
          color: '#0c4a6e'
        }}>
          💡 Вы можете выбрать удобный способ получения при оформлении заказа
        </div>
      )}
    </DeliveryContainer>
  );
}

export default DeliveryInfo;


