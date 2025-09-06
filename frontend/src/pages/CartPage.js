import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FaTrash, FaPlus, FaMinus, FaShoppingCart, FaArrowLeft } from 'react-icons/fa';
import { useAuth } from '../utils/authContext';
import { useCart } from '../utils/cartContext';
import { getProductImageUrl } from '../utils/imageUtils';

const CartContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const CartHeader = styled.div`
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

const CartTitle = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
`;

const CartContent = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const CartItems = styled.div`
  background: white;
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const CartItem = styled.div`
  display: grid;
  grid-template-columns: 100px 1fr auto auto;
  gap: 1rem;
  padding: 1rem 0;
  border-bottom: 1px solid #e5e7eb;
  align-items: center;
  
  &:last-child {
    border-bottom: none;
  }
  
  @media (max-width: 768px) {
    grid-template-columns: 80px 1fr;
    gap: 0.5rem;
  }
`;

const ItemImage = styled.div`
  width: 100px;
  height: 100px;
  background: linear-gradient(45deg, #f3f4f6, #e5e7eb);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  font-size: 2rem;
  
  @media (max-width: 768px) {
    width: 80px;
    height: 80px;
    font-size: 1.5rem;
  }
`;

const ItemInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const ItemTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  color: #1f2937;
`;

const ItemPrice = styled.div`
  font-size: 1.2rem;
  font-weight: 700;
  color: #2563eb;
`;

const ItemLocation = styled.div`
  font-size: 0.9rem;
  color: #6b7280;
`;

const QuantityControl = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  @media (max-width: 768px) {
    grid-column: 1 / -1;
    justify-content: center;
    margin-top: 1rem;
  }
`;

const QuantityButton = styled.button`
  width: 32px;
  height: 32px;
  border: 1px solid #e5e7eb;
  background: white;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #2563eb;
    color: #2563eb;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const QuantityInput = styled.input`
  width: 50px;
  height: 32px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  text-align: center;
  font-size: 1rem;
`;

const ItemTotal = styled.div`
  font-size: 1.2rem;
  font-weight: 700;
  color: #1f2937;
  text-align: right;
  
  @media (max-width: 768px) {
    grid-column: 1 / -1;
    text-align: center;
    margin-top: 1rem;
  }
`;

const RemoveButton = styled.button`
  background: none;
  border: none;
  color: #ef4444;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  transition: all 0.3s ease;
  
  &:hover {
    background: #fef2f2;
  }
  
  @media (max-width: 768px) {
    grid-column: 1 / -1;
    justify-self: center;
    margin-top: 1rem;
  }
`;

const CartSummary = styled.div`
  background: white;
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  height: fit-content;
  position: sticky;
  top: 100px;
`;

const SummaryTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1.5rem;
`;

const SummaryRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f3f4f6;
  
  &:last-child {
    border-bottom: none;
    font-weight: 700;
    font-size: 1.2rem;
    color: #1f2937;
  }
`;

const CheckoutButton = styled.button`
  width: 100%;
  padding: 1rem;
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 1.5rem;
  
  &:hover {
    background: #1d4ed8;
    transform: translateY(-2px);
  }
  
  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
    transform: none;
  }
`;

const EmptyCart = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: #6b7280;
`;

const EmptyCartIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 1rem;
`;

const EmptyCartTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
`;

const EmptyCartText = styled.p`
  margin-bottom: 2rem;
`;

const ContinueShoppingButton = styled.button`
  padding: 1rem 2rem;
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #1d4ed8;
    transform: translateY(-2px);
  }
`;

function CartPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items: cartItems, updateQuantity, removeFromCart, clearCart } = useCart();
  const [loading, setLoading] = useState(false);

  // Расчет общей стоимости
  const subtotal = cartItems.reduce((sum, item) => {
    const days = Math.ceil((new Date(item.endDate) - new Date(item.startDate)) / (1000 * 60 * 60 * 24));
    return sum + (item.price_per_day * item.quantity * days);
  }, 0);

  const deliveryTotal = cartItems.reduce((sum, item) => {
    if (item.deliveryType === 'delivery' && item.delivery_cost) {
      return sum + parseFloat(item.delivery_cost);
    }
    return sum;
  }, 0);

  const serviceFee = subtotal * 0.05; // 5% комиссия
  const total = subtotal + deliveryTotal + serviceFee;

  const handleUpdateQuantity = (itemId, newQuantity) => {
    updateQuantity(itemId, newQuantity);
  };

  const handleRemoveItem = (itemId) => {
    removeFromCart(itemId);
  };

  const handleCheckout = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      // TODO: Создание заказа через API
      console.log('Создание заказа:', cartItems);
      
      // Очистка корзины после успешного заказа
      clearCart();
      navigate('/client/bookings');
    } catch (error) {
      console.error('Ошибка создания заказа:', error);
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <CartContainer>
        <CartHeader>
          <BackButton onClick={() => navigate('/')}>
            <FaArrowLeft />
            Назад
          </BackButton>
          <CartTitle>Корзина</CartTitle>
        </CartHeader>
        
        <EmptyCart>
          <EmptyCartIcon>🛒</EmptyCartIcon>
          <EmptyCartTitle>Корзина пуста</EmptyCartTitle>
          <EmptyCartText>
            Добавьте товары в корзину, чтобы оформить заказ
          </EmptyCartText>
          <ContinueShoppingButton onClick={() => navigate('/')}>
            Продолжить покупки
          </ContinueShoppingButton>
        </EmptyCart>
      </CartContainer>
    );
  }

  return (
    <CartContainer>
      <CartHeader>
        <BackButton onClick={() => navigate('/')}>
          <FaArrowLeft />
          Назад
        </BackButton>
        <CartTitle>Корзина ({cartItems.length} товаров)</CartTitle>
      </CartHeader>

      <CartContent>
        <CartItems>
          {cartItems.map((item) => {
            const days = Math.ceil((new Date(item.endDate) - new Date(item.startDate)) / (1000 * 60 * 60 * 24));
            const rentalCost = item.price_per_day * item.quantity * days;
            const deliveryCost = (item.deliveryType === 'delivery' && item.delivery_cost) ? parseFloat(item.delivery_cost) : 0;
            const itemTotal = rentalCost + deliveryCost;
            
            return (
              <CartItem key={item.id}>
                <ItemImage>
                  {item.images && item.images.length > 0 ? (
                    <img 
                                              src={getProductImageUrl(item.images[0].image_url)} 
                      alt={item.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '10px' }}
                      onError={(e) => {
                        console.error('Ошибка загрузки изображения:', e.target.src);
                        e.target.style.display = 'none';
                      }}
                    />
                  ) : (
                    '🖼️'
                  )}
                </ItemImage>
                
                <ItemInfo>
                  <ItemTitle>{item.title}</ItemTitle>
                  <ItemPrice>{item.price_per_day} ₽/день</ItemPrice>
                  <ItemLocation>📍 {item.pickup_address}</ItemLocation>
                  <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                    📅 {new Date(item.startDate).toLocaleDateString('ru-RU')} - {new Date(item.endDate).toLocaleDateString('ru-RU')} ({days} дней)
                  </div>
                  <div style={{ fontSize: '0.9rem', color: '#6b7280', marginTop: '0.25rem' }}>
                    🚚 {item.deliveryType === 'delivery' ? 'Доставка' : 'Самовывоз'}
                    {item.deliveryType === 'delivery' && item.deliveryAddress && (
                      <span> • {item.deliveryAddress.length > 30 ? item.deliveryAddress.substring(0, 30) + '...' : item.deliveryAddress}</span>
                    )}
                    {item.deliveryType === 'delivery' && item.delivery_cost > 0 && (
                      <span> • +{item.delivery_cost} ₽</span>
                    )}
                  </div>
                </ItemInfo>
                
                <QuantityControl>
                                   <QuantityButton
                   onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                   disabled={item.quantity <= 1}
                 >
                   <FaMinus />
                 </QuantityButton>
                 <QuantityInput
                   type="number"
                   value={item.quantity}
                   onChange={(e) => handleUpdateQuantity(item.id, parseInt(e.target.value) || 1)}
                   min="1"
                 />
                 <QuantityButton
                   onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                 >
                   <FaPlus />
                 </QuantityButton>
                </QuantityControl>
                
                <ItemTotal>
                  {itemTotal.toFixed(2)} ₽
                  {deliveryCost > 0 && (
                    <div style={{ fontSize: '0.8rem', color: '#6b7280', fontWeight: 'normal' }}>
                      (включает доставку: {deliveryCost} ₽)
                    </div>
                  )}
                </ItemTotal>
                
                                 <RemoveButton onClick={() => handleRemoveItem(item.id)}>
                   <FaTrash />
                 </RemoveButton>
              </CartItem>
            );
          })}
        </CartItems>

        <CartSummary>
          <SummaryTitle>Итого</SummaryTitle>
          
          <SummaryRow>
            <span>Подытог:</span>
            <span>{subtotal} ₽</span>
          </SummaryRow>
          
          {deliveryTotal > 0 && (
            <SummaryRow>
              <span>Доставка:</span>
              <span>{deliveryTotal} ₽</span>
            </SummaryRow>
          )}
          
          <SummaryRow>
            <span>Комиссия сервиса (5%):</span>
            <span>{serviceFee.toFixed(2)} ₽</span>
          </SummaryRow>
          
          <SummaryRow>
            <span>Итого к оплате:</span>
            <span>{total.toFixed(2)} ₽</span>
          </SummaryRow>
          
          <CheckoutButton 
            onClick={handleCheckout}
            disabled={loading || cartItems.length === 0}
          >
            {loading ? 'Оформление...' : 'Оформить заказ'}
          </CheckoutButton>
        </CartSummary>
      </CartContent>
    </CartContainer>
  );
}

export default CartPage; 