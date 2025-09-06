import React, { useState } from 'react';
import styled from 'styled-components';
import EmailTemplateManager from '../../components/admin/EmailTemplateManager';
import EmailCampaignManager from '../../components/admin/EmailCampaignManager';

const PageContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  background: #f8f9fa;
  min-height: 100vh;
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 30px;
`;

const Title = styled.h1`
  color: #2c3e50;
  font-size: 2.5rem;
  font-weight: 600;
  margin-bottom: 10px;
`;

const Subtitle = styled.p`
  color: #6c757d;
  font-size: 1.1rem;
  margin-bottom: 20px;
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
`;

const FeatureCard = styled.div`
  background: white;
  padding: 25px;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  border-left: 4px solid #3498db;
`;

const FeatureTitle = styled.h3`
  color: #2c3e50;
  font-size: 1.3rem;
  margin-bottom: 15px;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const FeatureDescription = styled.p`
  color: #6c757d;
  line-height: 1.6;
`;

const TabContainer = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow: hidden;
`;

const TabHeader = styled.div`
  display: flex;
  background: #f8f9fa;
  border-bottom: 1px solid #dee2e6;
`;

const TabButton = styled.button`
  padding: 15px 25px;
  background: ${props => props.active ? 'white' : 'transparent'};
  color: ${props => props.active ? '#3498db' : '#6c757d'};
  border: none;
  border-bottom: 3px solid ${props => props.active ? '#3498db' : 'transparent'};
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  flex: 1;

  &:hover {
    background: ${props => props.active ? 'white' : '#e9ecef'};
    color: ${props => props.active ? '#3498db' : '#495057'};
  }
`;

const TabContent = styled.div`
  padding: 30px;
  min-height: 500px;
`;

const EmailCampaignsPage = () => {
  const [activeTab, setActiveTab] = useState('templates');

  return (
    <PageContainer>
      <Header>
        <Title>📧 Email Рассылки</Title>
        <Subtitle>
          Создавайте красивые email шаблоны и управляйте массовыми рассылками
        </Subtitle>
      </Header>

      <FeaturesGrid>
        <FeatureCard>
          <FeatureTitle>
            🎨 Шаблоны
          </FeatureTitle>
          <FeatureDescription>
            Создавайте и редактируйте HTML шаблоны для различных типов email сообщений. 
            Поддерживается Handlebars синтаксис для динамического контента.
          </FeatureDescription>
        </FeatureCard>

        <FeatureCard>
          <FeatureTitle>
            📊 Кампании
          </FeatureTitle>
          <FeatureDescription>
            Запускайте рассылки по группам пользователей (клиенты, продавцы) или 
            отправляйте точечные сообщения конкретным адресатам.
          </FeatureDescription>
        </FeatureCard>

        <FeatureCard>
          <FeatureTitle>
            📈 Статистика
          </FeatureTitle>
          <FeatureDescription>
            Отслеживайте результаты рассылок: количество отправленных писем, 
            ошибки доставки и детальную аналитику по каждой кампании.
          </FeatureDescription>
        </FeatureCard>
      </FeaturesGrid>

      <TabContainer>
        <TabHeader>
          <TabButton 
            active={activeTab === 'templates'} 
            onClick={() => setActiveTab('templates')}
          >
            📝 Шаблоны
          </TabButton>
          <TabButton 
            active={activeTab === 'campaigns'} 
            onClick={() => setActiveTab('campaigns')}
          >
            🚀 Кампании
          </TabButton>
        </TabHeader>

        <TabContent>
          {activeTab === 'templates' ? (
            <EmailTemplateManager />
          ) : (
            <EmailCampaignManager />
          )}
        </TabContent>
      </TabContainer>
    </PageContainer>
  );
};

export default EmailCampaignsPage;
