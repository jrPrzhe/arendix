import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FaHeart, FaShoppingCart, FaStar, FaMapMarkerAlt, FaUser, FaArrowLeft, FaComments, FaChevronDown, FaChevronUp, FaChevronLeft, FaChevronRight, FaTruck, FaTag, FaShieldAlt, FaInfoCircle } from 'react-icons/fa';
import { productsAPI, messagesAPI, bookingsAPI } from '../utils/api';
import ProductReviews from '../components/ProductReviews';
import { useAuth } from '../utils/authContext';
import { apiUtils } from '../utils/api';

const ProductContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const ProductHeader = styled.div`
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

const ProductContent = styled.div`
  display: grid;
  grid-template-columns: 110px 1.4fr 1.2fr;
  gap: 2rem;
  align-items: start;
  
  @media (max-width: 1200px) {
    grid-template-columns: 100px 1fr 1fr;
    gap: 1.5rem;
  }
  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;

const Gallery = styled.div`
  display: contents;
`;

const MainImage = styled.div`
  position: relative;
  height: 400px;
  background: linear-gradient(45deg, #f3f4f6, #e5e7eb);
  border-radius: 15px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  font-size: 3rem;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const VerticalThumbs = styled.div`
  grid-column: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 400px;
  overflow: auto;
  padding-right: 2px;

  @media (max-width: 1024px) {
    order: 2;
    flex-direction: row;
    max-height: initial;
    overflow: visible;
  }
`;

const ArrowButton = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(255,255,255,0.8);
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #374151;
  box-shadow: 0 2px 6px rgba(0,0,0,0.15);
  transition: background 0.2s ease;

  &:hover { background: white; }

  &.left { left: 10px; }
  &.right { right: 10px; }
`;

// горизонтальные миниатюры больше не используются

const Thumb = styled.button`
  border: 2px solid ${props => props.active ? '#2563eb' : 'transparent'};
  border-radius: 8px;
  padding: 0;
  background: transparent;
  width: 80px;
  height: 80px;
  flex: 0 0 auto;
  overflow: hidden;
  cursor: pointer;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

const ProductInfo = styled.div`
  background: #ffffff;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
  height: fit-content;
  position: sticky;
  top: 20px;
`;

const ProductTitle = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 1rem;
`;

const ProductPrice = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: #2563eb;
  margin-bottom: 0.5rem;
`;

const ProductLocation = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #6b7280;
  margin-bottom: 1rem;
`;

const ProductDescription = styled.p`
  color: #374151;
  line-height: 1.6;
  margin-bottom: 2rem;
`;

const Divider = styled.hr`
  border: none;
  border-top: 1px solid #e5e7eb;
  margin: 1.25rem 0;
`;

const Section = styled.div`
  background: #fafafa;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 1rem 1.25rem;
  box-shadow: 0 1px 2px rgba(0,0,0,0.03);
  margin-bottom: 1rem;
`;

const SectionTitle = styled.h3`
  font-size: 1.15rem;
  font-weight: 600;
  color: #111827;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
`;

const TagsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0.5rem 0 1rem;
`;

const Tag = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 0.8rem;
  background: #f9fafb;
  color: #374151;
  border: 1px solid #e5e7eb;
`;

const BadgeRow = styled.div`
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin: 0.5rem 0 0.75rem;
`;

const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 0.85rem;
  color: #111827;
  ${props => props.variant === 'price' && `background: #dbeafe; color: #1e3a8a; border: 1px solid #bfdbfe;`}
  ${props => props.variant === 'ok' && `background: #dcfce7; color: #065f46; border: 1px solid #bbf7d0;`}
  ${props => props.variant === 'warn' && `background: #fef3c7; color: #92400e; border: 1px solid #fde68a;`}
  ${props => props.variant === 'bad' && `background: #fee2e2; color: #991b1b; border: 1px solid #fecaca;`}
`;

const Tooltip = styled.span`
  position: relative;
  display: inline-flex;
  align-items: center;
  cursor: default;
  &:hover > span {
    opacity: 1;
    visibility: visible;
    transform: translateY(-4px);
  }
  & > span {
    position: absolute;
    bottom: 100%;
    left: 50%;
    transform: translate(-50%, 0);
    background: #111827;
    color: #fff;
    padding: 6px 8px;
    border-radius: 6px;
    font-size: 12px;
    white-space: nowrap;
    opacity: 0;
    visibility: hidden;
    transition: all 0.15s ease;
    pointer-events: none;
  }
`;

const ProductQuantity = styled.div`
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 2rem;
`;

const QuantityHeader = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const QuantityInfo = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
`;

const QuantityLabel = styled.span`
  color: #6b7280;
  font-size: 0.9rem;
`;

const QuantityValue = styled.span`
  font-weight: 600;
  color: #1f2937;
`;

const AvailabilityStatus = styled.div`
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 500;
  text-align: center;
  
  &.available {
    background: #d1fae5;
    color: #065f46;
    border: 1px solid #a7f3d0;
  }
  
  &.limited {
    background: #fef3c7;
    color: #92400e;
    border: 1px solid #fde68a;
  }
  
  &.unavailable {
    background: #fee2e2;
    color: #991b1b;
    border: 1px solid #fecaca;
  }
`;

const BookedItemsInfo = styled.div`
  margin-top: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
`;

const BookedItemsHeader = styled.h4`
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  transition: background-color 0.2s ease;
  
  &:hover {
    background-color: #f3f4f6;
  }
  
  span {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  svg {
    color: #6b7280;
    transition: transform 0.2s ease;
  }
`;

const BookedItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.75rem;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  margin-bottom: 0.5rem;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const BookedItemInfo = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const BookedItemQuantity = styled.span`
  font-weight: 600;
  color: #1f2937;
  font-size: 0.9rem;
`;

const BookedItemDates = styled.span`
  font-size: 0.875rem;
  color: #6b7280;
`;

const BookedItemStatus = styled.span`
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-weight: 500;
  align-self: flex-end;
  
  &.confirmed {
    background: #dbeafe;
    color: #1e40af;
  }
  
  &.in_progress {
    background: #fef3c7;
    color: #92400e;
  }
`;

const SellerInfo = styled.div`
  background: #f8f9fa;
  border-radius: 10px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  border: 1px solid #e5e7eb;
`;

const SellerHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
`;

const SellerAvatar = styled.div`
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 1.2rem;
`;

const SellerDetails = styled.div`
  flex: 1;
`;

const SellerName = styled.div`
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.25rem;
  cursor: pointer;
  transition: color 0.3s ease;
  
  &:hover {
    color: #2563eb;
  }
`;

const SellerLocation = styled.div`
  font-size: 0.9rem;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const SellerRating = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
  
  .stars {
    display: flex;
    gap: 0.25rem;
  }
  
  .star {
    color: #ffd700;
  }
`;

const ViewStoreButton = styled.button`
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.5rem 1rem;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.3s ease;
  
  &:hover {
    background: #1d4ed8;
  }
`;

const RentalForm = styled.div`
  margin-bottom: 2rem;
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
  padding: 0.75rem;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }
`;

const Button = styled.button`
  width: 100%;
  padding: 1rem;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  
  &.primary {
    background: #10b981;
    color: white;
    
    &:hover {
      background: #059669;
      transform: translateY(-2px);
    }
    
    &:disabled {
      background: #9ca3af;
      cursor: not-allowed;
      transform: none;
    }
  }
  
  &.secondary {
    background: #f3f4f6;
    color: #374151;
    
    &:hover {
      background: #e5e7eb;
    }
  }
`;

const LoadingSpinner = styled.div`
  text-align: center;
  padding: 3rem;
  color: #6b7280;
`;

const ErrorMessage = styled.div`
  text-align: center;
  padding: 3rem;
  color: #ef4444;
`;

const BookingModal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 15px;
  padding: 2rem;
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
`;

const ModalTitle = styled.h2`
  margin-bottom: 1.5rem;
  color: #1f2937;
`;

const BookingSummary = styled.div`
  background: #f8fafc;
  border-radius: 10px;
  padding: 1rem;
  margin-bottom: 1.5rem;
`;

const SummaryRow = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  
  &:last-child {
    margin-bottom: 0;
    font-weight: 600;
    font-size: 1.1rem;
    color: #2563eb;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
`;

const ModalButton = styled.button`
  flex: 1;
  padding: 0.75rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &.primary {
    background: #2563eb;
    color: white;
    
    &:hover {
      background: #1d4ed8;
    }
    
    &:disabled {
      background: #9ca3af;
      cursor: not-allowed;
    }
  }
  
  &.secondary {
    background: #f3f4f6;
    color: #374151;
    
    &:hover {
      background: #e5e7eb;
    }
  }
`;

function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [rentalData, setRentalData] = useState({
    startDate: '',
    endDate: '',
    quantity: 1,
    notes: ''
  });
  const [chatLoading, setChatLoading] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [showBookedItems, setShowBookedItems] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [isDescOpen, setIsDescOpen] = useState(true);
  const [isStockOpen, setIsStockOpen] = useState(true);

  const toAbsoluteUrl = (rawUrl) => {
    if (!rawUrl) return '';
    const isAbsolute = /^https?:\/\//i.test(rawUrl);
    const base = (process.env.REACT_APP_API_URL ? process.env.REACT_APP_API_URL.replace('/api', '') : window.location.origin.replace(':3000', ':3001'));
    return isAbsolute ? rawUrl : `${base}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;
  };

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await productsAPI.getProduct(id);
      
      if (response.data.success) {
        setProduct(response.data.product);
      } else {
        setError('Товар не найден');
      }
    } catch (error) {
      console.error('Ошибка загрузки товара:', error);
      setError('Ошибка загрузки товара');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setActiveImageIdx(0);
  }, [product?.id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setRentalData(prev => ({
      ...prev,
      [name]: name === 'quantity' ? parseInt(value) || 1 : value
    }));
  };

  const handleCreateBooking = async () => {
    if (!user) {
      alert('Пожалуйста, войдите в систему для бронирования');
      return;
    }

    if (!rentalData.startDate || !rentalData.endDate) {
      alert('Пожалуйста, выберите даты аренды');
      return;
    }

    if (new Date(rentalData.startDate) >= new Date(rentalData.endDate)) {
      alert('Дата окончания должна быть позже даты начала');
      return;
    }

    try {
      setBookingLoading(true);
      
      // Сначала проверяем доступность товара
      const availabilityResponse = await bookingsAPI.checkAvailability(id, {
        startDate: rentalData.startDate,
        endDate: rentalData.endDate,
        quantity: rentalData.quantity
      });

      if (!availabilityResponse.data.success) {
        alert('Ошибка проверки доступности: ' + availabilityResponse.data.error);
        return;
      }

      const availability = availabilityResponse.data.availability;
      
      if (!availability.isAvailable) {
        let errorMessage = availability.message;
        
        // Добавляем дополнительную информацию о доступности
        if (availabilityResponse.data.details) {
          const details = availabilityResponse.data.details;
          if (details.nextAvailableDate) {
            errorMessage += `\n\nСледующая доступная дата: ${new Date(details.nextAvailableDate).toLocaleDateString('ru-RU')}`;
          }
          if (details.conflictingPeriods && details.conflictingPeriods.length > 0) {
            errorMessage += '\n\nРекомендуется связаться с продавцом для уточнения деталей.';
          }
        }
        
        alert(errorMessage);
        return;
      }

      // Если товар доступен, создаем бронирование
      const response = await bookingsAPI.createDraft({
        productId: id,
        startDate: rentalData.startDate,
        endDate: rentalData.endDate,
        quantity: rentalData.quantity,
        notes: rentalData.notes
      });

      if (response.data.success) {
        alert('Черновик бронирования создан! Теперь вы можете отправить его продавцу.');
        setShowBookingModal(false);
        // Можно перенаправить на страницу бронирований
        navigate('/bookings');
      } else {
        alert('Ошибка создания бронирования: ' + response.data.error);
      }
    } catch (error) {
      console.error('Ошибка создания бронирования:', error);
      
      // Обрабатываем ошибки доступности
      if (error.response && error.response.data && error.response.data.error) {
        let errorMessage = error.response.data.error;
        
        if (error.response.data.availabilityInfo) {
          const info = error.response.data.availabilityInfo;
          if (info.nextAvailableDate) {
            errorMessage += `\n\nСледующая доступная дата: ${new Date(info.nextAvailableDate).toLocaleDateString('ru-RU')}`;
          }
          if (info.conflictingPeriods && info.conflictingPeriods.length > 0) {
            errorMessage += '\n\nРекомендуется связаться с продавцом для уточнения деталей.';
          }
        }
        
        alert(errorMessage);
      } else {
        alert('Ошибка создания бронирования. Попробуйте позже.');
      }
    } finally {
      setBookingLoading(false);
    }
  };

  const handleWriteToSeller = async () => {
    if (!user) {
      alert('Пожалуйста, войдите в систему для отправки сообщения');
      return;
    }

    if (user.role !== 'client') {
      alert('Только клиенты могут писать продавцам');
      return;
    }

    try {
      setChatLoading(true);
      const response = await messagesAPI.initiateChat(id);
      
      if (response.data.success) {
        // Теперь используем chat_id для навигации
        navigate(`/chat?chatId=${response.data.chat.chat_id}`);
      } else {
        alert('Ошибка создания чата: ' + response.data.error);
      }
    } catch (error) {
      console.error('Ошибка инициации чата:', error);
      alert('Ошибка создания чата. Попробуйте позже.');
    } finally {
      setChatLoading(false);
    }
  };

  const calculateTotalPrice = () => {
    if (!rentalData.startDate || !rentalData.endDate) return 0;
    
    const startDate = new Date(rentalData.startDate);
    const endDate = new Date(rentalData.endDate);
    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    
    return (product.price_per_day * days * rentalData.quantity).toFixed(2);
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <FaStar key={i} className={`star ${i < rating ? 'filled' : ''}`} />
    ));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'confirmed':
        return 'Подтверждено';
      case 'in_progress':
        return 'В аренде';
      default:
        return status;
    }
  };

  if (loading) {
    return <LoadingSpinner>Загрузка товара...</LoadingSpinner>;
  }

  if (error) {
    return <ErrorMessage>{error}</ErrorMessage>;
  }

  if (!product) {
    return <ErrorMessage>Товар не найден</ErrorMessage>;
  }

  return (
    <ProductContainer>
      <ProductHeader>
        <BackButton onClick={() => navigate('/')}>
          <FaArrowLeft />
          Назад
        </BackButton>
      </ProductHeader>

      <ProductContent>
        <Gallery>
          <VerticalThumbs>
            {(() => {
              const imagesList = (product.images && product.images.length > 0)
                ? product.images
                : (product.primary_image ? [{ image_url: product.primary_image }] : []);
              return imagesList.map((img, i) => (
                <Thumb key={img.id || i} active={i === activeImageIdx} onClick={() => setActiveImageIdx(i)}>
                  <img src={toAbsoluteUrl(img.image_url || img)} alt={`${product.title} #${i+1}`} />
                </Thumb>
              ));
            })()}
          </VerticalThumbs>

          <div style={{ gridColumn: 2 }}>
          <MainImage>
            {(() => {
              const imagesList = (product.images && product.images.length > 0)
                ? product.images.map(i => toAbsoluteUrl(i.image_url))
                : (product.primary_image ? [toAbsoluteUrl(product.primary_image)] : []);
              const current = imagesList[activeImageIdx];
              if (!current) return '🖼️';
              return <img src={current} alt={product.title} />;
            })()}
            {product.images && product.images.length > 1 && (
              <>
                <ArrowButton className="left" onClick={() => setActiveImageIdx((idx) => {
                  const max = product.images.length - 1;
                  return idx <= 0 ? max : idx - 1;
                })} aria-label="Предыдущее фото">
                  <FaChevronLeft />
                </ArrowButton>
                <ArrowButton className="right" onClick={() => setActiveImageIdx((idx) => {
                  const max = product.images.length - 1;
                  return idx >= max ? 0 : idx + 1;
                })} aria-label="Следующее фото">
                  <FaChevronRight />
                </ArrowButton>
              </>
            )}
          </MainImage>
          </div>
        </Gallery>
        <ProductInfo>
          <ProductTitle>{product.title}</ProductTitle>
          <ProductPrice>{product.price_per_day} ₽/день</ProductPrice>
          {/* Критичные бейджи */}
          {(() => {
            const total = product.quantity || 1;
            const available = product.available_quantity || total;
            const allOk = available === total && available > 0;
            const none = available <= 0;
            return (
              <BadgeRow>
                <Badge variant="price"><FaTag /> Цена/день: {product.price_per_day} ₽</Badge>
                <Badge variant={none ? 'bad' : allOk ? 'ok' : 'warn'}>
                  <FaInfoCircle /> Доступно: {available} из {total}
                </Badge>
              </BadgeRow>
            );
          })()}
          <TagsRow>
            <Tag title="Тип выдачи">
              <FaTruck /> {product.delivery_type === 'delivery' ? 'Доставка' : product.delivery_type === 'both' ? 'Доставка и самовывоз' : 'Самовывоз'}
            </Tag>
            {product.min_rental_days ? (
              <Tag title="Минимальный срок аренды"><FaTag /> от {product.min_rental_days} дн.</Tag>
            ) : null}
            {product.deposit_amount ? (
              <Tag title="Залог"><FaShieldAlt /> залог {product.deposit_amount} ₽</Tag>
            ) : null}
          </TagsRow>
          <ProductLocation>
            <FaMapMarkerAlt />
            {product.pickup_address || 'Адрес не указан'}
          </ProductLocation>
          <Divider />
          <Section>
            <SectionTitle>
              <FaInfoCircle /> Описание
              <button onClick={() => setIsDescOpen(o => !o)} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', cursor: 'pointer', color: '#374151' }} aria-label="Переключить описание">
                {isDescOpen ? <FaChevronUp /> : <FaChevronDown />}
              </button>
            </SectionTitle>
            {isDescOpen && (
              <>
                <ProductDescription>
                  {product.description ? (
                    showFullDesc || product.description.length <= 300
                      ? product.description
                      : product.description.substring(0, 300) + '…'
                  ) : 'Описание не указано'}
                </ProductDescription>
                {product.description && product.description.length > 300 && (
                  <button onClick={() => setShowFullDesc(v => !v)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#f9fafb', cursor: 'pointer' }}>
                    {showFullDesc ? 'Свернуть текст' : 'Читать полностью'}
                  </button>
                )}
              </>
            )}
          </Section>
          
          <Section>
            <SectionTitle>
              Наличие
              <button onClick={() => setIsStockOpen(o => !o)} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', cursor: 'pointer', color: '#374151' }} aria-label="Переключить наличие">
                {isStockOpen ? <FaChevronUp /> : <FaChevronDown />}
              </button>
            </SectionTitle>
            {isStockOpen && (
            <ProductQuantity style={{ background: 'transparent', border: '1px solid #e5e7eb' }}>
              <QuantityInfo>
                <QuantityLabel>Общее количество:</QuantityLabel>
                <QuantityValue>{product.quantity || 1} шт.</QuantityValue>
              </QuantityInfo>
              <QuantityInfo>
                <QuantityLabel>Доступно сейчас:</QuantityLabel>
                <QuantityValue>{product.available_quantity || product.quantity || 1} шт.</QuantityValue>
              </QuantityInfo>
              <AvailabilityStatus title={(product.available_quantity || product.quantity || 1) > 0 ? 'Есть в наличии' : 'Нет в наличии'}
                className={
                  (product.available_quantity || product.quantity || 1) > 0
                    ? (product.available_quantity || product.quantity || 1) === (product.quantity || 1)
                      ? 'available'
                      : 'limited'
                    : 'unavailable'
                }
              >
                {(product.available_quantity || product.quantity || 1) > 0
                  ? (product.available_quantity || product.quantity || 1) === (product.quantity || 1)
                    ? '✅ Доступен'
                    : '⚠️ Ограниченная доступность'
                  : '❌ Недоступен'}
              </AvailabilityStatus>
              {product.booked_items && product.booked_items.length > 0 && (
                <BookedItemsInfo>
                  <BookedItemsHeader onClick={() => setShowBookedItems(!showBookedItems)}>
                    <span>
                      <Tooltip>
                        📅 Забронировано: {product.total_booked_quantity} шт.
                        <span>Показать периоды бронирования</span>
                      </Tooltip>
                    </span>
                    {showBookedItems ? <FaChevronUp /> : <FaChevronDown />}
                  </BookedItemsHeader>
                  {showBookedItems && (
                    product.booked_items.map((item, index) => (
                      <BookedItem key={index}>
                        <BookedItemInfo>
                          <BookedItemQuantity>
                            {item.booked_quantity} шт.
                          </BookedItemQuantity>
                          <BookedItemDates>
                            {formatDate(item.start_date)} - {formatDate(item.end_date)}
                          </BookedItemDates>
                        </BookedItemInfo>
                        <BookedItemStatus className={item.status}>
                          {getStatusText(item.status)}
                        </BookedItemStatus>
                      </BookedItem>
                    ))
                  )}
                </BookedItemsInfo>
              )}
            </ProductQuantity>
            )}
          </Section>
          
          <Section>
            <SectionTitle>Бронирование</SectionTitle>
          <RentalForm>
            <FormGroup>
              <Label>Дата начала</Label>
              <Input
                type="date"
                name="startDate"
                value={rentalData.startDate}
                onChange={handleInputChange}
                min={new Date().toISOString().split('T')[0]}
              />
            </FormGroup>
            
            <FormGroup>
              <Label>Дата окончания</Label>
              <Input
                type="date"
                name="endDate"
                value={rentalData.endDate}
                onChange={handleInputChange}
                min={rentalData.startDate || new Date().toISOString().split('T')[0]}
              />
            </FormGroup>
            
            <FormGroup>
              <Label>Количество</Label>
              <Input
                type="number"
                name="quantity"
                value={rentalData.quantity}
                onChange={handleInputChange}
                min="1"
                max={product.available_quantity || product.quantity || 1}
                title={`Максимальное количество: ${product.available_quantity || product.quantity || 1} шт.`}
              />
            </FormGroup>

            <FormGroup>
              <Label>Примечания (необязательно)</Label>
              <Input
                as="textarea"
                name="notes"
                value={rentalData.notes}
                onChange={handleInputChange}
                placeholder="Дополнительная информация для продавца..."
                rows="3"
              />
            </FormGroup>

            <div style={{ textAlign: 'center', marginBottom: '1rem', fontSize: '1.2rem', fontWeight: '600' }}>
              Итого: {calculateTotalPrice()} ₽
            </div>

            <Button 
              className="primary"
              onClick={() => setShowBookingModal(true)}
              disabled={!rentalData.startDate || !rentalData.endDate}
            >
              <FaShoppingCart />
              Забронировать
            </Button>
            
            <Button 
              className="secondary"
              onClick={handleWriteToSeller}
              disabled={chatLoading || !user || user.role !== 'client'}
            >
              <FaComments />
              {chatLoading ? 'Создание чата...' : 'Написать продавцу'}
            </Button>
            
            <Button className="secondary">
              <FaHeart />
              В избранное
            </Button>
          </RentalForm>
          </Section>

          {product.seller && (
            <>
              <Divider />
              <SellerInfo>
                <SellerHeader>
                  <SellerAvatar>
                    {product.seller.name ? product.seller.name.charAt(0) : 'П'}
                  </SellerAvatar>
                  <SellerDetails>
                    <SellerName onClick={() => navigate(`/seller/${product.seller.id}`)}>
                      {product.seller.name || 'Продавец'}
                    </SellerName>
                    <SellerLocation>
                      <FaMapMarkerAlt />
                      {product.seller.location || 'Локация не указана'}
                    </SellerLocation>
                    <SellerRating>
                      <div className="stars">
                        {renderStars(product.seller.rating || 0)}
                      </div>
                      <span>({(product.seller.rating || 0).toFixed(1)})</span>
                    </SellerRating>
                  </SellerDetails>
                </SellerHeader>
                <ViewStoreButton onClick={() => navigate(`/seller/${product.seller.id}`)}>
                  Перейти в магазин
                </ViewStoreButton>
              </SellerInfo>
            </>
          )}
        </ProductInfo>
      </ProductContent>

      {/* Модальное окно подтверждения бронирования */}
      {showBookingModal && (
        <BookingModal onClick={() => setShowBookingModal(false)}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalTitle>Подтверждение бронирования</ModalTitle>
            
            <BookingSummary>
              <SummaryRow>
                <span>Товар:</span>
                <span>{product.title}</span>
              </SummaryRow>
              <SummaryRow>
                <span>Даты:</span>
                <span>{rentalData.startDate} - {rentalData.endDate}</span>
              </SummaryRow>
              <SummaryRow>
                <span>Количество дней:</span>
                <span>{Math.ceil((new Date(rentalData.endDate) - new Date(rentalData.startDate)) / (1000 * 60 * 60 * 24))}</span>
              </SummaryRow>
              <SummaryRow>
                <span>Количество:</span>
                <span>{rentalData.quantity}</span>
              </SummaryRow>
              <SummaryRow>
                <span>Стоимость за день:</span>
                <span>{product.price_per_day} ₽</span>
              </SummaryRow>
              <SummaryRow>
                <span>Итого:</span>
                <span>{calculateTotalPrice()} ₽</span>
              </SummaryRow>
            </BookingSummary>

            <ButtonGroup>
              <ModalButton 
                className="secondary"
                onClick={() => setShowBookingModal(false)}
                disabled={bookingLoading}
              >
                Отмена
              </ModalButton>
              <ModalButton 
                className="primary"
                onClick={handleCreateBooking}
                disabled={bookingLoading}
              >
                {bookingLoading ? 'Создание...' : 'Создать бронирование'}
              </ModalButton>
            </ButtonGroup>
          </ModalContent>
        </BookingModal>
      )}

      {/* Отзывы о товаре */}
      <ProductReviews productId={id} productTitle={product.title} />
    </ProductContainer>
  );
}

export default ProductPage; 