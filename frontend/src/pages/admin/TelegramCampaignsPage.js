import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import TelegramTemplateManager from '../../components/admin/TelegramTemplateManager';
import TelegramCampaignManager from '../../components/admin/TelegramCampaignManager';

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
  border-left: 4px solid #0088cc;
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
  color: ${props => props.active ? '#0088cc' : '#6c757d'};
  border: none;
  border-bottom: 3px solid ${props => props.active ? '#0088cc' : 'transparent'};
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  flex: 1;

  &:hover {
    background: ${props => props.active ? 'white' : '#e9ecef'};
    color: ${props => props.active ? '#0088cc' : '#495057'};
  }
`;

const TabContent = styled.div`
  padding: 30px;
  min-height: 500px;
`;

const StatsOverview = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
`;

const StatCard = styled.div`
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  text-align: center;
  border-top: 3px solid #0088cc;
`;

const StatNumber = styled.div`
  font-size: 2rem;
  font-weight: bold;
  color: #0088cc;
  margin-bottom: 5px;
`;

const StatLabel = styled.div`
  color: #6c757d;
  font-size: 0.9rem;
`;

const TelegramCampaignsPage = () => {
  const [activeTab, setActiveTab] = useState('templates');
  const [stats, setStats] = useState({
    totalCampaigns: 0,
    activeCampaigns: 0,
    totalTemplates: 0,
    totalRecipients: 0
  });

  useEffect(() => {
    // Загрузка общей статистики
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Здесь можно добавить API вызов для получения общей статистики
      // Пока используем заглушку
      setStats({
        totalCampaigns: 12,
        activeCampaigns: 3,
        totalTemplates: 8,
        totalRecipients: 156
      });
    } catch (error) {
      console.error('Ошибка загрузки статистики:', error);
    }
  };

  return (
    <PageContainer>
      <Header>
        <Title>📱 Telegram Рассылки</Title>
        <Subtitle>
          Управляйте массовыми рассылками через Telegram-аккаунты продавцов
        </Subtitle>
      </Header>

      <StatsOverview>
        <StatCard>
          <StatNumber>{stats.totalCampaigns}</StatNumber>
          <StatLabel>Всего кампаний</StatLabel>
        </StatCard>
        <StatCard>
          <StatNumber>{stats.activeCampaigns}</StatNumber>
          <StatLabel>Активных кампаний</StatLabel>
        </StatCard>
        <StatCard>
          <StatNumber>{stats.totalTemplates}</StatNumber>
          <StatLabel>Шаблонов сообщений</StatLabel>
        </StatCard>
        <StatCard>
          <StatNumber>{stats.totalRecipients}</StatNumber>
          <StatLabel>Получателей</StatLabel>
        </StatCard>
      </StatsOverview>

      <FeaturesGrid>
        <FeatureCard>
          <FeatureTitle>
            📝 Шаблоны
          </FeatureTitle>
          <FeatureDescription>
            Создавайте и редактируйте шаблоны сообщений для Telegram рассылок. 
            Поддерживаются переменные для персонализации контента.
          </FeatureDescription>
        </FeatureCard>

        <FeatureCard>
          <FeatureTitle>
            🎯 Целевая аудитория
          </FeatureTitle>
          <FeatureDescription>
            Выбирайте получателей: все продавцы, по категориям товаров или 
            точечно конкретных продавцов.
          </FeatureDescription>
        </FeatureCard>

        <FeatureCard>
          <FeatureTitle>
            📊 Мониторинг
          </FeatureTitle>
          <FeatureDescription>
            Отслеживайте статус доставки сообщений, статистику кампаний 
            и детальные логи по каждому получателю.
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
            <TelegramTemplateManager />
          ) : (
            <TelegramCampaignManager />
          )}
        </TabContent>
      </TabContainer>
    </PageContainer>
  );
};

export default TelegramCampaignsPage;
