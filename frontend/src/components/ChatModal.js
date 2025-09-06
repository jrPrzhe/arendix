import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { FaTimes, FaComments, FaMapMarkerAlt, FaStar, FaPhone, FaEnvelope, FaArrowLeft } from 'react-icons/fa';
import { messagesAPI, sellersAPI } from '../utils/api';
import { useAuth } from '../utils/authContext';
import { useNavigate } from 'react-router-dom';
import SellerProfileModal from './SellerProfileModal';

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: transparent; /* Убираем затемнение для атомарности */
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  z-index: 10000;
  pointer-events: none; /* Позволяет кликать через overlay */
`;

const Modal = styled.div`
  background: var(--bg-primary);
  border-radius: 16px 16px 0 0;
  width: 380px;
  height: 500px;
  max-height: 70vh;
  box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.3);
  border: 1px solid var(--border-primary);
  animation: ${props => props.isClosing ? 'slideDownToBottom' : 'slideUpFromBottom'} 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  margin: 0 20px 20px 0;
  pointer-events: auto; /* Восстанавливаем события для модала */
  position: relative;

  @keyframes slideUpFromBottom {
    from {
      opacity: 0;
      transform: translateY(100%) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  @keyframes slideDownToBottom {
    from {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
    to {
      opacity: 0;
      transform: translateY(100%) scale(0.95);
    }
  }

  @media (max-width: 768px) {
    width: calc(100vw - 40px);
    height: 400px;
    margin: 0 20px 20px 20px;
  }

  @media (max-width: 480px) {
    width: calc(100vw - 20px);
    margin: 0 10px 10px 10px;
    border-radius: 12px 12px 0 0;
  }
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border-primary);
  background: var(--bg-secondary);
  border-radius: 16px 16px 0 0;
  flex-shrink: 0;
  min-height: 50px;
`;

const HeaderTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  h3 {
    font-size: 1rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 200px;
  }
  
  svg {
    color: var(--primary-color);
    font-size: 1rem;
  }
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.25rem;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 6px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  
  &:hover {
    background: var(--bg-tertiary);
    color: var(--text-primary);
    transform: scale(1.1);
  }
`;

const ChatContainer = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
`;

const CompactSellerInfo = styled.div`
  padding: 0.75rem 1rem;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-primary);
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-shrink: 0;
  position: sticky;
  top: 0;
  z-index: 10;
`;

const CompactSellerAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: transform 0.2s ease;
  flex-shrink: 0;
  
  &:hover {
    transform: scale(1.05);
  }
`;

const CompactSellerDetails = styled.div`
  flex: 1;
  min-width: 0;
`;

const CompactSellerName = styled.div`
  font-weight: 600;
  color: var(--text-primary);
  font-size: 0.9rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const CompactSellerMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: var(--text-secondary);
  margin-top: 0.25rem;
`;



const BackButton = styled.button`
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  
  &:hover {
    background: var(--bg-tertiary);
    color: var(--text-primary);
  }
  
  svg {
    font-size: 1rem;
  }
`;



const ChatMessagesContainer = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  background: var(--bg-primary);
  min-height: 0;
  overflow: hidden;
`;

const MessagesArea = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  
  /* Стили для скроллбара */
  &::-webkit-scrollbar {
    width: 4px;
  }
  
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  
  &::-webkit-scrollbar-thumb {
    background: var(--border-primary);
    border-radius: 2px;
  }
`;

const Message = styled.div`
  max-width: 85%;
  padding: 0.5rem 0.75rem;
  border-radius: 12px;
  font-size: 0.85rem;
  line-height: 1.3;
  word-wrap: break-word;
  
  ${props => props.isOwn ? `
    align-self: flex-end;
    background: var(--primary-color);
    color: white;
    border-bottom-right-radius: 4px;
  ` : `
    align-self: flex-start;
    background: var(--bg-secondary);
    color: var(--text-primary);
    border-bottom-left-radius: 4px;
    border: 1px solid var(--border-primary);
  `}
`;

const MessageTime = styled.div`
  font-size: 0.7rem;
  color: ${props => props.isOwn ? 'rgba(255,255,255,0.7)' : 'var(--text-secondary)'};
  margin-top: 0.25rem;
`;

const MessageInput = styled.div`
  padding: 0.75rem;
  border-top: 1px solid var(--border-primary);
  background: var(--bg-secondary);
  display: flex;
  gap: 0.5rem;
  flex-shrink: 0;
`;

const Input = styled.textarea`
  flex: 1;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--border-primary);
  border-radius: 20px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 0.85rem;
  resize: none;
  max-height: 80px;
  min-height: 36px;
  font-family: inherit;
  
  &::placeholder {
    color: var(--text-secondary);
  }
  
  &:focus {
    outline: none;
    border-color: var(--primary-color);
  }
`;

const SendButton = styled.button`
  background: var(--primary-color);
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 18px;
  font-weight: 500;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s ease;
  align-self: flex-end;
  flex-shrink: 0;
  
  &:hover:not(:disabled) {
    background: var(--primary-hover);
    transform: scale(1.02);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-secondary);
  text-align: center;
  padding: 1rem;
`;

const EmptyIcon = styled.div`
  font-size: 2rem;
  margin-bottom: 0.5rem;
  opacity: 0.5;
`;

const LoadingState = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-secondary);
  font-size: 0.9rem;
`;

const ChatListContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
`;

const ChatListItem = styled.div`
  padding: 0.75rem;
  border-bottom: 1px solid var(--border-primary);
  cursor: pointer;
  transition: background 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  
  &:hover {
    background: var(--bg-tertiary);
  }
  
  &:last-child {
    border-bottom: none;
  }
`;

const ChatListAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 0.9rem;
  flex-shrink: 0;
`;

const ChatListInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const ChatListName = styled.div`
  font-weight: 500;
  color: var(--text-primary);
  font-size: 0.9rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ChatListLastMessage = styled.div`
  font-size: 0.8rem;
  color: var(--text-secondary);
  margin-top: 0.25rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const formatClientName = (firstName, lastName) => {
  if (!firstName) return 'Клиент';
  if (!lastName) return firstName;
  return `${firstName} ${lastName.charAt(0)}***`;
};

const formatDisplayName = (userInfo, currentUserRole) => {
  if (!userInfo) return 'Пользователь';
  
  // Если текущий пользователь клиент, показываем название магазина или полное имя продавца
  if (currentUserRole === 'client') {
    return userInfo.store_name || `${userInfo.first_name} ${userInfo.last_name}`;
  }
  
  // Если текущий пользователь продавец/админ, скрываем фамилии клиентов
  if (userInfo.role === 'client') {
    return formatClientName(userInfo.first_name, userInfo.last_name);
  }
  
  // Для других продавцов показываем название магазина или полное имя
  return userInfo.store_name || `${userInfo.first_name} ${userInfo.last_name}`;
};

const getInitials = (firstName, lastName) => {
  return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
};

const ChatModal = ({ 
  isOpen, 
  onClose, 
  chatId, 
  productId,
  sellerInfo,
  onStoreClick 
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [seller, setSeller] = useState(sellerInfo || null);
  
  console.log('🔍 sellerInfo prop:', sellerInfo);
  const [isClosing, setIsClosing] = useState(false);
  const [showChatList, setShowChatList] = useState(false);
  const [allChats, setAllChats] = useState([]);
  const [showSellerProfile, setShowSellerProfile] = useState(false);
  const [sellerProfileData, setSellerProfileData] = useState(null);
  const messagesEndRef = useRef(null);

  // Загрузка чата и сообщений
  useEffect(() => {
    if (isOpen) {
      if (chatId || productId) {
        setShowChatList(false); // Сначала показываем конкретный чат
        initializeChat();
      } else {
        // Если нет конкретного чата, показываем список
        setShowChatList(true);
        loadAllChats();
      }
    }
  }, [isOpen, chatId, productId]);

  // Автоскролл к новым сообщениям
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const initializeChat = async () => {
    try {
      setLoading(true);
      
      let currentChatId = chatId;
      
      // Если нет chatId, но есть productId - создаем/находим чат
      if (!currentChatId && productId) {
        console.log('💬 Инициируем чат для товара:', productId);
        const response = await messagesAPI.initiateChat(productId);
        
        if (response.data.success) {
          currentChatId = response.data.chat.chat_id;
          console.log('✅ Чат инициирован с ID:', currentChatId);
          
          // Устанавливаем информацию о продавце из ответа
          if (response.data.chat) {
            console.log('🔍 Данные продавца из API:', response.data.chat);
            setSeller({
              first_name: response.data.chat.first_name,
              last_name: response.data.chat.last_name,
              store_name: response.data.chat.store_name,
              location: response.data.chat.location,
              rating: response.data.chat.rating
            });
          }
        } else {
          console.error('❌ Ошибка инициации чата:', response.data.error);
          return;
        }
      }
      
      if (currentChatId) {
        // Загружаем сообщения
        await loadMessages(currentChatId);
        setChat({ chat_id: currentChatId });
      }
      
    } catch (error) {
      console.error('❌ Ошибка инициализации чата:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (chatId) => {
    try {
      console.log('📥 Загрузка сообщений для чата:', chatId);
      const response = await messagesAPI.getMessages(chatId);
      
      if (response.data.success) {
        setMessages(response.data.messages || []);
        console.log('✅ Сообщения загружены:', response.data.messages?.length || 0);
      } else {
        console.log('❌ Ошибка загрузки сообщений:', response.data.error);
      }
    } catch (error) {
      console.error('❌ Ошибка загрузки сообщений:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || sending || !chat) return;

    try {
      setSending(true);
      console.log('📤 Отправка сообщения:', newMessage);
      
      const response = await messagesAPI.sendMessage(chat.chat_id, newMessage);
      
      if (response.data.success) {
        setMessages(prev => [...prev, response.data.message]);
        setNewMessage('');
        console.log('✅ Сообщение отправлено');
      } else {
        console.log('❌ Ошибка отправки сообщения:', response.data.error);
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
      handleSendMessage();
    }
  };



  const handleAvatarClick = async () => {
    if (seller?.id) {
      try {
        console.log('🔍 Загрузка профиля продавца:', seller.id);
        const response = await sellersAPI.getSeller(seller.id);
        
        if (response.data) {
          const sellerData = response.data;
          
          // Маппинг данных для профиля
          const profileData = {
            id: sellerData.id,
            first_name: sellerData.first_name,
            last_name: sellerData.last_name,
            store_name: sellerData.store_name,
            email: sellerData.email,
            phone: sellerData.phone,
            address: sellerData.address,
            city: sellerData.city,
            bio: sellerData.bio,
            rating: sellerData.rating || 0,
            totalProducts: Number(sellerData.products_count) || 0,
            totalOrders: Number(sellerData.completed_orders) || 0,
            totalReviews: Number(sellerData.reviews_count) || 0,
            isVerified: sellerData.is_verified || false,
            joinDate: sellerData.created_at
          };
          
          setSellerProfileData(profileData);
          setShowSellerProfile(true);
          console.log('✅ Профиль продавца загружен:', profileData);
        }
      } catch (error) {
        console.error('❌ Ошибка загрузки профиля продавца:', error);
      }
    }
  };

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 300); // Время анимации
  };

  const handleBackToChats = () => {
    console.log('🔄 Переход к списку чатов...');
    setShowChatList(true);
    loadAllChats();
  };

  const handleSelectChat = async (selectedChat) => {
    setChat(selectedChat);
    setShowChatList(false);
    setLoading(true);
    
    // Устанавливаем информацию о собеседнике
    if (user?.role === 'client') {
      // Для клиента устанавливаем данные продавца
      setSeller({
        id: selectedChat.other_user_id,
        first_name: selectedChat.first_name,
        last_name: selectedChat.last_name,
        store_name: selectedChat.store_name,
        location: selectedChat.address || selectedChat.city,
        rating: selectedChat.rating || 0
      });
    } else {
      // Для продавца устанавливаем данные клиента
      setSeller({
        id: selectedChat.other_user_id,
        first_name: selectedChat.first_name,
        last_name: selectedChat.last_name,
        store_name: null, // У клиентов нет магазина
        location: null,
        rating: 0
      });
    }
    
    await loadMessages(selectedChat.chat_id);
    setLoading(false);
  };

  const loadAllChats = async () => {
    try {
      console.log('📋 Загрузка всех чатов...');
      const response = await messagesAPI.getChats();
      
      if (response.data.success) {
        setAllChats(response.data.chats);
        console.log('✅ Все чаты загружены:', response.data.chats.length, response.data.chats);
      } else {
        console.error('❌ Ошибка загрузки чатов:', response.data.error);
      }
    } catch (error) {
      console.error('❌ Ошибка загрузки чатов:', error);
    }
  };

  const formatMessageTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!isOpen) return null;

  console.log('🔍 ChatModal render:', { 
    showChatList, 
    allChatsLength: allChats.length, 
    hasChat: !!chat, 
    hasSeller: !!seller,
    sellerData: seller 
  });

  return (
    <ModalOverlay onClick={handleClose}>
      <Modal onClick={(e) => e.stopPropagation()} isClosing={isClosing}>
        <ModalHeader>
          <HeaderTitle>
            {showChatList ? (
              <>
                <FaComments />
                <h3>Чаты</h3>
              </>
            ) : (
              <>
                <BackButton onClick={handleBackToChats}>
                  <FaArrowLeft />
                </BackButton>
                <FaComments />
                <h3>{seller?.store_name ? seller.store_name : 'Магазин продавца'}</h3>
              </>
            )}
          </HeaderTitle>
          <CloseButton onClick={handleClose}>
            <FaTimes />
          </CloseButton>
        </ModalHeader>

        <ChatContainer>
          {showChatList ? (
            // Список всех чатов
            <ChatListContainer>
              {allChats.length === 0 ? (
                <EmptyState>
                  <EmptyIcon>💬</EmptyIcon>
                  <div style={{ fontSize: '0.9rem' }}>Нет чатов</div>
                  <div style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>
                    Начните переписку с продавцом
                  </div>
                </EmptyState>
              ) : (
                allChats.map((chatItem) => (
                  <ChatListItem key={chatItem.chat_id} onClick={() => handleSelectChat(chatItem)}>
                    <ChatListAvatar>
                      {getInitials(chatItem.first_name, chatItem.last_name)}
                    </ChatListAvatar>
                    <ChatListInfo>
                      <ChatListName>
                        {user?.role === 'client' 
                          ? (chatItem.store_name || `${chatItem.first_name} ${chatItem.last_name}`)
                          : (chatItem.role === 'client' 
                              ? `${chatItem.first_name} ${chatItem.last_name?.charAt(0)}***`
                              : (chatItem.store_name || `${chatItem.first_name} ${chatItem.last_name}`)
                            )
                        }
                      </ChatListName>
                      <ChatListLastMessage>
                        {chatItem.last_message || 'Нет сообщений'}
                      </ChatListLastMessage>
                    </ChatListInfo>
                  </ChatListItem>
                ))
              )}
            </ChatListContainer>
          ) : (
            // Конкретный чат
            <>
              {seller && (
                <CompactSellerInfo>
                  <CompactSellerAvatar onClick={handleAvatarClick}>
                    {seller ? getInitials(seller.first_name, seller.last_name) : 'П'}
                  </CompactSellerAvatar>
                  
                  <CompactSellerDetails>
                    <CompactSellerName>
                      {seller?.store_name ? seller.store_name : 'Магазин продавца'}
                    </CompactSellerName>
                    <CompactSellerMeta>
                      {seller?.location && (
                        <>
                          <FaMapMarkerAlt />
                          <span>{seller.location}</span>
                        </>
                      )}
                      {seller?.rating && (
                        <>
                          <FaStar style={{ color: '#FFD700' }} />
                          <span>{seller.rating}</span>
                        </>
                      )}
                    </CompactSellerMeta>
                  </CompactSellerDetails>
                </CompactSellerInfo>
              )}

              <ChatMessagesContainer>
            {loading ? (
              <LoadingState>
                Загрузка чата...
              </LoadingState>
            ) : (
              <>
                <MessagesArea>
                  {messages.length === 0 ? (
                    <EmptyState>
                      <EmptyIcon>💬</EmptyIcon>
                      <div style={{ fontSize: '0.9rem' }}>Начните общение</div>
                      <div style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>
                        Отправьте первое сообщение
                      </div>
                    </EmptyState>
                  ) : (
                    messages.map((message) => (
                      <Message key={message.id} isOwn={message.sender_id === user?.id}>
                        <div>{message.message_text || message.content}</div>
                        <MessageTime isOwn={message.sender_id === user?.id}>
                          {formatMessageTime(message.created_at)}
                        </MessageTime>
                      </Message>
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </MessagesArea>

                <MessageInput>
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Напишите сообщение..."
                    disabled={sending}
                  />
                  <SendButton 
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim() || sending}
                  >
                    {sending ? 'Отправка...' : 'Отправить'}
                  </SendButton>
                </MessageInput>
              </>
            )}
              </ChatMessagesContainer>
            </>
          )}
        </ChatContainer>
        
        {/* Модальное окно профиля продавца */}
        {showSellerProfile && sellerProfileData && (
          <SellerProfileModal
            seller={sellerProfileData}
            onClose={() => setShowSellerProfile(false)}
          />
        )}
      </Modal>
    </ModalOverlay>
  );
};

export default ChatModal;
