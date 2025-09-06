import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { messagesAPI, sellersAPI } from '../utils/api';
import { apiUtils } from '../utils/api';
import { useAuth } from '../utils/authContext';
import { useNavigate } from 'react-router-dom';
import { FaStar, FaMapMarkerAlt, FaPhone, FaEnvelope, FaTimes, FaStore, FaPaperclip, FaPaperPlane } from 'react-icons/fa';

const ChatWindowContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--bg-primary);
  border-radius: 0;
  box-shadow: none;
  overflow: hidden;
  min-height: 0;
  font-family: 'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
  margin: 0;
  padding: 0;
`;

const ChatHeader = styled.div`
  padding: 1.5rem 2rem;
  border-bottom: 1px solid var(--border-primary);
  background: var(--bg-card);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const Avatar = styled.div`
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: ${props => props.avatarUrl ? `url(${props.avatarUrl}) center/cover` : 'var(--accent-warning)'};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 1.2rem;
  flex-shrink: 0;
  border: 2px solid var(--border-primary);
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
  color: var(--text-primary);
  font-weight: 700;
  font-size: 1.1rem;
`;

const UserStatus = styled.div`
  color: var(--text-secondary);
  font-size: 0.9rem;
  font-weight: 500;
`;



const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 2rem;
  background: var(--bg-primary);
  display: flex;
  flex-direction: column;
  gap: 1rem;
  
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

const MessageWrapper = styled.div`
  display: flex;
  justify-content: ${props => props.isOwn ? 'flex-end' : 'flex-start'};
  margin-bottom: 6px;
`;

const MessageBubble = styled.div`
  max-width: 70%;
  padding: 1rem 1.25rem;
  border-radius: 18px;
  background: ${props => props.isOwn ? 'var(--accent-warning)' : 'var(--bg-card)'};
  color: ${props => props.isOwn ? 'white' : 'var(--text-primary)'};
  font-size: 1rem;
  line-height: 1.5;
  word-wrap: break-word;
  position: relative;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  
  /* Стили для "хвостика" сообщения */
  &::before {
    content: '';
    position: absolute;
    bottom: 0;
    ${props => props.isOwn ? 'right: -8px' : 'left: -8px'};
    width: 0;
    height: 0;
    border: 8px solid transparent;
    border-top-color: ${props => props.isOwn ? 'var(--accent-warning)' : 'var(--bg-card)'};
    border-bottom: 0;
    ${props => props.isOwn ? 'border-right: 0' : 'border-left: 0'};
  }
`;

const MessageTime = styled.div`
  font-size: 0.8rem;
  color: ${props => props.isOwn ? 'rgba(255, 255, 255, 0.8)' : 'var(--text-muted)'};
  margin-top: 0.5rem;
  text-align: ${props => props.isOwn ? 'right' : 'left'};
  font-weight: 600;
`;

const MessageImage = styled.img`
  max-width: 200px;
  max-height: 200px;
  border-radius: 8px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: transform 0.2s ease;
  
  &:hover {
    transform: scale(1.02);
  }
`;

const MessageText = styled.div`
  word-wrap: break-word;
  white-space: pre-wrap;
`;

const InputContainer = styled.div`
  padding: 1.5rem 2rem;
  border-top: 1px solid var(--border-primary);
  background: var(--bg-card);
  flex-shrink: 0;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
`;

const InputWrapper = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 1rem;
  background: var(--bg-secondary);
  border: 1px solid var(--border-primary);
  border-radius: 20px;
  padding: 0.75rem 1.25rem;
  transition: all 0.2s ease;
  position: relative;

  &:focus-within {
    border-color: var(--accent-warning);
    box-shadow: 0 0 0 2px rgba(var(--accent-warning-rgb), 0.1);
  }
`;

const AttachmentButton = styled.button`
  background: var(--bg-tertiary);
  border: 1px solid var(--border-primary);
  color: var(--text-secondary);
  font-size: 1.1rem;
  cursor: pointer;
  padding: 0.75rem;
  border-radius: 50%;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  flex-shrink: 0;

  &:hover {
    background: var(--accent-warning);
    color: white;
    border-color: var(--accent-warning);
  }
`;

const MessageInput = styled.textarea`
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text-primary);
  font-size: 1rem;
  font-family: inherit;
  resize: none;
  min-height: 28px;
  max-height: 120px;
  line-height: 1.5;
  padding: 0.5rem 0;

  &::placeholder {
    color: var(--text-muted);
    font-weight: 500;
  }
`;

const SendButton = styled.button`
  background: var(--accent-warning);
  border: none;
  color: white;
  font-size: 1rem;
  cursor: pointer;
  padding: 0.75rem;
  border-radius: 50%;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  flex-shrink: 0;

  &:hover {
    background: var(--accent-primary);
    transform: translateY(-1px);
  }

  &:active {
    transform: translateY(0);
  }

  &:disabled {
    background: var(--bg-tertiary);
    color: var(--text-muted);
    cursor: not-allowed;
    transform: none;
  }
`;

const FilePreviewContainer = styled.div`
  position: absolute;
  bottom: 100%;
  left: 0;
  right: 0;
  background: #2A2C31;
  border-radius: 8px 8px 0 0;
  padding: 10px;
  border: 1px solid #3A3C41;
`;

const FilePreview = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const PreviewImage = styled.img`
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 8px;
`;

const FileInfo = styled.div`
  flex: 1;
  color: #FFFFFF;
`;

const FileName = styled.div`
  font-size: 0.9rem;
  font-weight: 500;
  margin-bottom: 4px;
`;

const FileSize = styled.div`
  font-size: 0.8rem;
  color: #B0B6BB;
`;

const RemoveFileButton = styled.button`
  background: #FF4444;
  border: none;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
  
  &:hover {
    background: #FF6666;
  }
`;

const HiddenFileInput = styled.input`
  display: none;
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

// Функция для парсинга сообщений с изображениями
const parseMessageContent = (messageText) => {
  const imageRegex = /\[IMAGE:([^\]]+)\]/g;
  const images = [];
  let textWithoutImages = messageText;
  let match;

  // Извлекаем все изображения
  while ((match = imageRegex.exec(messageText)) !== null) {
    images.push(match[1]); // путь к изображению
    textWithoutImages = textWithoutImages.replace(match[0], '').trim();
  }

  return {
    text: textWithoutImages,
    images: images
  };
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
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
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
  const fileInputRef = useRef(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (selectedChat) {
      setIsInitialLoad(true);
      setHasNewMessages(false);
      loadMessages();
    }
  }, [selectedChat]);

  // Автоматический скролл к концу при загрузке сообщений
  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom();
    }
  }, [messages]);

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
        console.log('✅ Сообщения получены из API:', response.data.messages.length);
        console.log('📋 Детали сообщений:', response.data.messages);
        setMessages(response.data.messages);
        console.log('✅ Сообщения загружены в state:', response.data.messages.length);
        // Сбрасываем флаг initial load после загрузки сообщений
        setIsInitialLoad(false);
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
    
    // Если есть выбранный файл, отправляем с файлом
    if (selectedFile) {
      await handleSendWithFile();
      return;
    }
    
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

  const handleFileSelect = (e) => {
    e.preventDefault(); // Предотвращаем перезагрузку страницы
    
    const file = e.target.files[0];
    
    if (!file) {
      // Сбрасываем value инпута для повторного выбора того же файла
      e.target.value = '';
      return;
    }

    // Проверяем тип файла (только изображения)
    if (!file.type.startsWith('image/')) {
      alert('Можно прикреплять только изображения');
      e.target.value = ''; // Сбрасываем value
      return;
    }

    // Проверяем размер файла (максимум 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Размер файла не должен превышать 5MB');
      e.target.value = ''; // Сбрасываем value
      return;
    }

    console.log('📁 Файл выбран:', file.name, file.size, file.type);
    setSelectedFile(file);

    // Создаем превью
    const reader = new FileReader();
    reader.onload = (e) => {
      setFilePreview(e.target.result);
    };
    reader.readAsDataURL(file);
    
    // Сбрасываем value инпута для возможности выбора того же файла повторно
    e.target.value = '';
  };

  const handleRemoveFile = (e) => {
    e.preventDefault(); // Предотвращаем перезагрузку страницы
    e.stopPropagation(); // Останавливаем всплытие события
    
    console.log('🗑️ Удаляем выбранный файл');
    setSelectedFile(null);
    setFilePreview(null);
    
    // Сбрасываем значение файлового инпута
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleSendWithFile = async () => {
    if (!selectedFile) return;

    try {
      setSending(true);

      const formData = new FormData();
      formData.append('image', selectedFile);
      formData.append('chat_id', selectedChat.chat_id);
      if (newMessage.trim()) {
        formData.append('message_text', newMessage.trim());
      }

      console.log('📤 Отправляем сообщение с изображением...');
      const response = await messagesAPI.sendMessageWithImage(formData);
      console.log('📋 Ответ API отправки с изображением:', response.data);
      
      if (response.data.success) {
        // Добавляем сообщение в список
        console.log('✅ Добавляем сообщение в локальный список:', response.data.message);
        setMessages(prev => {
          console.log('📋 Текущие сообщения:', prev.length);
          const newMessages = [...prev, response.data.message];
          console.log('📋 Новый список сообщений:', newMessages.length);
          return newMessages;
        });
        setNewMessage('');
        setSelectedFile(null);
        setFilePreview(null);
        scrollToBottom();
      } else {
        throw new Error(response.data.error || 'Ошибка отправки сообщения');
      }
    } catch (error) {
      console.error('Ошибка отправки сообщения с файлом:', error);
      alert('Ошибка отправки сообщения: ' + error.message);
    } finally {
      setSending(false);
    }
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
      
      // Get the seller ID from chat data - use other_user_id for clients
      const sellerId = selectedChat.other_user_id;
      console.log('🔄 Загрузка профиля продавца с ID:', sellerId);
      console.log('📋 Данные чата:', selectedChat);
      
      if (!sellerId) {
        throw new Error('ID продавца не найден');
      }
      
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
        setShowSellerModal(true);
        console.log('✅ Профиль продавца загружен:', mappedSellerData);
      } else {
        throw new Error(response.data.message || 'Ошибка загрузки профиля');
      }
    } catch (error) {
      console.error('❌ Ошибка загрузки профиля продавца:', error);
      setSellerError('Ошибка загрузки профиля продавца: ' + error.message);
      
      // Fallback to basic data from chat
      setSellerData({
        id: selectedChat.other_user_id || 'unknown',
        name: selectedChat.store_name || `${selectedChat.first_name} ${selectedChat.last_name}`,
        store_name: selectedChat.store_name,
        first_name: selectedChat.first_name,
        last_name: selectedChat.last_name,
        email: 'Не указан',
        phone: 'Не указан',
        location: 'Не указано',
        rating: 0,
        totalReviews: 0,
        totalProducts: 0,
        totalOrders: 0,
        description: 'Информация о продавце временно недоступна.',
        avatar: selectedChat.first_name ? selectedChat.first_name.charAt(0) : 'П'
      });
      setShowSellerModal(true);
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
            {user?.role === 'client' 
              ? (selectedChat.store_name || `${selectedChat.first_name} ${selectedChat.last_name}`)
              : (selectedChat.role === 'client' 
                  ? `${selectedChat.first_name} ${selectedChat.last_name?.charAt(0)}***`
                  : (selectedChat.store_name || `${selectedChat.first_name} ${selectedChat.last_name}`)
                )
            }
          </UserName>
          <UserStatus>
            📦 {selectedChat.product_title}
          </UserStatus>
        </UserInfo>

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
            {messages.map((message) => {
              const { text, images } = parseMessageContent(message.message_text);
              return (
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
                      {/* Отображаем изображения, если они есть */}
                      {images.length > 0 && (
                        <div>
                          {images.map((imagePath, index) => (
                            <MessageImage
                              key={index}
                              src={`http://localhost:3001${imagePath}`}
                              alt="Изображение в чате"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                console.error('Ошибка загрузки изображения:', imagePath);
                              }}
                            />
                          ))}
                        </div>
                      )}
                      {/* Отображаем текст, если он есть */}
                      {text && (
                        <MessageText>{text}</MessageText>
                      )}
                      <MessageTime isOwn={message.sender_id === user.id}>
                        {formatMessageTime(message.created_at)}
                      </MessageTime>
                    </MessageBubble>
                  </MessageWrapper>
                </div>
              );
            })}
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
            {selectedFile && (
              <FilePreviewContainer>
                <FilePreview>
                  <PreviewImage src={filePreview} alt="Preview" />
                  <FileInfo>
                    <FileName>{selectedFile.name}</FileName>
                    <FileSize>{formatFileSize(selectedFile.size)}</FileSize>
                  </FileInfo>
                  <RemoveFileButton type="button" onClick={handleRemoveFile}>
                    Удалить
                  </RemoveFileButton>
                </FilePreview>
              </FilePreviewContainer>
            )}
            
            <HiddenFileInput
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
            />
            
            <AttachmentButton 
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('📎 Нажата кнопка прикрепления файла');
                fileInputRef.current?.click();
              }}
            >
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
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowEmojiPicker(!showEmojiPicker);
              }}
            >
              😊
            </EmojiButton>
            {showEmojiPicker && (
              <EmojiPicker>
                {commonEmojis.map((emoji, index) => (
                  <EmojiItem
                    key={index}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleEmojiClick(emoji);
                    }}
                  >
                    {emoji}
                  </EmojiItem>
                ))}
              </EmojiPicker>
            )}
            <SendButton 
              type="submit" 
              disabled={(!newMessage.trim() && !selectedFile) || sending}
            >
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
    </ChatWindowContainer>
  );
};

export default ChatWindow; 