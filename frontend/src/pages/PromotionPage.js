import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FaStar, FaMapMarkerAlt, FaClock, FaTruck, FaChevronLeft, FaCalendarAlt, FaCheck, FaExclamationTriangle } from 'react-icons/fa';
import { promotionsAPI } from '../utils/api';
import { useCart } from '../utils/cartContext';
import { useAuth } from '../utils/authContext';
import { getBannerUrl, getProductImageUrl } from '../utils/imageUtils';

const PageContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const BackButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  font-size: 1rem;
  margin-bottom: 2rem;
  padding: 0.5rem;
  border-radius: 8px;
  
  &:hover {
    background: #f3f4f6;
    color: #374151;
  }
`;

const PromotionHeader = styled.div`
  background: white;
  border-radius: 20px;
  padding: 3rem 2rem;
  margin-bottom: 3rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  text-align: center;
`;

const PromotionImage = styled.div`
  width: 300px;
  height: 200px;
  margin: 0 auto 2rem;
  border-radius: 16px;
  overflow: hidden;
  background: #f3f4f6;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const PromotionTitle = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 1rem;
`;

const PromotionPrice = styled.div`
  font-size: 2rem;
  font-weight: 600;
  color: #10b981;
  margin-bottom: 1rem;
`;

const PromotionDescription = styled.p`
  font-size: 1.1rem;
  color: #6b7280;
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.6;
`;

const PromotionPeriod = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  color: #6b7280;
  margin-top: 1rem;
`;

const ContentGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 3rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const MainContent = styled.div`
  background: white;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const Sidebar = styled.div`
  background: white;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  height: fit-content;
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ProductsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ProductItem = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #f9fafb;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: #f3f4f6;
    border-color: #d1d5db;
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
`;

const ProductImage = styled.div`
  width: 80px;
  height: 60px;
  border-radius: 8px;
  overflow: hidden;
  background: #f3f4f6;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const ProductInfo = styled.div`
  flex: 1;
`;

const ProductTitle = styled.div`
  font-weight: 600;
  color: #111827;
  margin-bottom: 0.25rem;
`;

const ProductPrice = styled.div`
  color: #6b7280;
  font-size: 0.9rem;
`;

const RentalForm = styled.div`
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
`;

const FormGroup = styled.div`
  margin-bottom: 1rem;
`;

const FormLabel = styled.label`
  display: block;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
`;

const FormInput = styled.input`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s ease;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const FormSelect = styled.select`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 1rem;
  background: white;
  transition: border-color 0.2s ease;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const AvailabilityStatus = styled.div`
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
  
  &.available {
    background: #d1fae5;
    color: #065f46;
    border: 1px solid #a7f3d0;
  }
  
  &.unavailable {
    background: #fee2e2;
    color: #991b1b;
    border: 1px solid #fca5a5;
  }
  
  &.checking {
    background: #dbeafe;
    color: #1e40af;
    border: 1px solid #93c5fd;
  }
`;

const BookButton = styled.button`
  width: 100%;
  padding: 1rem;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(16, 185, 129, 0.3);
  }
  
  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem;
  color: #6b7280;
`;

function PromotionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [promotion, setPromotion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [rentalData, setRentalData] = useState({
    startDate: '',
    endDate: '',
    quantity: 1,
    notes: '',
    deliveryType: 'pickup'
  });
  const [availability, setAvailability] = useState(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    loadPromotion();
  }, [id]);

  // Устанавливаем минимальную дату как сегодня
  const today = new Date().toISOString().split('T')[0];

  const loadPromotion = async () => {
    try {
      setLoading(true);
      const response = await promotionsAPI.getPromotion(id);
      if (response.data.success) {
        setPromotion(response.data.promotion);
      } else {
        setError('Акция не найдена');
      }
    } catch (error) {
      console.error('Ошибка загрузки акции:', error);
      setError('Ошибка загрузки акции');
    } finally {
      setLoading(false);
    }
  };

  const checkAvailability = async () => {
    if (!rentalData.startDate || !rentalData.endDate) {
      alert('Пожалуйста, выберите даты аренды');
      return;
    }

    try {
      setCheckingAvailability(true);
      setAvailability(null);
      
      const response = await promotionsAPI.checkAvailability(id, {
        start_date: rentalData.startDate,
        end_date: rentalData.endDate,
        quantity: rentalData.quantity
      });

      if (response.data.success) {
        setAvailability(response.data);
      } else {
        setAvailability({
          success: false,
          error: response.data.error || 'Ошибка проверки доступности'
        });
      }
    } catch (error) {
      console.error('Ошибка проверки доступности:', error);
      setAvailability({
        success: false,
        error: 'Ошибка проверки доступности'
      });
    } finally {
      setCheckingAvailability(false);
    }
  };

  const handleBookPromotion = async () => {
    if (!user) {
      alert('Пожалуйста, войдите в систему для бронирования акции');
      return;
    }

    if (!availability || !availability.success) {
      alert('Пожалуйста, сначала проверьте доступность акции');
      return;
    }

    try {
      setBookingLoading(true);
      
      // Создаем бронирование для акции
      const response = await promotionsAPI.bookPromotion(id, {
        start_date: rentalData.startDate,
        end_date: rentalData.endDate,
        quantity: rentalData.quantity,
        notes: rentalData.notes,
        delivery_type: rentalData.deliveryType
      });

      if (response.data.success) {
        alert('Акция успешно забронирована!');
        navigate('/bookings');
      } else {
        alert('Ошибка бронирования: ' + response.data.error);
      }
    } catch (error) {
      console.error('Ошибка бронирования акции:', error);
      alert('Ошибка бронирования акции');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setRentalData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Сбрасываем статус доступности при изменении дат
    if (field === 'startDate' || field === 'endDate') {
      setAvailability(null);
    }
  };

  const handleContactSeller = () => {
    if (!rentalData.startDate || !rentalData.endDate) {
      alert('Пожалуйста, выберите даты аренды');
      return;
    }

    // Формируем сообщение для продавца
    const message = `Здравствуйте! Хочу забронировать акцию "${promotion.title}" на следующие даты:

📅 Дата начала: ${new Date(rentalData.startDate).toLocaleDateString('ru-RU')}
📅 Дата окончания: ${new Date(rentalData.endDate).toLocaleDateString('ru-RU')}
📦 Количество: ${rentalData.quantity} комплект(ов)
🚚 Тип доставки: ${rentalData.deliveryType === 'pickup' ? 'Самовывоз' : 'Доставка'}
💰 Цена акции: ${promotion.price} ₽
📝 Дополнительно: ${rentalData.notes || 'Не указано'}

Пожалуйста, подтвердите доступность и условия бронирования.`;

    // Переходим в личные сообщения с предзаполненным текстом
    const encodedMessage = encodeURIComponent(message);
    const chatUrl = `/chat?seller=${promotion.seller_id}&message=${encodedMessage}`;
    
    // Если есть страница чата, переходим туда, иначе показываем сообщение
    if (window.location.pathname.includes('/chat')) {
      // Если уже на странице чата, показываем сообщение
      alert('Сообщение для продавца:\n\n' + message);
    } else {
      // Переходим в чат или показываем сообщение
      try {
        navigate(chatUrl);
      } catch (error) {
        // Если страница чата не найдена, показываем сообщение
        alert('Сообщение для продавца:\n\n' + message);
      }
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <EmptyState>Загрузка акции...</EmptyState>
      </PageContainer>
    );
  }

  if (error || !promotion) {
    return (
      <PageContainer>
        <EmptyState>
          <h2>Акция не найдена</h2>
          <p>{error}</p>
        </EmptyState>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <BackButton onClick={() => navigate(-1)}>
        <FaChevronLeft />
        Назад
      </BackButton>

      <PromotionHeader>
        <PromotionImage>
          {promotion.cover_image_url ? (
            <img 
              src={getProductImageUrl(promotion.cover_image_url)} 
              alt={promotion.title} 
            />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af' }}>
              Нет фото
            </div>
          )}
        </PromotionImage>
        
        <PromotionTitle>{promotion.title}</PromotionTitle>
        <PromotionPrice>{promotion.price} ₽</PromotionPrice>
        
        {promotion.description && (
          <PromotionDescription>{promotion.description}</PromotionDescription>
        )}
        
        <PromotionPeriod>
          <FaClock />
          {promotion.starts_at ? new Date(promotion.starts_at).toLocaleDateString('ru-RU') : '—'}
          {promotion.ends_at ? ` — ${new Date(promotion.ends_at).toLocaleDateString('ru-RU')}` : ''}
        </PromotionPeriod>
        
        {/* Уведомление о тестировании */}
        <div style={{ 
          marginTop: '1.5rem', 
          padding: '1rem', 
          background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)', 
          border: '1px solid #f59e0b', 
          borderRadius: '12px',
          textAlign: 'left',
          maxWidth: '600px',
          margin: '1.5rem auto 0'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '1.2rem' }}>🧪</span>
            <strong style={{ color: '#92400e' }}>Раздел в разработке</strong>
          </div>
          <p style={{ margin: 0, color: '#92400e', fontSize: '0.9rem', lineHeight: '1.4' }}>
            Функция автоматического бронирования акций находится на этапе тестирования. 
            Для заказа свяжитесь с продавцом через личные сообщения.
          </p>
        </div>
      </PromotionHeader>

      <ContentGrid>
        <MainContent>
          <SectionTitle>📦 В эту акцию входит:</SectionTitle>
          <ProductsList>
            {promotion.items?.map((item) => (
              <ProductItem key={item.id} onClick={() => window.open(`/product/${item.product.id}`, '_blank')}>
                <ProductImage>
                  {item.product.primary_image ? (
                    <img 
                      src={getProductImageUrl(item.product.primary_image)} 
                      alt={item.product.title} 
                    />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: '0.8rem' }}>
                      Нет фото
                    </div>
                  )}
                </ProductImage>
                <ProductInfo>
                  <ProductTitle>{item.product.title}</ProductTitle>
                  <ProductPrice>
                    {item.product.price_per_day ? `${item.product.price_per_day} ₽/день` : 'Цена не указана'}
                  </ProductPrice>
                </ProductInfo>
              </ProductItem>
            ))}
          </ProductsList>
        </MainContent>

        <Sidebar>
          <SectionTitle>🎯 Забронировать акцию</SectionTitle>
          
          <RentalForm>
            <FormGroup>
              <FormLabel>Дата начала аренды</FormLabel>
              <FormInput
                type="date"
                value={rentalData.startDate}
                onChange={(e) => handleInputChange('startDate', e.target.value)}
                min={today}
                required
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Дата окончания аренды</FormLabel>
              <FormInput
                type="date"
                value={rentalData.endDate}
                onChange={(e) => handleInputChange('endDate', e.target.value)}
                min={rentalData.startDate || today}
                required
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Количество комплектов</FormLabel>
              <FormInput
                type="number"
                value={rentalData.quantity}
                onChange={(e) => handleInputChange('quantity', parseInt(e.target.value))}
                min="1"
                max="10"
                required
              />
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Тип доставки</FormLabel>
              <FormSelect
                value={rentalData.deliveryType}
                onChange={(e) => handleInputChange('deliveryType', e.target.value)}
              >
                <option value="pickup">Самовывоз</option>
                <option value="delivery">Доставка</option>
              </FormSelect>
            </FormGroup>
            
            <FormGroup>
              <FormLabel>Дополнительные заметки</FormLabel>
              <FormInput
                type="text"
                value={rentalData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                placeholder="Особые требования или пожелания"
              />
            </FormGroup>
            
            <BookButton 
              onClick={handleContactSeller}
              disabled={!rentalData.startDate || !rentalData.endDate}
              style={{ marginBottom: '1rem' }}
            >
              💬 Связаться с продавцом
            </BookButton>
          </RentalForm>
          
          {availability && (
            <AvailabilityStatus className={availability.success ? 'available' : 'unavailable'}>
              {availability.success ? (
                <>
                  <FaCheck />
                  Акция доступна на выбранные даты
                </>
              ) : (
                <>
                  <FaExclamationTriangle />
                  {availability.error}
                </>
              )}
            </AvailabilityStatus>
          )}
          
          {availability && availability.success && (
            <BookButton 
              onClick={handleBookPromotion}
              disabled={bookingLoading}
            >
              {bookingLoading ? 'Бронирую...' : `Забронировать за ${promotion.price} ₽`}
            </BookButton>
          )}
          
          <div style={{ marginTop: '1rem', padding: '1rem', background: '#f3f4f6', borderRadius: '8px' }}>
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#374151' }}>ℹ️ Что включено:</h4>
            <ul style={{ margin: 0, paddingLeft: '1.5rem', color: '#6b7280' }}>
              <li>Все товары из акции</li>
              <li>Бронирование на выбранные даты</li>
              <li>Проверка доступности</li>
              <li>Единая цена за комплект</li>
            </ul>
          </div>
        </Sidebar>
      </ContentGrid>
    </PageContainer>
  );
}

export default PromotionPage;
