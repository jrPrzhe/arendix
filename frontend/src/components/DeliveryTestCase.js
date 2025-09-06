import React, { useState } from 'react';
import styled from 'styled-components';
import { FaShoppingCart, FaTruck, FaStore } from 'react-icons/fa';
import DeliveryInfo from './DeliveryInfo';
import DeliverySelector from './DeliverySelector';
import AddressAutocomplete from './AddressAutocomplete';

const TestContainer = styled.div`
  max-width: 800px;
  margin: 2rem auto;
  padding: 2rem;
  background: white;
  border-radius: 15px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const TestTitle = styled.h2`
  margin-bottom: 2rem;
  color: #1f2937;
  text-align: center;
`;

const TestCase = styled.div`
  margin-bottom: 2rem;
  padding: 1.5rem;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #f9fafb;
`;

const TestCaseTitle = styled.h3`
  margin: 0 0 1rem 0;
  color: #374151;
  font-size: 1.2rem;
`;

const ProductExample = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
  margin-bottom: 1rem;
  padding: 1rem;
  background: white;
  border-radius: 8px;
  border: 1px solid #d1d5db;
`;

const ProductImage = styled.div`
  width: 80px;
  height: 80px;
  background: linear-gradient(45deg, #f3f4f6, #e5e7eb);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  font-size: 2rem;
`;

const ProductInfo = styled.div`
  flex: 1;
`;

const ProductTitle = styled.div`
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.25rem;
`;

const ProductPrice = styled.div`
  color: #2563eb;
  font-weight: 600;
  font-size: 1.1rem;
`;

const OrderForm = styled.div`
  margin-top: 1rem;
  padding: 1rem;
  background: #f3f4f6;
  border-radius: 8px;
`;

const FormGroup = styled.div`
  margin-bottom: 1rem;
`;

const Label = styled.label`
  display: block;
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 1rem;
`;

const RadioGroup = styled.div`
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
`;

const RadioOption = styled.label`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  border: 1px solid ${props => props.checked ? '#2563eb' : '#d1d5db'};
  background: ${props => props.checked ? '#dbeafe' : 'white'};
  color: ${props => props.checked ? '#1e40af' : '#374151'};
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #2563eb;
  }
`;

const OrderSummary = styled.div`
  margin-top: 1rem;
  padding: 1rem;
  background: #e8f5e8;
  border: 1px solid #bbf7d0;
  border-radius: 8px;
`;

function DeliveryTestCase() {
  const [selectedTest, setSelectedTest] = useState(null);
  const [orderData, setOrderData] = useState({
    deliveryType: 'pickup',
    deliveryAddress: ''
  });

  const testCases = [
    {
      id: 'pickup-only',
      title: 'Товар "Только самовывоз"',
      product: {
        title: 'Перфоратор Bosch Professional',
        price_per_day: 500,
        delivery_type: 'pickup',
        delivery_cost: 0,
        delivery_radius: null
      },
      description: 'Этот товар доступен только для самовывоза. Поле адреса доставки не должно появляться.'
    },
    {
      id: 'delivery-only',
      title: 'Товар "Только доставка"',
      product: {
        title: 'Строительные леса (большие)',
        price_per_day: 1200,
        delivery_type: 'delivery',
        delivery_cost: 300,
        delivery_radius: 15
      },
      description: 'Этот товар доступен только с доставкой. Должно обязательно появиться поле для ввода адреса.'
    },
    {
      id: 'both-options',
      title: 'Товар "Доставка и самовывоз"',
      product: {
        title: 'Электрогенератор Honda',
        price_per_day: 800,
        delivery_type: 'both',
        delivery_cost: 200,
        delivery_radius: 20
      },
                description: 'Этот товар можно получить любым способом. Должен появиться выбор между самовывозом и доставкой.'
        }
      ];

      const addressExamples = [
        'Москва Тверская 1',
        'СПб Невский 50',  
        'Екатеринбург Ленина',
        'Казань Баумана',
        'Новосибирск Красный',
        'Тюмень Мельникайте',
        'Краснодар Красная',
        'Сочи Курортный',
        'Владивосток Светланская',
        'Хабаровск Амурский',
        'Калининград Ленинский'
      ];

  const handleDeliveryTypeChange = (type) => {
    setOrderData(prev => ({
      ...prev,
      deliveryType: type,
      deliveryAddress: type === 'pickup' ? '' : prev.deliveryAddress
    }));
  };

  const calculateTotalCost = (product) => {
    if (!selectedTest) return 0;
    
    const rentalCost = product.price_per_day; // Для примера - 1 день
    const deliveryCost = (orderData.deliveryType === 'delivery' && product.delivery_cost) ? product.delivery_cost : 0;
    
    return rentalCost + deliveryCost;
  };

  return (
    <TestContainer>
      <TestTitle>🧪 Тестирование логики доставки</TestTitle>
      
      {testCases.map(testCase => (
        <TestCase key={testCase.id}>
          <TestCaseTitle>{testCase.title}</TestCaseTitle>
          <p style={{ color: '#6b7280', marginBottom: '1rem' }}>{testCase.description}</p>
          
          <ProductExample>
            <ProductImage>📦</ProductImage>
            <ProductInfo>
              <ProductTitle>{testCase.product.title}</ProductTitle>
              <ProductPrice>{testCase.product.price_per_day} ₽/день</ProductPrice>
            </ProductInfo>
            <button
              onClick={() => setSelectedTest(testCase)}
              style={{
                padding: '0.5rem 1rem',
                background: selectedTest?.id === testCase.id ? '#059669' : '#2563eb',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <FaShoppingCart />
              {selectedTest?.id === testCase.id ? 'Тестируется' : 'Протестировать'}
            </button>
          </ProductExample>
          
          <DeliveryInfo 
            deliveryType={testCase.product.delivery_type}
            deliveryCost={testCase.product.delivery_cost}
            deliveryRadius={testCase.product.delivery_radius}
          />
          
          {selectedTest?.id === testCase.id && (
            <OrderForm>
              <h4 style={{ margin: '0 0 1rem 0', color: '#1f2937' }}>Форма заказа</h4>
              
              {/* Современный селектор доставки */}
              <DeliverySelector
                deliveryType={testCase.product.delivery_type}
                selectedDeliveryType={orderData.deliveryType}
                onDeliveryTypeChange={handleDeliveryTypeChange}
                deliveryCost={testCase.product.delivery_cost}
                deliveryRadius={testCase.product.delivery_radius}
              />
              
              {/* Современное поле адреса с автодополнением */}
              {((testCase.product.delivery_type === 'delivery') || 
                (testCase.product.delivery_type === 'both' && orderData.deliveryType === 'delivery')) && (
                <>
                  <AddressAutocomplete
                    value={orderData.deliveryAddress}
                    onChange={(address, suggestion) => setOrderData(prev => ({ 
                      ...prev, 
                      deliveryAddress: address 
                    }))}
                    placeholder="Начните вводить адрес доставки..."
                    required
                  />
                                  <div style={{ 
                  marginTop: '0.5rem', 
                  fontSize: '0.8rem', 
                  color: '#6b7280',
                  padding: '0.5rem',
                  background: '#f9fafb',
                  borderRadius: '6px',
                  border: '1px solid #e5e7eb'
                }}>
                  <div style={{ marginBottom: '0.25rem' }}>
                    <strong>🗺️ С Yandex Maps API:</strong> Все города России • Реальные адреса • Точные дома
                  </div>
                  <div>
                    <strong>Попробуйте:</strong> {addressExamples.join(' • ')}
                  </div>
                  <div style={{ marginTop: '0.25rem', fontSize: '0.75rem', fontStyle: 'italic' }}>
                    {process.env.REACT_APP_YANDEX_GEOCODER_API_KEY ? 
                      '✅ Yandex API активен - используются реальные адреса' : 
                      '⚠️ Добавьте REACT_APP_YANDEX_GEOCODER_API_KEY для реальных адресов'}
                  </div>
                </div>
                </>
              )}
              
              <OrderSummary>
                <h5 style={{ margin: '0 0 0.5rem 0', color: '#059669' }}>Итого заказа:</h5>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <span>Аренда (1 день):</span>
                  <span>{testCase.product.price_per_day} ₽</span>
                </div>
                {orderData.deliveryType === 'delivery' && testCase.product.delivery_cost > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span>Доставка:</span>
                    <span>{testCase.product.delivery_cost} ₽</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '600', fontSize: '1.1rem', borderTop: '1px solid #bbf7d0', paddingTop: '0.5rem' }}>
                  <span>Итого:</span>
                  <span>{calculateTotalCost(testCase.product)} ₽</span>
                </div>
              </OrderSummary>
              
              <button
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  background: orderData.deliveryType === 'delivery' && !orderData.deliveryAddress.trim() 
                    ? '#9ca3af' : '#059669',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: orderData.deliveryType === 'delivery' && !orderData.deliveryAddress.trim() 
                    ? 'not-allowed' : 'pointer',
                  marginTop: '1rem',
                  fontWeight: '600'
                }}
                disabled={orderData.deliveryType === 'delivery' && !orderData.deliveryAddress.trim()}
              >
                {orderData.deliveryType === 'delivery' && !orderData.deliveryAddress.trim() 
                  ? 'Укажите адрес доставки' 
                  : 'Создать заказ'
                }
              </button>
            </OrderForm>
          )}
        </TestCase>
      ))}
    </TestContainer>
  );
}

export default DeliveryTestCase;
