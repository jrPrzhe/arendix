import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { adminAPI } from '../utils/api';

const ChatContainer = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  max-height: 600px;
  display: flex;
  flex-direction: column;
`;

const ChatHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid #e9ecef;
  background: #f8f9fa;
`;

const ChatTitle = styled.h3`
  margin: 0;
  color: #2c3e50;
  font-size: 1.2rem;
  font-weight: 600;
`;

const ChatSubtitle = styled.div`
  color: #6c757d;
  font-size: 0.9rem;
  margin-top: 5px;
`;

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  max-height: 400px;
`;

const MessageItem = styled.div`
  margin-bottom: 15px;
  display: flex;
  flex-direction: column;
  align-items: ${props => props.isAdmin ? 'flex-end' : 'flex-start'};
`;

const MessageBubble = styled.div`
  background: ${props => props.isAdmin ? '#3498db' : '#f8f9fa'};
  color: ${props => props.isAdmin ? 'white' : '#495057'};
  padding: 10px 15px;
  border-radius: 18px;
  max-width: 70%;
  word-wrap: break-word;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
`;

const MessageInfo = styled.div`
  font-size: 0.8rem;
  color: #6c757d;
  margin-top: 5px;
  text-align: ${props => props.isAdmin ? 'right' : 'left'};
`;

const InputContainer = styled.div`
  padding: 20px;
  border-top: 1px solid #e9ecef;
  background: #f8f9fa;
`;

const InputForm = styled.form`
  display: flex;
  gap: 10px;
`;

const MessageInput = styled.input`
  flex: 1;
  padding: 12px;
  border: 2px solid #e9ecef;
  border-radius: 25px;
  font-size: 0.9rem;
  outline: none;
  transition: border-color 0.2s;

  &:focus {
    border-color: #3498db;
  }
`;

const SendButton = styled.button`
  padding: 12px 20px;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 25px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background: #2980b9;
  }

  &:disabled {
    background: #bdc3c7;
    cursor: not-allowed;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #6c757d;
`;

const LoadingState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #6c757d;
`;

const ErrorState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #dc3545;
`;

const AdminChatWindow = ({ chat, currentUser }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (chat?.chat_id) {
      loadMessages();
    }
  }, [chat?.chat_id]);

  const loadMessages = async () => {
    if (!chat?.chat_id) return;

    try {
      setLoading(true);
      setError('');
      const response = await adminAPI.getChatMessages(chat.chat_id);
      if (response.data.success) {
        setMessages(response.data.messages);
      } else {
        setError('Ошибка загрузки сообщений');
      }
    } catch (error) {
      setError('Ошибка загрузки сообщений');
      console.error('Ошибка загрузки сообщений:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !chat?.chat_id) return;

    try {
      setSending(true);
      const response = await adminAPI.sendChatMessage(chat.chat_id, newMessage.trim());
      if (response.data.success) {
        setMessages(prev => [...prev, response.data.message]);
        setNewMessage('');
        // Перезагружаем чаты для обновления последнего сообщения
        // Это можно оптимизировать, но пока оставим так
      } else {
        setError('Ошибка отправки сообщения');
      }
    } catch (error) {
      setError('Ошибка отправки сообщения');
      console.error('Ошибка отправки сообщения:', error);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!chat) {
    return (
      <ChatContainer>
        <EmptyState>
          Выберите чат для просмотра сообщений
        </EmptyState>
      </ChatContainer>
    );
  }

  return (
    <ChatContainer>
      <ChatHeader>
        <ChatTitle>
          Чат между {chat.user1_role === 'client' 
            ? `${chat.user1_first_name} ${chat.user1_last_name?.charAt(0)}***`
            : (chat.user1_store_name || `${chat.user1_first_name} ${chat.user1_last_name}`)
          } и {chat.user2_role === 'client'
            ? `${chat.user2_first_name} ${chat.user2_last_name?.charAt(0)}***` 
            : (chat.user2_store_name || `${chat.user2_first_name} ${chat.user2_last_name}`)
          }
        </ChatTitle>
        <ChatSubtitle>
          {chat.user1_email} ↔ {chat.user2_email}
        </ChatSubtitle>
      </ChatHeader>

      <MessagesContainer>
        {loading ? (
          <LoadingState>Загрузка сообщений...</LoadingState>
        ) : error ? (
          <ErrorState>{error}</ErrorState>
        ) : messages.length === 0 ? (
          <EmptyState>Сообщений пока нет</EmptyState>
        ) : (
          messages.map((message) => {
            const isAdmin = message.sender_id === currentUser?.id;
            return (
              <MessageItem key={message.id} isAdmin={isAdmin}>
                <MessageBubble isAdmin={isAdmin}>
                  {message.message_text}
                </MessageBubble>
                <MessageInfo isAdmin={isAdmin}>
                  {message.sender_name} • {formatTime(message.created_at)}
                </MessageInfo>
              </MessageItem>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </MessagesContainer>

      <InputContainer>
        <InputForm onSubmit={handleSendMessage}>
          <MessageInput
            type="text"
            placeholder="Введите сообщение..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            disabled={sending}
          />
          <SendButton type="submit" disabled={sending || !newMessage.trim()}>
            {sending ? 'Отправка...' : 'Отправить'}
          </SendButton>
        </InputForm>
      </InputContainer>
    </ChatContainer>
  );
};

export default AdminChatWindow; 