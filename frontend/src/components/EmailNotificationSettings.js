import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaEnvelope, FaEnvelopeOpen, FaCheck, FaTimes, FaPaperPlane } from 'react-icons/fa';
import { useAuth } from '../utils/authContext';
import { api } from '../utils/api';

const SettingsContainer = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border: 1px solid #e1e5e9;
  max-width: 600px;
  margin: 0 auto;
`;

const SettingsHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f3f4f6;
`;

const HeaderIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.5rem;
`;

const HeaderText = styled.div`
  flex: 1;
`;

const HeaderTitle = styled.h2`
  margin: 0;
  color: #1f2937;
  font-size: 1.5rem;
  font-weight: 600;
`;

const HeaderSubtitle = styled.p`
  margin: 0.5rem 0 0 0;
  color: #6b7280;
  font-size: 0.875rem;
`;

const SettingItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  background: #f9fafb;
  border-radius: 8px;
  margin-bottom: 1rem;
  border: 1px solid #e5e7eb;
`;

const SettingInfo = styled.div`
  flex: 1;
`;

const SettingTitle = styled.h3`
  margin: 0 0 0.5rem 0;
  color: #1f2937;
  font-size: 1.125rem;
  font-weight: 600;
`;

const SettingDescription = styled.p`
  margin: 0;
  color: #6b7280;
  font-size: 0.875rem;
  line-height: 1.5;
`;

const ToggleSwitch = styled.label`
  position: relative;
  display: inline-block;
  width: 60px;
  height: 34px;
`;

const ToggleInput = styled.input`
  opacity: 0;
  width: 0;
  height: 0;
  
  &:checked + span {
    background-color: #10b981;
  }
  
  &:checked + span:before {
    transform: translateX(26px);
  }
`;

const ToggleSlider = styled.span`
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: 0.4s;
  border-radius: 34px;
  
  &:before {
    position: absolute;
    content: "";
    height: 26px;
    width: 26px;
    left: 4px;
    bottom: 4px;
    background-color: white;
    transition: 0.4s;
    border-radius: 50%;
  }
`;

const TestButton = styled.button`
  background: #667eea;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  &:hover {
    background: #5a67d8;
  }
  
  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }
`;

const StatusMessage = styled.div`
  padding: 1rem;
  border-radius: 8px;
  margin-top: 1rem;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  &.success {
    background: #d1fae5;
    color: #065f46;
    border: 1px solid #a7f3d0;
  }
  
  &.error {
    background: #fee2e2;
    color: #991b1b;
    border: 1px solid #fca5a5;
  }
  
  &.info {
    background: #dbeafe;
    color: #1e40af;
    border: 1px solid #93c5fd;
  }
`;

const EmailInfo = styled.div`
  background: #f3f4f6;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  border: 1px solid #e5e7eb;
`;

const EmailLabel = styled.span`
  font-weight: 600;
  color: #374151;
`;

const EmailValue = styled.span`
  color: #6b7280;
  margin-left: 0.5rem;
`;

function EmailNotificationSettings() {
  const { user } = useAuth();
  const [settings, setSettings] = useState({
    notifications_enabled: true
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    if (user) {
      loadSettings();
    }
  }, [user]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/notifications/email-settings');
      setSettings(response.data.user);
      setUserEmail(response.data.user.email);
    } catch (error) {
      console.error('Error loading email settings:', error);
      setStatus({
        type: 'error',
        message: 'Ошибка загрузки настроек email-уведомлений'
      });
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newValue) => {
    try {
      setLoading(true);
      const response = await api.put('/notifications/email-settings', {
        notifications_enabled: newValue
      });
      
      setSettings(response.data.user);
      setStatus({
        type: 'success',
        message: 'Настройки email-уведомлений обновлены'
      });
      
      // Очищаем статус через 3 секунды
      setTimeout(() => setStatus(null), 3000);
    } catch (error) {
      console.error('Error updating email settings:', error);
      setStatus({
        type: 'error',
        message: 'Ошибка обновления настроек email-уведомлений'
      });
    } finally {
      setLoading(false);
    }
  };

  const sendTestEmail = async () => {
    try {
      setLoading(true);
      await api.post('/notifications/send-test-email');
      
      setStatus({
        type: 'success',
        message: `Тестовое email-уведомление отправлено на ${userEmail}`
      });
      
      // Очищаем статус через 5 секунд
      setTimeout(() => setStatus(null), 5000);
    } catch (error) {
      console.error('Error sending test email:', error);
      setStatus({
        type: 'error',
        message: 'Ошибка отправки тестового email-уведомления'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleChange = (newValue) => {
    updateSettings(newValue);
  };

  if (!user) {
    return (
      <SettingsContainer>
        <div style={{ textAlign: 'center', color: '#6b7280' }}>
          Загрузка...
        </div>
      </SettingsContainer>
    );
  }

  return (
    <SettingsContainer>
      <SettingsHeader>
        <HeaderIcon>
          <FaEnvelope />
        </HeaderIcon>
        <HeaderText>
          <HeaderTitle>Настройки Email-уведомлений</HeaderTitle>
          <HeaderSubtitle>
            Управляйте получением email-уведомлений о важных событиях
          </HeaderSubtitle>
        </HeaderText>
      </SettingsHeader>

      <EmailInfo>
        <EmailLabel>Email адрес:</EmailLabel>
        <EmailValue>{userEmail || 'Не указан'}</EmailValue>
      </EmailInfo>

      <SettingItem>
        <SettingInfo>
          <SettingTitle>Email-уведомления</SettingTitle>
          <SettingDescription>
            Получать email-уведомления о статусах бронирований, новых сообщениях и других важных событиях
          </SettingDescription>
        </SettingInfo>
        <ToggleSwitch>
          <ToggleInput
            type="checkbox"
            checked={settings.notifications_enabled}
            onChange={(e) => handleToggleChange(e.target.checked)}
            disabled={loading}
          />
          <ToggleSlider />
        </ToggleSwitch>
      </SettingItem>

      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <TestButton
          onClick={sendTestEmail}
          disabled={loading || !settings.notifications_enabled}
        >
          <FaPaperPlane />
          Отправить тестовое уведомление
        </TestButton>
        <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: '#6b7280' }}>
          Проверьте, что email-уведомления работают корректно
        </p>
      </div>

      {status && (
        <StatusMessage className={status.type}>
          {status.type === 'success' && <FaCheck />}
          {status.type === 'error' && <FaTimes />}
          {status.type === 'info' && <FaEnvelope />}
          {status.message}
        </StatusMessage>
      )}
    </SettingsContainer>
  );
}

export default EmailNotificationSettings;

