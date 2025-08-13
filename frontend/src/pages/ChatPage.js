import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import ChatList from '../components/ChatList';
import ChatWindow from '../components/ChatWindow';
import CreateChatModal from '../components/CreateChatModal';
import { messagesAPI } from '../utils/api';
import { useAuth } from '../utils/authContext';

const ChatPageContainer = styled.div`
  max-width: 100%;
  margin: 0;
  padding: 0;
  height: calc(100vh - 80px);
  display: flex;
  flex-direction: column;
  background: var(--bg-primary);
  font-family: 'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
  padding-top: 80px;
  
  @media (max-width: 768px) {
    height: calc(100vh - 80px);
    padding: 0;
    padding-top: 80px;
  }
`;

const ChatLayout = styled.div`
  display: grid;
  grid-template-columns: 30% 70%;
  gap: 0;
  height: 100%;
  min-height: 0;
  margin: 0;
  padding: 0;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
    gap: 0;
  }
`;

const ChatListWrapper = styled.div`
  height: 100%;
  min-height: 0;
  border-right: 1px solid var(--border-primary);
  position: relative;
  margin: 0;
  padding: 0;
  
  @media (max-width: 768px) {
    height: 250px;
    min-height: 250px;
    border-right: none;
    border-bottom: 1px solid var(--border-primary);
  }
`;

const ChatWindowWrapper = styled.div`
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  position: relative;
  margin: 0;
  padding: 0;
`;

const PageHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 20px;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-primary);
  flex-shrink: 0;
  margin: 0;
  
  @media (max-width: 768px) {
    padding: 12px 15px;
  }
`;

const PageTitle = styled.h1`
  color: var(--text-primary);
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.2;
  
  @media (max-width: 768px) {
    font-size: 1.3rem;
  }
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
  transition: color 0.3s ease;
  padding: 6px 10px;
  border-radius: 6px;
  
  &:hover {
    color: var(--text-primary);
    background: rgba(var(--text-primary-rgb, 255, 255, 255), 0.1);
  }
`;


const LoadingContainer = styled.div`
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
  margin-right: 10px;

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

const NoChatsContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #B0B6BB;
  text-align: center;
  padding: 20px;
`;

const NoChatsIcon = styled.div`
  font-size: 64px;
  margin-bottom: 20px;
  opacity: 0.5;
`;

const NoChatsTitle = styled.div`
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 10px;
  color: #FFFFFF;
`;

const NoChatsText = styled.div`
  font-size: 14px;
  line-height: 1.5;
  margin-bottom: 20px;
  max-width: 400px;
`;

const TitleContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #1C1E21;
  border-bottom: 1px solid #2A2C31;
  flex-wrap: wrap;
  gap: 12px;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const TitleSection = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
`;

const UnreadBadge = styled.span`
  background: #FF4757;
  color: white;
  padding: 3px 6px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  margin-left: 10px;
  display: inline-block;
  animation: pulse 2s infinite;
  
  @keyframes pulse {
    0% { transform: scale(1); }
    50% { transform: scale(1.05); }
    100% { transform: scale(1); }
  }
`;

const AdminCreateChatButton = styled.button`
  position: absolute;
  bottom: 15px;
  left: 15px;
  background: #0088CC;
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: inherit;
  box-shadow: 0 2px 8px rgba(0, 136, 204, 0.3);
  z-index: 100;

  &:hover {
    background: #0077B3;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0, 136, 204, 0.4);
  }

  &:active {
    transform: translateY(0);
  }

  @media (max-width: 768px) {
    padding: 10px 16px;
    font-size: 13px;
    bottom: 15px;
    left: 15px;
  }
`;

const CenteredAdminButton = styled(AdminCreateChatButton)`
  position: static;
  margin: 0 auto;
  margin-top: 15px;
`;

const ChatPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [selectedChat, setSelectedChat] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createChatModal, setCreateChatModal] = useState({ isOpen: false });
  const { user } = useAuth();

  useEffect(() => {
    loadUnreadCount();
    loadChats();
    
    // Обновляем количество непрочитанных сообщений каждые 30 секунд
    const interval = setInterval(loadUnreadCount, 30000);
    
    return () => clearInterval(interval);
  }, []);

  // Обработка параметра chatId из URL
  useEffect(() => {
    const chatId = searchParams.get('chatId');
    if (chatId && chats.length > 0) {
      // Ищем чат по chat_id в списке чатов
      const chat = chats.find(c => c.chat_id === parseInt(chatId));
      if (chat) {
        setSelectedChat(chat);
      }
    }
  }, [searchParams, chats]);

  const loadUnreadCount = async () => {
    try {
      console.log('🔄 Загрузка непрочитанных сообщений...');
      const response = await messagesAPI.getUnreadCount();
      console.log('📋 Ответ API непрочитанных:', response.data);
      if (response.data.success) {
        setUnreadCount(response.data.unread_count);
        console.log('✅ Непрочитанных сообщений:', response.data.unread_count);
      } else {
        console.log('❌ Ошибка в ответе API непрочитанных:', response.data);
      }
    } catch (error) {
      console.error('❌ Ошибка загрузки количества непрочитанных сообщений:', error);
      console.error('Детали ошибки:', error.response?.data);
    }
  };

  const loadChats = async () => {
    try {
      setLoading(true);
      console.log('🔄 Загрузка чатов...');
      const response = await messagesAPI.getChats();
      console.log('📋 Ответ API чатов:', response.data);
      if (response.data.success) {
        setChats(response.data.chats);
        console.log('✅ Чаты загружены:', response.data.chats);
      } else {
        console.log('❌ Ошибка в ответе API:', response.data);
      }
    } catch (error) {
      console.error('❌ Ошибка загрузки чатов:', error);
      console.error('Детали ошибки:', error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const handleChatSelect = (chat) => {
    setSelectedChat(chat);
    
    // Отмечаем сообщения как прочитанные при выборе чата
    if (chat.unread_count > 0) {
      messagesAPI.markAsRead(chat.chat_id).then(() => {
        // Обновляем количество непрочитанных сообщений
        loadUnreadCount();
        // Обновляем список чатов
        loadChats();
      }).catch(error => {
        console.error('Ошибка отметки сообщений как прочитанных:', error);
      });
    }
  };

  const handleChatCreated = (newChat) => {
    // Обновляем список чатов после создания нового чата
    loadChats();
    
    // Автоматически выбираем созданный чат
    setSelectedChat(newChat);
  };

  const handleOpenCreateChatModal = () => {
    setCreateChatModal({ isOpen: true });
  };

  const handleCloseCreateChatModal = () => {
    setCreateChatModal({ isOpen: false });
  };

  const handleCloseChat = () => {
    navigate('/');
  };

  if (loading) {
    return (
      <ChatPageContainer>
        <PageHeader>
          <PageTitle>💬 Чаты</PageTitle>
          <CloseButton onClick={handleCloseChat}>
            ✕ Закрыть
          </CloseButton>
        </PageHeader>
        <LoadingContainer>
          <LoadingSpinner />
          Загрузка чатов...
        </LoadingContainer>
      </ChatPageContainer>
    );
  }

  return (
    <ChatPageContainer>
      <PageHeader>
        <PageTitle>
          💬 Чаты
          {unreadCount > 0 && (
            <UnreadBadge>
              {unreadCount} непрочитанных
            </UnreadBadge>
          )}
        </PageTitle>
        
        <CloseButton onClick={handleCloseChat}>
          ✕ Закрыть
        </CloseButton>
      </PageHeader>
      
      {chats.length === 0 ? (
        <NoChatsContainer>
          <NoChatsIcon>💬</NoChatsIcon>
          <NoChatsTitle>У вас пока нет чатов</NoChatsTitle>
          <NoChatsText>
            Чаты появятся после создания бронирования или когда администратор создаст чат для вас.
          </NoChatsText>
          {user?.role === 'admin' && (
            <CenteredAdminButton onClick={handleOpenCreateChatModal}>
              ➕ Создать первый чат
            </CenteredAdminButton>
          )}
        </NoChatsContainer>
      ) : (
        <ChatLayout>
          <ChatListWrapper>
            <ChatList 
              chats={chats}
              onChatSelect={handleChatSelect}
              selectedChatId={selectedChat?.chat_id}
              onRefresh={loadChats}
            />
            {user?.role === 'admin' && (
              <AdminCreateChatButton onClick={handleOpenCreateChatModal}>
                ➕ Создать чат
              </AdminCreateChatButton>
            )}
          </ChatListWrapper>
          
          <ChatWindowWrapper>
            <ChatWindow selectedChat={selectedChat} />
          </ChatWindowWrapper>
        </ChatLayout>
      )}

      {/* Модальное окно создания чата для администраторов */}
      {user?.role === 'admin' && (
        <CreateChatModal
          isOpen={createChatModal.isOpen}
          onClose={handleCloseCreateChatModal}
          onChatCreated={handleChatCreated}
        />
      )}
    </ChatPageContainer>
  );
};

export default ChatPage; 