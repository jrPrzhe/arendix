import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { messagesAPI } from '../utils/api';

const LogsContainer = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  max-height: 600px;
  display: flex;
  flex-direction: column;
`;

const LogsHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid #e9ecef;
  background: #f8f9fa;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const LogsTitle = styled.h3`
  margin: 0;
  color: #2c3e50;
  font-size: 1.2rem;
  font-weight: 600;
`;

const LogsCount = styled.span`
  background: #3498db;
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
`;

const LogsList = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0;
`;

const LogItem = styled.div`
  padding: 15px 20px;
  border-bottom: 1px solid #f1f3f4;
  transition: background-color 0.2s;
  
  &:hover {
    background: #f8f9fa;
  }
  
  &:last-child {
    border-bottom: none;
  }
`;

const LogHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
`;

const LogAction = styled.span`
  font-weight: 600;
  color: #2c3e50;
  font-size: 0.9rem;
`;

const LogTime = styled.span`
  color: #6c757d;
  font-size: 0.8rem;
`;

const LogUser = styled.div`
  color: #495057;
  font-size: 0.9rem;
  margin-bottom: 5px;
`;

const LogMessage = styled.div`
  background: #f8f9fa;
  padding: 8px 12px;
  border-radius: 6px;
  margin: 5px 0;
  font-size: 0.9rem;
  color: #495057;
`;

const LogMetadata = styled.div`
  background: #e3f2fd;
  padding: 8px 12px;
  border-radius: 6px;
  margin: 5px 0;
  font-size: 0.8rem;
  color: #1976d2;
  font-family: 'Courier New', monospace;
`;

const LoadingState = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #6c757d;
`;

const ErrorState = styled.div`
  padding: 20px;
  background: #f8d7da;
  color: #721c24;
  border-radius: 8px;
  margin: 20px;
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #6c757d;
  text-align: center;
`;

const getActionText = (action) => {
  const actionMap = {
    'message_sent': 'Отправлено сообщение',
    'message_read': 'Прочитано сообщение',
    'chat_opened': 'Открыт чат',
    'chat_closed': 'Закрыт чат'
  };
  return actionMap[action] || action;
};

const getActionColor = (action) => {
  const colorMap = {
    'message_sent': '#28a745',
    'message_read': '#17a2b8',
    'chat_opened': '#ffc107',
    'chat_closed': '#dc3545'
  };
  return colorMap[action] || '#6c757d';
};

const formatTime = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString('ru-RU', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

const ChatLogs = ({ bookingId }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (bookingId) {
      loadLogs();
    }
  }, [bookingId]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('🔄 Загрузка логов для bookingId:', bookingId);
      
      const response = await messagesAPI.getChatLogs(bookingId);
      console.log('📡 Ответ API логов:', response.data);
      
      if (response.data.success) {
        setLogs(response.data.logs);
        console.log(`✅ Загружено логов: ${response.data.logs.length}`);
      } else {
        setError('Ошибка загрузки логов');
        console.log('❌ Ошибка загрузки логов:', response.data.error);
      }
    } catch (error) {
      setError('Ошибка загрузки логов');
      console.log('❌ Ошибка API логов:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!bookingId) {
    return (
      <LogsContainer>
        <EmptyState>
          <div style={{ fontSize: '2rem', marginBottom: 10 }}>📋</div>
          <div>Выберите чат для просмотра логов</div>
        </EmptyState>
      </LogsContainer>
    );
  }

  return (
    <LogsContainer>
      <LogsHeader>
        <LogsTitle>Логи чата</LogsTitle>
        <LogsCount>{logs.length}</LogsCount>
      </LogsHeader>

      {loading ? (
        <LoadingState>Загрузка логов...</LoadingState>
      ) : error ? (
        <ErrorState>
          Ошибка: {error}
          <button onClick={loadLogs} style={{ marginLeft: 10, padding: '5px 10px' }}>
            Повторить
          </button>
        </ErrorState>
      ) : logs.length === 0 ? (
        <EmptyState>
          <div style={{ fontSize: '2rem', marginBottom: 10 }}>📋</div>
          <div>Логи не найдены</div>
        </EmptyState>
      ) : (
        <LogsList>
          {logs.map((log) => (
            <LogItem key={log.id}>
              <LogHeader>
                <LogAction style={{ color: getActionColor(log.action) }}>
                  {getActionText(log.action)}
                </LogAction>
                <LogTime>{formatTime(log.created_at)}</LogTime>
              </LogHeader>
              
              <LogUser>
                👤 {log.first_name} {log.last_name} ({log.email})
              </LogUser>
              
              {log.message_text && (
                <LogMessage>
                  💬 {log.message_text}
                </LogMessage>
              )}
              
              {log.metadata && (
                <LogMetadata>
                  📊 {log.metadata}
                </LogMetadata>
              )}
            </LogItem>
          ))}
        </LogsList>
      )}
    </LogsContainer>
  );
};

export default ChatLogs; 