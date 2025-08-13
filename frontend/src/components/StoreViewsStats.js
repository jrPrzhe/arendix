import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { sellerAPI } from '../utils/api';

const StatsCard = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 25px;
  border-radius: 12px;
  text-align: center;
  position: relative;
`;

const StatNumber = styled.div`
  font-size: 2.5rem;
  font-weight: bold;
  margin-bottom: 10px;
`;

const StatLabel = styled.div`
  font-size: 1rem;
  opacity: 0.9;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
`;

const InfoIcon = styled.div`
  position: absolute;
  top: 10px;
  right: 10px;
  width: 20px;
  height: 20px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 12px;
  font-weight: bold;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: scale(1.1);
  }
`;

const Tooltip = styled.div`
  position: absolute;
  top: 100%;
  right: 0;
  background: #2c3e50;
  color: white;
  padding: 15px;
  border-radius: 8px;
  font-size: 0.875rem;
  line-height: 1.4;
  width: 280px;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  margin-top: 10px;

  &::before {
    content: '';
    position: absolute;
    top: -8px;
    right: 20px;
    width: 0;
    height: 0;
    border-left: 8px solid transparent;
    border-right: 8px solid transparent;
    border-bottom: 8px solid #2c3e50;
  }
`;

const TooltipTitle = styled.div`
  font-weight: 600;
  margin-bottom: 10px;
  color: #ecf0f1;
`;

const TooltipRow = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const TooltipLabel = styled.span`
  color: #bdc3c7;
`;

const TooltipValue = styled.span`
  color: #ecf0f1;
  font-weight: 500;
`;

const StoreViewsStats = ({ sellerId, theme = 'light' }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    if (sellerId) {
      loadStoreViewsStats();
    }
  }, [sellerId]);

  const loadStoreViewsStats = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Получаем статистику продавца, которая теперь включает полную статистику просмотров
      const response = await sellerAPI.getStats();
      if (response.data.success) {
        setStats(response.data.stats);
      } else {
        throw new Error(response.data.error || 'Ошибка загрузки статистики');
      }
    } catch (error) {
      console.error('Ошибка загрузки статистики просмотров магазина:', error);
      setError('Ошибка загрузки статистики');
    } finally {
      setLoading(false);
    }
  };

  const totalViews = stats ? (stats.total_views || 0) : 0;

  if (loading) {
    return (
      <StatsCard>
        <StatNumber>...</StatNumber>
        <StatLabel>Просмотры магазина</StatLabel>
      </StatsCard>
    );
  }

  if (error) {
    return (
      <StatsCard>
        <StatNumber>0</StatNumber>
        <StatLabel>Просмотры магазина</StatLabel>
        <div style={{ fontSize: '0.8rem', opacity: 0.7, marginTop: '5px' }}>
          Ошибка загрузки
        </div>
      </StatsCard>
    );
  }

  return (
    <StatsCard>
      <InfoIcon 
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        title="Информация о просмотрах"
      >
        !
      </InfoIcon>
      
      <StatNumber>{totalViews.toLocaleString()}</StatNumber>
      <StatLabel>Просмотры магазина</StatLabel>
      
      {showTooltip && (
        <Tooltip>
          <TooltipTitle>Детальная статистика просмотров</TooltipTitle>
          
          <TooltipRow>
            <TooltipLabel>Всего просмотров:</TooltipLabel>
            <TooltipValue>{stats?.total_views?.toLocaleString() || 0}</TooltipValue>
          </TooltipRow>
          
          <TooltipRow>
            <TooltipLabel>Уникальных посетителей:</TooltipLabel>
            <TooltipValue>{stats?.unique_views?.toLocaleString() || 0}</TooltipValue>
          </TooltipRow>
          
          <TooltipRow>
            <TooltipLabel>Просмотры магазина:</TooltipLabel>
            <TooltipValue>В разработке</TooltipValue>
          </TooltipRow>
          
          <TooltipRow>
            <TooltipLabel>Просмотры товаров:</TooltipLabel>
            <TooltipValue>В разработке</TooltipValue>
          </TooltipRow>
          
          <TooltipRow>
            <TooltipLabel>За сегодня:</TooltipLabel>
            <TooltipValue>{stats?.today_views?.toLocaleString() || 0}</TooltipValue>
          </TooltipRow>
          
          <TooltipRow>
            <TooltipLabel>За неделю:</TooltipLabel>
            <TooltipValue>{stats?.week_views?.toLocaleString() || 0}</TooltipValue>
          </TooltipRow>
          
          <TooltipRow>
            <TooltipLabel>За месяц:</TooltipLabel>
            <TooltipValue>{stats?.month_views?.toLocaleString() || 0}</TooltipValue>
          </TooltipRow>
        </Tooltip>
      )}
    </StatsCard>
  );
};

export default StoreViewsStats;
