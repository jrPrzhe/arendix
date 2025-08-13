import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { messagesAPI, sellersAPI } from '../utils/api';
import { apiUtils } from '../utils/api';
import { useAuth } from '../utils/authContext';
import { useNavigate } from 'react-router-dom';
import { FaStar, FaMapMarkerAlt, FaPhone, FaEnvelope, FaTimes, FaStore, FaSearch, FaCircle } from 'react-icons/fa';

const ChatListContainer = styled.div`
  background: #1C1E21;
  border-radius: 0;
  box-shadow: none;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;
  font-family: 'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
  margin: 0;
  padding: 0;
`;

const ChatListHeader = styled.div`
  padding: 15px 20px;
  border-bottom: 1px solid #2A2C31;
  background: #1C1E21;
  flex-shrink: 0;
`;

const HeaderTitle = styled.h2`
  margin: 0 0 12px 0;
  color: #FFFFFF;
  font-size: 1.25rem;
  font-weight: 700;
`;

const SearchContainer = styled.div`
  position: relative;
  margin-bottom: 0;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 10px 14px 10px 36px;
  border: 1px solid #2A2C31;
  border-radius: 8px;
  font-size: 14px;
  background: #2A2C31;
  color: #FFFFFF;
  font-family: inherit;
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: #0088CC;
    background: #2A2C31;
  }

  &::placeholder {
    color: #B0B6BB;
  }
`;

const SearchIcon = styled.div`
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: #B0B6BB;
  font-size: 14px;
`;

const ChatListContent = styled.div`
  flex: 1;
  overflow-y: auto;
  max-height: calc(100% - 120px);
  margin: 0;
  padding: 0;
  
  /* Стили для скроллбара */
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: #1C1E21;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #2A2C31;
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: #3A3C41;
  }
`;

const ChatItem = styled.div`
  padding: 12px 20px;
  border-bottom: 1px solid #2A2C31;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 12px;
  position: relative;
  background: ${props => props.isActive ? '#2A2C31' : 'transparent'};
  border-left: ${props => props.isActive ? '3px solid #0088CC' : '3px solid transparent'};

  &:hover {
    background: #2A2C31;
  }

  &:active {
    background: #3A3C41;
  }
`;

const AvatarContainer = styled.div`
  position: relative;
  flex-shrink: 0;
`;

const Avatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: ${props => props.avatarUrl ? `url(${props.avatarUrl}) center/cover` : 'linear-gradient(135deg, #0088CC, #00A2FF)'};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 14px;
  border: 2px solid #2A2C31;
  transition: all 0.2s ease;
  
  &:hover {
    transform: scale(1.05);
  }
`;

const OnlineIndicator = styled.div`
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 12px;
  height: 12px;
  background: #00D4AA;
  border: 2px solid #1C1E21;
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
  color: #FFFFFF;
  font-weight: 600;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const LastMessage = styled.div`
  color: #B0B6BB;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 200px;
`;

const ChatMeta = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  flex-shrink: 0;
`;

const MessageTime = styled.div`
  color: #B0B6BB;
  font-size: 12px;
  font-weight: 500;
`;

const UnreadBadge = styled.div`
  background: #0088CC;
  color: white;
  border-radius: 50%;
  min-width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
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
      // Try to get seller ID from the chat data
      const sellerId = chat.seller_id || chat.seller_email;
      
      if (sellerId && sellerId !== 'mock-seller-id') {
        const response = await sellersAPI.getSeller(sellerId);
        if (response.data.success) {
          setSellerData(response.data.seller);
        } else {
          throw new Error('Не удалось загрузить данные продавца');
        }
      } else {
               // Fallback to mock data if seller ID is not available
       setSellerData({
         id: chat.seller_email || 'mock-seller-id', // Use email as ID for navigation
         name: chat.first_name + ' ' + chat.last_name,
         email: chat.seller_email || 'seller@example.com',
         phone: '+7 (999) 123-45-67',
         location: 'Москва, Россия',
         rating: 4.8,
         totalReviews: 127,
         totalProducts: 45,
         totalOrders: 892,
         description: 'Профессиональный продавец декоративных элементов.',
         avatar: chat.first_name ? chat.first_name.charAt(0) : 'П'
       });
      }
    } catch (error) {
      console.error('Ошибка загрузки данных продавца:', error);
      setSellerError('Ошибка загрузки данных продавца');
      
             // Fallback to mock data
       setSellerData({
         id: chat.seller_email || 'mock-seller-id', // Use email as ID for navigation
         name: chat.first_name + ' ' + chat.last_name,
         email: chat.seller_email || 'seller@example.com',
         phone: '+7 (999) 123-45-67',
         location: 'Москва, Россия',
         rating: 4.8,
         totalReviews: 127,
         totalProducts: 45,
         totalOrders: 892,
         description: 'Профессиональный продавец декоративных элементов.',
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
                {chat.first_name} {chat.last_name}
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
                    <div className="number">{sellerData.totalProducts}</div>
                    <div className="label">Продуктов</div>
                  </StatItem>
                  <StatItem>
                    <div className="number">{sellerData.totalOrders}</div>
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