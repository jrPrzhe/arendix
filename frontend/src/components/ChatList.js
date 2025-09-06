import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { messagesAPI, sellersAPI } from '../utils/api';
import { apiUtils } from '../utils/api';
import { useAuth } from '../utils/authContext';
import { useNavigate } from 'react-router-dom';
import { FaStar, FaMapMarkerAlt, FaPhone, FaEnvelope, FaTimes, FaStore, FaSearch, FaCircle } from 'react-icons/fa';

const ChatListContainer = styled.div`
  background: var(--bg-card);
  border-radius: 0;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;
  font-family: 'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
  margin: 0;
  padding: 0;
`;

const ChatListHeader = styled.div`
  padding: 1.5rem 2rem;
  border-bottom: 1px solid var(--border-primary);
  background: var(--bg-card);
  flex-shrink: 0;
`;

const HeaderTitle = styled.h2`
  margin: 0 0 1rem 0;
  color: var(--text-primary);
  font-size: 1.5rem;
  font-weight: 700;
`;

const SearchContainer = styled.div`
  position: relative;
  margin-bottom: 0;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 1rem 1rem 1rem 3rem;
  border: 1px solid var(--border-primary);
  border-radius: 8px;
  font-size: 1rem;
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-family: inherit;
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: var(--accent-warning);
    background: var(--bg-secondary);
  }

  &::placeholder {
    color: var(--text-muted);
    font-weight: 500;
  }

  &:hover {
    border-color: var(--accent-warning);
  }
`;

const SearchIcon = styled.div`
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  font-size: 1.1rem;
`;

const ChatListContent = styled.div`
  flex: 1;
  overflow-y: auto;
  max-height: calc(100% - 140px);
  margin: 0;
  padding: 0;
  
  /* Стили для скроллбара */
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: var(--bg-secondary);
  }
  
  &::-webkit-scrollbar-thumb {
    background: var(--border-primary);
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: var(--accent-warning);
  }
`;

const ChatItem = styled.div`
  padding: 1rem 1.5rem;
  border-bottom: 1px solid var(--border-primary);
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 1rem;
  position: relative;
  background: ${props => props.isActive ? 'var(--bg-secondary)' : 'transparent'};
  border-left: ${props => props.isActive ? '3px solid var(--accent-warning)' : '3px solid transparent'};

  &:hover {
    background: var(--bg-secondary);
  }

  &:active {
    background: var(--bg-tertiary);
  }
`;

const AvatarContainer = styled.div`
  position: relative;
  flex-shrink: 0;
`;

const Avatar = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: ${props => props.avatarUrl ? `url(${props.avatarUrl}) center/cover` : 'var(--accent-warning)'};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 1.1rem;
  border: 2px solid var(--border-primary);
  transition: all 0.2s ease;
  
  &:hover {
    transform: scale(1.05);
  }
`;

const OnlineIndicator = styled.div`
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 14px;
  height: 14px;
  background: #00D4AA;
  border: 2px solid var(--bg-card);
  border-radius: 50%;
  display: ${props => props.isOnline ? 'block' : 'none'};
`;

const ChatInfo = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const ChatName = styled.div`
  color: var(--text-primary);
  font-weight: 700;
  font-size: 1rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const LastMessage = styled.div`
  color: var(--text-secondary);
  font-size: 0.9rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 220px;
  font-weight: 500;
`;

const ChatMeta = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  flex-shrink: 0;
`;

const MessageTime = styled.div`
  color: var(--text-muted);
  font-size: 0.8rem;
  font-weight: 600;
`;

const UnreadBadge = styled.div`
  background: var(--accent-warning);
  color: white;
  border-radius: 50%;
  min-width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0 6px;
`;

// Modal styled components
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
  padding: 20px;
`;

const ModalContent = styled.div`
  background: #2A2C31;
  border-radius: 12px;
  padding: 24px;
  max-width: 400px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  position: relative;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
  color: #FFFFFF;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #3A3C41;
`;

const ModalTitle = styled.h3`
  margin: 0;
  color: #FFFFFF;
  font-size: 1.25rem;
  font-weight: 600;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #B0B6BB;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.2s;

  &:hover {
    background: #3A3C41;
    color: #FFFFFF;
  }
`;

const LoadingSpinner = styled.div`
  text-align: center;
  color: #B0B6BB;
  padding: 2rem;
  font-size: 0.9rem;
`;

const SellerAvatar = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #0088CC;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 1.5rem;
  margin: 0 auto 16px;
`;

const SellerName = styled.h4`
  margin: 0 0 8px 0;
  color: #FFFFFF;
  font-size: 1.25rem;
  font-weight: 600;
  text-align: center;
`;

const SellerLocation = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #B0B6BB;
  font-size: 0.9rem;
  margin-bottom: 12px;

  .icon {
    color: #B0B6BB;
  }
`;

const SellerRating = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 16px;

  .stars {
    display: flex;
    gap: 2px;
  }

  span {
    color: #B0B6BB;
    font-size: 0.9rem;
  }
`;

const SellerStats = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 20px;
`;

const StatItem = styled.div`
  text-align: center;
  padding: 12px;
  background: #1C1E21;
  border-radius: 8px;

  .number {
    font-size: 1.25rem;
    font-weight: 600;
    color: #0088CC;
    margin-bottom: 4px;
  }

  .label {
    font-size: 0.8rem;
    color: #B0B6BB;
  }
`;

const ContactInfo = styled.div`
  margin-bottom: 20px;
`;

const ContactItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  color: #FFFFFF;
  font-size: 0.9rem;

  .icon {
    color: #B0B6BB;
    width: 14px;
  }
`;

const ViewStoreButton = styled.button`
  width: 100%;
  padding: 12px;
  background: #0088CC;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background-color 0.2s;

  &:hover {
    background: #0077B3;
  }
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #B0B6BB;
  text-align: center;
  padding: 20px;
`;

const EmptyIcon = styled.div`
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
`;

const EmptyText = styled.div`
  font-size: 14px;
  line-height: 1.5;
`;

const LoadingState = styled.div`
  padding: 40px 20px;
  text-align: center;
  color: #B0B6BB;
`;

const ErrorState = styled.div`
  padding: 20px;
  background: rgba(255, 107, 107, 0.1);
  color: #FF6B6B;
  border-radius: 8px;
  margin: 20px;
  border: 1px solid rgba(255, 107, 107, 0.3);
`;

const formatTime = (dateString) => {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  const now = new Date();
  const diffInHours = (now - date) / (1000 * 60 * 60);
  
  if (diffInHours < 24) {
    return date.toLocaleTimeString('ru-RU', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  } else if (diffInHours < 48) {
    return 'Вчера';
  } else {
    return date.toLocaleDateString('ru-RU', { 
      day: '2-digit', 
      month: '2-digit' 
    });
  }
};

const getInitials = (firstName, lastName) => {
  return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
};

const ChatList = ({ chats = [], onChatSelect, selectedChatId, onRefresh }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Seller profile modal state
  const [showSellerModal, setShowSellerModal] = useState(false);
  const [sellerData, setSellerData] = useState(null);
  const [sellerLoading, setSellerLoading] = useState(false);
  const [sellerError, setSellerError] = useState(null);
  const [selectedChatForModal, setSelectedChatForModal] = useState(null);

  console.log('📋 ChatList: Получены чаты:', chats);
  console.log('📋 ChatList: selectedChatId:', selectedChatId);

  const loadChats = async () => {
    if (onRefresh) {
      onRefresh();
    }
  };

  const handleChatClick = (chat) => {
    onChatSelect(chat);
  };

  const handleAvatarClick = async (e, chat) => {
    e.stopPropagation(); // Prevent chat selection
    
    if (!chat || user.role !== 'client') return;
    
    setSelectedChatForModal(chat);
    setShowSellerModal(true);
    setSellerLoading(true);
    setSellerError(null);
    
    try {
      // Get the seller ID from chat data - this should be the other_user_id for clients
      const sellerId = chat.other_user_id;
      
      console.log('🔍 Загрузка данных продавца с ID:', sellerId);
      console.log('📋 Данные чата:', chat);
      
      if (sellerId) {
        const response = await sellersAPI.getSeller(sellerId);
        console.log('📋 Ответ API продавца:', response.data);
        
        if (response.data.success) {
          const seller = response.data.seller;
          // Маппинг полей API к полям UI
          const mappedSellerData = {
            id: seller.id,
            name: seller.name,
            store_name: seller.store_name,
            first_name: seller.first_name,
            last_name: seller.last_name,
            email: seller.email || 'Не указан',
            phone: seller.phone || 'Не указан',
            location: seller.address || seller.city || 'Не указано',
            rating: seller.rating || seller.avg_rating || 0,
            totalReviews: seller.reviews_count || 0,
            totalProducts: seller.products_count || 0,
            totalOrders: seller.completed_orders || 0,
            description: seller.description || 'Описание не указано',
            avatar: seller.first_name ? seller.first_name.charAt(0) : 'П',
            verified: seller.verified || false,
            store_verified: seller.store_verified || false
          };
          
          console.log('🔍 Исходные данные от API:', seller);
          console.log('📋 Маппинг данных продавца:', mappedSellerData);
          console.log('📊 Статистика: Products:', mappedSellerData.totalProducts, 'Orders:', mappedSellerData.totalOrders, 'Reviews:', mappedSellerData.totalReviews);
          setSellerData(mappedSellerData);
        } else {
          throw new Error('Не удалось загрузить данные продавца');
        }
      } else {
        throw new Error('ID продавца не найден');
      }
    } catch (error) {
      console.error('Ошибка загрузки данных продавца:', error);
      setSellerError('Ошибка загрузки данных продавца');
      
      // Fallback to basic data from chat
      setSellerData({
        id: chat.other_user_id || 'unknown',
        name: chat.store_name || `${chat.first_name} ${chat.last_name}`,
        store_name: chat.store_name,
        first_name: chat.first_name,
        last_name: chat.last_name,
        email: 'Не указан',
        phone: 'Не указан',
        location: 'Не указано',
        rating: 0,
        totalReviews: 0,
        totalProducts: 0,
        totalOrders: 0,
        description: 'Информация о продавце временно недоступна.',
        avatar: chat.first_name ? chat.first_name.charAt(0) : 'П'
      });
    } finally {
      setSellerLoading(false);
    }
  };

  const closeSellerModal = () => {
    setShowSellerModal(false);
    setSellerData(null);
    setSellerError(null);
    setSelectedChatForModal(null);
  };

  const handleViewStore = () => {
    if (sellerData && sellerData.id) {
      closeSellerModal();
      // Encode the seller ID to handle special characters in email
      const encodedId = encodeURIComponent(sellerData.id);
      console.log('Переходим в магазин продавца:', encodedId);
      navigate(`/seller/${encodedId}`);
    } else {
      alert('Магазин временно недоступен');
    }
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <FaStar key={i} className={`star ${i < rating ? 'filled' : ''}`} />
    ));
  };

  // Filter chats based on search term
  const filteredChats = chats.filter(chat => {
    if (!searchTerm.trim()) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      chat.first_name?.toLowerCase().includes(searchLower) ||
      chat.last_name?.toLowerCase().includes(searchLower) ||
      chat.store_name?.toLowerCase().includes(searchLower) ||
      chat.last_message?.toLowerCase().includes(searchLower)
    );
  });

  if (loading) {
    return (
      <ChatListContainer>
        <LoadingState>Загрузка чатов...</LoadingState>
      </ChatListContainer>
    );
  }

  if (error) {
    return (
      <ChatListContainer>
        <ErrorState>
          Ошибка: {error}
          <button onClick={loadChats} style={{ marginLeft: 10, padding: '5px 10px', background: '#0088CC', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            Повторить
          </button>
        </ErrorState>
      </ChatListContainer>
    );
  }

  if (chats.length === 0) {
    console.log('📋 ChatList: Нет чатов для отображения');
    return (
      <ChatListContainer>
        <ChatListHeader>
          <HeaderTitle>Чаты</HeaderTitle>
          <SearchContainer>
            <SearchIcon>
              <FaSearch />
            </SearchIcon>
            <SearchInput
              type="text"
              placeholder="Поиск чатов..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchContainer>
        </ChatListHeader>
        <EmptyState>
          <EmptyIcon>💬</EmptyIcon>
          <EmptyText>У вас пока нет активных чатов</EmptyText>
          <EmptyText style={{ fontSize: '0.9rem', marginTop: 10 }}>
            Чаты появятся после создания бронирования
          </EmptyText>
        </EmptyState>
      </ChatListContainer>
    );
  }

  console.log('📋 ChatList: Рендерим чаты, количество:', chats.length);
  return (
    <ChatListContainer>
      <ChatListHeader>
        <HeaderTitle>Чаты</HeaderTitle>
        <SearchContainer>
          <SearchIcon>
            <FaSearch />
          </SearchIcon>
          <SearchInput
            type="text"
            placeholder="Поиск чатов..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </SearchContainer>
      </ChatListHeader>
      <ChatListContent>
        {filteredChats.map((chat) => (
          <ChatItem
            key={chat.chat_id}
            className={selectedChatId === chat.chat_id ? 'active' : ''}
            onClick={() => handleChatClick(chat)}
            isActive={selectedChatId === chat.chat_id}
          >
            <AvatarContainer>
              <Avatar 
                avatarUrl={chat.avatar_url}
                onClick={(e) => handleAvatarClick(e, chat)}
                title={user.role === 'client' ? 'Нажмите для просмотра профиля продавца' : ''}
              >
                {getInitials(chat.first_name, chat.last_name)}
                {/* Mock online indicator - you can replace this with real data */}
                <OnlineIndicator isOnline={true} />
              </Avatar>
            </AvatarContainer>
            
            <ChatInfo>
              <ChatName>
                {user?.role === 'client' 
                  ? (chat.store_name || `${chat.first_name} ${chat.last_name}`)
                  : (chat.role === 'client' 
                      ? `${chat.first_name} ${chat.last_name?.charAt(0)}***`
                      : (chat.store_name || `${chat.first_name} ${chat.last_name}`)
                    )
                }
              </ChatName>
              
              <LastMessage>
                {chat.last_message || 'Нет сообщений'}
              </LastMessage>
            </ChatInfo>
            
            {chat.unread_count > 0 && (
              <UnreadBadge>
                {chat.unread_count > 99 ? '99+' : chat.unread_count}
              </UnreadBadge>
            )}
          </ChatItem>
        ))}
      </ChatListContent>
      
      {/* Seller Profile Modal */}
      {showSellerModal && (
        <ModalOverlay onClick={closeSellerModal}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>Профиль продавца</ModalTitle>
              <CloseButton onClick={closeSellerModal}>&times;</CloseButton>
            </ModalHeader>
            {sellerLoading ? (
              <LoadingSpinner>Загрузка профиля продавца...</LoadingSpinner>
            ) : sellerError ? (
              <div style={{ textAlign: 'center', color: '#FF6B6B', padding: '1rem' }}>
                {sellerError}
              </div>
            ) : sellerData ? (
              <>
                <SellerAvatar>{sellerData.avatar}</SellerAvatar>
                <SellerName>{sellerData.name}</SellerName>
                <SellerLocation>
                  <FaMapMarkerAlt className="icon" />
                  {sellerData.location}
                </SellerLocation>
                <SellerRating>
                  <div className="stars">{renderStars(sellerData.rating)}</div>
                  <span>({sellerData.totalReviews})</span>
                </SellerRating>
                <SellerStats>
                  <StatItem>
                    <div className="number">{Number(sellerData.totalProducts || 0)}</div>
                    <div className="label">Продуктов</div>
                  </StatItem>
                  <StatItem>
                    <div className="number">{Number(sellerData.totalOrders || 0)}</div>
                    <div className="label">Заказов</div>
                  </StatItem>
                </SellerStats>
                <ContactInfo>
                  <ContactItem>
                    <FaPhone className="icon" />
                    {sellerData.phone}
                  </ContactItem>
                  <ContactItem>
                    <FaEnvelope className="icon" />
                    {sellerData.email}
                  </ContactItem>
                </ContactInfo>
                <ViewStoreButton onClick={handleViewStore}>
                  <FaStore />
                  Перейти в магазин
                </ViewStoreButton>
              </>
            ) : (
              <div style={{ textAlign: 'center', color: '#B0B6BB', padding: '1rem' }}>
                Данные продавца недоступны
              </div>
            )}
          </ModalContent>
        </ModalOverlay>
      )}
    </ChatListContainer>
  );
};

export default ChatList; 