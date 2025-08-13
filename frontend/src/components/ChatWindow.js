import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { messagesAPI, sellersAPI } from '../utils/api';
import { apiUtils } from '../utils/api';
import { useAuth } from '../utils/authContext';
import { useNavigate } from 'react-router-dom';
import { FaStar, FaMapMarkerAlt, FaPhone, FaEnvelope, FaTimes, FaStore, FaPaperclip, FaPaperPlane, FaEllipsisV, FaPhoneAlt, FaVideo } from 'react-icons/fa';

const ChatWindowContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #1C1E21;
  border-radius: 0;
  box-shadow: none;
  overflow: hidden;
  min-height: 0;
  font-family: 'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
  margin: 0;
  padding: 0;
`;

const ChatHeader = styled.div`
  padding: 15px 20px;
  border-bottom: 1px solid #2A2C31;
  background: #1C1E21;
  color: white;
  display: flex;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const Avatar = styled.div`
  width: 45px;
  height: 45px;
  border-radius: 50%;
  background: ${props => props.avatarUrl ? `url(${props.avatarUrl}) center/cover` : 'linear-gradient(135deg, #0088CC, #00A2FF)'};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 1.1rem;
  flex-shrink: 0;
  border: 2px solid #2A2C31;
  cursor: pointer;
  transition: transform 0.2s ease;
  
  &:hover {
    transform: scale(1.05);
  }
`;

const UserInfo = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const UserName = styled.div`
  color: #FFFFFF;
  font-weight: 600;
  font-size: 1rem;
`;

const UserStatus = styled.div`
  color: #B0B6BB;
  font-size: 0.9rem;
  font-weight: 500;
`;

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
`;

const ActionButton = styled.button`
  background: none;
  border: none;
  color: #B0B6BB;
  font-size: 1.1rem;
  cursor: pointer;
  padding: 6px;
  border-radius: 50%;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;

  &:hover {
    background: #2A2C31;
    color: #FFFFFF;
  }

  &:active {
    transform: scale(0.95);
  }
`;

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 15px 20px;
  background: #1C1E21;
  display: flex;
  flex-direction: column;
  gap: 16px;
  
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

const MessageWrapper = styled.div`
  display: flex;
  justify-content: ${props => props.isOwn ? 'flex-end' : 'flex-start'};
  margin-bottom: 6px;
`;

const MessageBubble = styled.div`
  max-width: 70%;
  padding: 10px 14px;
  border-radius: 18px;
  background: ${props => props.isOwn ? '#0088CC' : '#2A2C31'};
  color: #FFFFFF;
  font-size: 14px;
  line-height: 1.4;
  word-wrap: break-word;
  position: relative;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  
  /* Стили для "хвостика" сообщения */
  &::before {
    content: '';
    position: absolute;
    bottom: 0;
    ${props => props.isOwn ? 'right: -8px' : 'left: -8px'};
    width: 0;
    height: 0;
    border: 8px solid transparent;
    border-top-color: ${props => props.isOwn ? '#0088CC' : '#2A2C31'};
    border-bottom: 0;
    ${props => props.isOwn ? 'border-right: 0' : 'border-left: 0'};
  }
`;

const MessageTime = styled.div`
  font-size: 11px;
  color: ${props => props.isOwn ? 'rgba(255, 255, 255, 0.7)' : '#B0B6BB'};
  margin-top: 3px;
  text-align: ${props => props.isOwn ? 'right' : 'left'};
  font-weight: 500;
`;

const InputContainer = styled.div`
  padding: 15px 20px;
  border-top: 1px solid #2A2C31;
  background: #1C1E21;
  flex-shrink: 0;
`;

const InputWrapper = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 12px;
  background: #2A2C31;
  border: 1px solid #2A2C31;
  border-radius: 24px;
  padding: 6px 14px;
  transition: all 0.2s ease;

  &:focus-within {
    border-color: #0088CC;
    background: #2A2C31;
  }
`;

const AttachmentButton = styled.button`
  background: none;
  border: none;
  color: #B0B6BB;
  font-size: 1.1rem;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;

  &:hover {
    background: #3A3C41;
    color: #FFFFFF;
  }
`;

const MessageInput = styled.textarea`
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #FFFFFF;
  font-size: 14px;
  font-family: inherit;
  resize: none;
  min-height: 24px;
  max-height: 120px;
  line-height: 1.4;
  padding: 8px 0;

  &::placeholder {
    color: #B0B6BB;
  }
`;

const SendButton = styled.button`
  background: #0088CC;
  border: none;
  color: white;
  font-size: 1rem;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;

  &:hover {
    background: #0077B3;
    transform: translateY(-1px);
  }

  &:active {
    transform: translateY(0);
  }

  &:disabled {
    background: #2A2C31;
    color: #B0B6BB;
    cursor: not-allowed;
    transform: none;
  }
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #B0B6BB;
  text-align: center;
  padding: 40px;
`;

const EmptyIcon = styled.div`
  font-size: 64px;
  margin-bottom: 24px;
  opacity: 0.5;
`;

const EmptyText = styled.div`
  font-size: 16px;
  line-height: 1.5;
  margin-bottom: 8px;
`;

const EmptySubtext = styled.div`
  font-size: 14px;
  opacity: 0.7;
`;

const ScrollToBottomButton = styled.button`
  position: absolute;
  bottom: 100px;
  right: 20px;
  background: #0088CC;
  border: none;
  color: white;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  z-index: 10;
  
  &:hover {
    background: #0077B3;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  }
  
  &:active {
    transform: translateY(0);
  }
`;

const EmojiButton = styled.button`
  background: none;
  border: none;
  color: #B0B6BB;
  font-size: 1.1rem;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;

  &:hover {
    background: #3A3C41;
    color: #FFFFFF;
  }
`;

const EmojiPicker = styled.div`
  position: absolute;
  bottom: 100%;
  right: 0;
  background: #2A2C31;
  border: 1px solid #3A3C41;
  border-radius: 12px;
  padding: 12px;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 8px;
  z-index: 1000;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  margin-bottom: 8px;
`;

const EmojiItem = styled.button`
  background: none;
  border: none;
  color: #FFFFFF;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;

  &:hover {
    background: #3A3C41;
    transform: scale(1.1);
  }
`;

const LoadingState = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #B0B6BB;
  font-size: 16px;
`;

const LoadingSpinner = styled.div`
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 2px solid #2A2C31;
  border-radius: 50%;
  border-top-color: #0088CC;
  animation: spin 1s ease-in-out infinite;
  margin-right: 12px;

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

const ErrorState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #FF6B6B;
  text-align: center;
  padding: 40px;
  gap: 16px;
`;

const TypingIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: #B0B6BB;
  font-size: 14px;
  font-style: italic;
  padding: 8px 16px;
  background: #2A2C31;
  border-radius: 18px;
  align-self: flex-start;
  margin-top: 8px;
`;

const MessageProductInfo = styled.div`
  background: rgba(0, 136, 204, 0.1);
  border: 1px solid rgba(0, 136, 204, 0.2);
  border-radius: 8px;
  padding: 8px 12px;
  margin-bottom: 8px;
  font-size: 12px;
  color: #B0B6BB;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const formatMessageTime = (dateString) => {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  return date.toLocaleTimeString('ru-RU', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
};

const getInitials = (firstName, lastName) => {
  return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
};

// Простые эмодзи для быстрого доступа
const commonEmojis = ['😊', '👍', '❤️', '😂', '😍', '🎉', '🔥', '💯', '👏', '🙏', '😎', '🤔', '😢', '��', '🤗', '😴'];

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
  gap: 8px;
  color: #B0B6BB;
  font-size: 0.9rem;
  margin-bottom: 16px;

  .icon {
    color: #0088CC;
  }
`;

const SellerRating = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 16px;
  color: #B0B6BB;
  font-size: 0.9rem;

  .stars {
    color: #FFD700;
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
  padding: 16px;
  background: #3A3C41;
  border-radius: 8px;

  .number {
    font-size: 1.5rem;
    font-weight: 700;
    color: #0088CC;
    margin-bottom: 4px;
  }

  .label {
    color: #B0B6BB;
    font-size: 0.8rem;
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
  color: #B0B6BB;
  font-size: 0.9rem;

  .icon {
    color: #0088CC;
    width: 16px;
  }
`;

const ViewStoreButton = styled.button`
  width: 100%;
  background: #0088CC;
  color: white;
  border: none;
  padding: 12px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  &:hover {
    background: #0077B3;
    transform: translateY(-1px);
  }

  &:active {
    transform: translateY(0);
  }
`;

const ChatWindow = ({ selectedChat }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [hasNewMessages, setHasNewMessages] = useState(false);
  const [showSellerModal, setShowSellerModal] = useState(false);
  const [sellerData, setSellerData] = useState(null);
  const [sellerLoading, setSellerLoading] = useState(false);
  const [sellerError, setSellerError] = useState(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const messagesContainerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (selectedChat) {
      setIsInitialLoad(true);
      setHasNewMessages(false);
      // Сбрасываем скролл при смене чата
      if (messagesContainerRef.current) {
        messagesContainerRef.current.scrollTop = 0;
      }
      loadMessages();
    }
  }, [selectedChat]);

  // Убираем автоматический скролл при загрузке сообщений
  // useEffect(() => {
  //   if (messagesEndRef.current) {
  //     messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
  //   }
  // }, [messages]);

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  };

  const checkIfScrolledToBottom = () => {
    if (messagesContainerRef.current && !isInitialLoad) {
      const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
      const isAtBottom = scrollTop + clientHeight >= scrollHeight - 10;
      setHasNewMessages(!isAtBottom);
    }
  };

  const loadMessages = async () => {
    if (!selectedChat) return;

    try {
      setLoading(true);
      setError(null);
      console.log('🔄 Загрузка сообщений для чата:', selectedChat.chat_id);
      
      const response = await messagesAPI.getMessages(selectedChat.chat_id);
      console.log('📋 Ответ API сообщений:', response.data);
      
      if (response.data.success) {
        setMessages(response.data.messages);
        console.log('✅ Сообщения загружены:', response.data.messages);
        // Сбрасываем флаг initial load после загрузки сообщений
        setIsInitialLoad(false);
        // Не скроллим автоматически при загрузке сообщений
      } else {
        setError(response.data.message || 'Ошибка загрузки сообщений');
        console.log('❌ Ошибка в ответе API:', response.data);
      }
    } catch (error) {
      console.error('❌ Ошибка загрузки сообщений:', error);
      setError('Ошибка загрузки сообщений');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim() || sending || !selectedChat) return;

    try {
      setSending(true);
      console.log('📤 Отправка сообщения:', newMessage);
      
      const response = await messagesAPI.sendMessage(selectedChat.chat_id, newMessage);
      console.log('📋 Ответ API отправки:', response.data);
      
      if (response.data.success) {
        const newMsg = response.data.message;
        setMessages(prev => [...prev, newMsg]);
        setNewMessage('');
        console.log('✅ Сообщение отправлено:', newMsg);
        
        // Прокручиваем к новому сообщению только если пользователь был внизу или это первая загрузка
        if (messagesContainerRef.current) {
          const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
          const isAtBottom = scrollTop + clientHeight >= scrollHeight - 10;
          if (isAtBottom || isInitialLoad) {
            setTimeout(scrollToBottom, 100);
          }
        }
      } else {
        console.log('❌ Ошибка в ответе API отправки:', response.data);
      }
    } catch (error) {
      console.error('❌ Ошибка отправки сообщения:', error);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const handleEmojiClick = (emoji) => {
    setNewMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
    inputRef.current?.focus();
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    
    // Автоматическое изменение высоты поля ввода
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
  };

  const handleAvatarClick = async () => {
    if (!selectedChat || user.role !== 'client') return;

    try {
      setSellerLoading(true);
      setSellerError(null);
      console.log('🔄 Загрузка профиля продавца:', selectedChat.seller_id);
      
      const response = await sellersAPI.getSellerProfile(selectedChat.seller_id);
      console.log('📋 Ответ API профиля продавца:', response.data);
      
      if (response.data.success) {
        setSellerData(response.data.seller);
        setShowSellerModal(true);
        console.log('✅ Профиль продавца загружен:', response.data.seller);
      } else {
        setSellerError(response.data.message || 'Ошибка загрузки профиля');
        console.log('❌ Ошибка в ответе API профиля:', response.data);
      }
    } catch (error) {
      console.error('❌ Ошибка загрузки профиля продавца:', error);
      setSellerError('Ошибка загрузки профиля продавца');
    } finally {
      setSellerLoading(false);
    }
  };

  const closeSellerModal = () => {
    setShowSellerModal(false);
    setSellerData(null);
    setSellerError(null);
  };

  const handleViewStore = () => {
    if (sellerData) {
      navigate(`/seller/${sellerData.id}`);
      closeSellerModal();
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<FaStar key={i} className="star" />);
    }
    
    if (hasHalfStar) {
      stars.push(<FaStar key="half" className="star" style={{ opacity: 0.5 }} />);
    }
    
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<FaStar key={`empty-${i}`} className="star" style={{ opacity: 0.3 }} />);
    }
    
    return stars;
  };

  if (!selectedChat) {
    return (
      <ChatWindowContainer>
        <EmptyState>
          <EmptyIcon>💬</EmptyIcon>
          <EmptyText>Выберите чат</EmptyText>
          <EmptySubtext>Выберите чат из списка слева, чтобы начать общение</EmptySubtext>
        </EmptyState>
      </ChatWindowContainer>
    );
  }

  return (
    <ChatWindowContainer>
      <ChatHeader>
        <Avatar 
          avatarUrl={selectedChat.avatar_url}
          onClick={handleAvatarClick}
          title={user.role === 'client' ? 'Нажмите для просмотра профиля продавца' : ''}
        >
          {getInitials(selectedChat.first_name, selectedChat.last_name)}
        </Avatar>
        <UserInfo>
          <UserName>
            {selectedChat.first_name} {selectedChat.last_name}
          </UserName>
          <UserStatus>
            📦 {selectedChat.product_title}
          </UserStatus>
        </UserInfo>
        <HeaderActions>
          <ActionButton title="Звонок">
            <FaPhoneAlt />
          </ActionButton>
          <ActionButton title="Видеозвонок">
            <FaVideo />
          </ActionButton>
          <ActionButton title="Меню">
            <FaEllipsisV />
          </ActionButton>
        </HeaderActions>
        {hasNewMessages && (
          <ScrollToBottomButton onClick={scrollToBottom} title="Прокрутить к новым сообщениям">
            ⬇️
          </ScrollToBottomButton>
        )}
      </ChatHeader>

      <MessagesContainer 
        ref={messagesContainerRef}
        onScroll={checkIfScrolledToBottom}
      >
        {loading ? (
          <LoadingState>
            <LoadingSpinner />
            Загрузка сообщений...
          </LoadingState>
        ) : error ? (
          <ErrorState>
            ❌ Ошибка: {error}
            <button onClick={loadMessages} style={{ marginLeft: 10, padding: '8px 16px', background: '#0088CC', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
              Повторить
            </button>
          </ErrorState>
        ) : messages.length === 0 ? (
          <EmptyState>
            <EmptyIcon>💬</EmptyIcon>
            <EmptyText>Начните общение</EmptyText>
            <EmptySubtext>
              Отправьте первое сообщение
            </EmptySubtext>
          </EmptyState>
        ) : (
          <>
            {messages.map((message) => (
              <div key={message.id}>
                {message.product_title && (
                  <MessageProductInfo>
                    📦 {message.product_title}
                  </MessageProductInfo>
                )}
                <MessageWrapper isOwn={message.sender_id === user.id}>
                  <MessageBubble
                    isOwn={message.sender_id === user.id}
                  >
                    {message.message_text}
                    <MessageTime isOwn={message.sender_id === user.id}>
                      {formatMessageTime(message.created_at)}
                    </MessageTime>
                  </MessageBubble>
                </MessageWrapper>
              </div>
            ))}
            {isTyping && (
              <TypingIndicator>
                <div>⏳</div>
                Печатает...
              </TypingIndicator>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </MessagesContainer>

      <InputContainer>
        <form onSubmit={handleSendMessage}>
          <InputWrapper>
            <AttachmentButton type="button">
              <FaPaperclip />
            </AttachmentButton>
            <MessageInput
              ref={inputRef}
              value={newMessage}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder="Введите сообщение..."
              disabled={sending}
              rows={1}
            />
            <EmojiButton
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            >
              😊
            </EmojiButton>
            {showEmojiPicker && (
              <EmojiPicker>
                {commonEmojis.map((emoji, index) => (
                  <EmojiItem
                    key={index}
                    onClick={() => handleEmojiClick(emoji)}
                  >
                    {emoji}
                  </EmojiItem>
                ))}
              </EmojiPicker>
            )}
            <SendButton type="submit" disabled={!newMessage.trim() || sending}>
              <FaPaperPlane />
            </SendButton>
          </InputWrapper>
        </form>
      </InputContainer>

      {/* Seller Profile Modal */}
      {showSellerModal && (
        <ModalOverlay onClick={closeSellerModal}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>Профиль продавца</ModalTitle>
              <CloseButton onClick={closeSellerModal}>&times;</CloseButton>
            </ModalHeader>
            {sellerLoading ? (
              <LoadingState>
                <LoadingSpinner />
                Загрузка профиля продавца...
              </LoadingState>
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
    </ChatWindowContainer>
  );
};

export default ChatWindow; 