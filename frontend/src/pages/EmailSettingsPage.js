import React from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FaArrowLeft, FaEnvelope, FaBell, FaCog } from 'react-icons/fa';
import EmailNotificationSettings from '../components/EmailNotificationSettings';

const PageContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const PageHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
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

const PageTitle = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
`;

const SettingsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
  
  @media (min-width: 768px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const SettingsCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border: 1px solid #e1e5e9;
`;

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #f3f4f6;
`;

const CardIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.25rem;
`;

const CardTitle = styled.h2`
  margin: 0;
  color: #1f2937;
  font-size: 1.25rem;
  font-weight: 600;
`;

const CardDescription = styled.p`
  margin: 0;
  color: #6b7280;
  font-size: 0.875rem;
  line-height: 1.5;
`;

const InfoSection = styled.div`
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1.5rem;
  margin-top: 2rem;
`;

const InfoTitle = styled.h3`
  margin: 0 0 1rem 0;
  color: #1f2937;
  font-size: 1.125rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const InfoList = styled.ul`
  margin: 0;
  padding-left: 1.5rem;
  color: #4a5568;
  line-height: 1.6;
`;

const InfoListItem = styled.li`
  margin-bottom: 0.5rem;
`;

function EmailSettingsPage() {
  const navigate = useNavigate();

  return (
    <PageContainer>
      <PageHeader>
        <HeaderLeft>
          <BackButton onClick={() => navigate('/')}>
            <FaArrowLeft />
            Назад
          </BackButton>
          <PageTitle>Настройки уведомлений</PageTitle>
        </HeaderLeft>
      </PageHeader>

      <SettingsGrid>
        <SettingsCard>
          <CardHeader>
            <CardIcon>
              <FaEnvelope />
            </CardIcon>
            <div>
              <CardTitle>Email-уведомления</CardTitle>
              <CardDescription>
                Управление получением email-уведомлений о важных событиях
              </CardDescription>
            </div>
          </CardHeader>
          <EmailNotificationSettings />
        </SettingsCard>

        <SettingsCard>
          <CardHeader>
            <CardIcon>
              <FaBell />
            </CardIcon>
            <div>
              <CardTitle>Внутренние уведомления</CardTitle>
              <CardDescription>
                Настройки уведомлений в личном кабинете
              </CardDescription>
            </div>
          </CardHeader>
          <div style={{ color: '#6b7280', textAlign: 'center', padding: '2rem' }}>
            <FaCog style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.5 }} />
            <p>Настройки внутренних уведомлений будут доступны в ближайшее время</p>
          </div>
        </SettingsCard>
      </SettingsGrid>

      <InfoSection>
        <InfoTitle>
          <FaEnvelope />
          О системе email-уведомлений
        </InfoTitle>
        <InfoList>
          <InfoListItem>
            <strong>Автоматические уведомления:</strong> Система автоматически отправляет email-уведомления при изменении статуса бронирования, получении новых сообщений и других важных событиях.
          </InfoListItem>
          <InfoListItem>
            <strong>Безопасность:</strong> Все email-уведомления отправляются с адреса topbloggirs@gmail.com и содержат только необходимую информацию.
          </InfoListItem>
          <InfoListItem>
            <strong>Настройки:</strong> Вы можете в любой момент включить или отключить получение email-уведомлений в настройках.
          </InfoListItem>
          <InfoListItem>
            <strong>Тестирование:</strong> Используйте кнопку "Отправить тестовое уведомление" для проверки корректности работы системы.
          </InfoListItem>
        </InfoList>
      </InfoSection>
    </PageContainer>
  );
}

export default EmailSettingsPage;

