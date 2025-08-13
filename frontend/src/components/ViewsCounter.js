import React, { useState, useEffect } from 'react';
import { Eye, TrendingUp, Users, Calendar } from 'react-feather';
import styled from 'styled-components';

const ViewsCounterContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: ${props => props.theme === 'dark' ? '#2d3748' : '#f7fafc'};
  border: 1px solid ${props => props.theme === 'dark' ? '#4a5568' : '#e2e8f0'};
  border-radius: 8px;
  font-size: 14px;
  color: ${props => props.theme === 'dark' ? '#e2e8f0' : '#4a5568'};
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme === 'dark' ? '#4a5568' : '#edf2f7'};
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
`;

const ViewsIcon = styled(Eye)`
  width: 16px;
  height: 16px;
  color: ${props => props.theme === 'dark' ? '#63b3ed' : '#3182ce'};
`;

const ViewsNumber = styled.span`
  font-weight: 600;
  color: ${props => props.theme === 'dark' ? '#63b3ed' : '#3182ce'};
`;

const ViewsLabel = styled.span`
  color: ${props => props.theme === 'dark' ? '#a0aec0' : '#718096'};
`;

const ViewsTooltip = styled.div`
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  background: ${props => props.theme === 'dark' ? '#1a202c' : '#ffffff'};
  border: 1px solid ${props => props.theme === 'dark' ? '#4a5568' : '#e2e8f0'};
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  min-width: 200px;
  opacity: 0;
  visibility: hidden;
  transition: all 0.2s ease;
  pointer-events: none;

  ${ViewsCounterContainer}:hover & {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
  }

  &::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 6px solid transparent;
    border-top-color: ${props => props.theme === 'dark' ? '#1a202c' : '#ffffff'};
  }
`;

const TooltipRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 12px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const TooltipLabel = styled.span`
  color: ${props => props.theme === 'dark' ? '#a0aec0' : '#718096'};
  display: flex;
  align-items: center;
  gap: 4px;
`;

const TooltipValue = styled.span`
  font-weight: 600;
  color: ${props => props.theme === 'dark' ? '#e2e8f0' : '#2d3748'};
`;

const ViewsCounter = ({ 
  type, // 'product' или 'seller'
  id, 
  initialViews = 0,
  showTooltip = true,
  size = 'medium',
  theme = 'light',
  className = ''
}) => {
  const [views, setViews] = useState(initialViews);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Определяем размеры компонента
  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return { fontSize: '12px', padding: '6px 8px', gap: '6px' };
      case 'large':
        return { fontSize: '16px', padding: '12px 16px', gap: '10px' };
      default:
        return { fontSize: '14px', padding: '8px 12px', gap: '8px' };
    }
  };

  const sizeStyles = getSizeStyles();

  // Функция для добавления просмотра
  const addView = async () => {
    try {
      setLoading(true);
      setError(null);

      const endpoint = type === 'product' 
        ? `/api/views/products/${id}/view`
        : `/api/views/sellers/${id}/view`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        setViews(data.stats.unique_views);
        setStats(data.stats);
      } else {
        const errorData = await response.json();
        if (response.status === 429) {
          // Лимит превышен - не показываем ошибку пользователю
          console.log('View limit exceeded:', errorData.message);
        } else {
          setError(errorData.error);
        }
      }
    } catch (error) {
      console.error('Error adding view:', error);
      setError('Failed to add view');
    } finally {
      setLoading(false);
    }
  };

  // Функция для загрузки статистики
  const loadStats = async () => {
    try {
      const endpoint = type === 'product' 
        ? `http://localhost:3001/api/views/products/${id}/views/stats`
        : `http://localhost:3001/api/views/sellers/${id}/views/stats`;

      const response = await fetch(endpoint);
      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
        setViews(data.stats.unique_views);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  // Добавляем просмотр при монтировании компонента
  useEffect(() => {
    if (id) {
      addView();
    }
  }, [id]);

  // Загружаем статистику при изменении ID
  useEffect(() => {
    if (id) {
      loadStats();
    }
  }, [id]);

  // Форматирование числа просмотров
  const formatViews = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  // Обработчик клика для принудительного обновления
  const handleClick = () => {
    if (!loading) {
      loadStats();
    }
  };

  return (
    <ViewsCounterContainer 
      theme={theme}
      style={sizeStyles}
      className={className}
      onClick={handleClick}
      title={loading ? 'Loading...' : 'Click to refresh'}
    >
      <ViewsIcon theme={theme} />
      <ViewsNumber>{formatViews(views)}</ViewsNumber>
      <ViewsLabel>просмотров</ViewsLabel>

      {showTooltip && stats && (
        <ViewsTooltip theme={theme}>
          <TooltipRow>
            <TooltipLabel>
              <Eye size={12} />
              Всего просмотров
            </TooltipLabel>
            <TooltipValue>{stats.total_views}</TooltipValue>
          </TooltipRow>
          <TooltipRow>
            <TooltipLabel>
              <Users size={12} />
              Уникальных посетителей
            </TooltipLabel>
            <TooltipValue>{stats.unique_views}</TooltipValue>
          </TooltipRow>
          <TooltipRow>
            <TooltipLabel>
              <Calendar size={12} />
              Сегодня
            </TooltipLabel>
            <TooltipValue>{stats.today_views}</TooltipValue>
          </TooltipRow>
          <TooltipRow>
            <TooltipLabel>
              <TrendingUp size={12} />
              За неделю
            </TooltipLabel>
            <TooltipValue>{stats.week_views}</TooltipValue>
          </TooltipRow>
          <TooltipRow>
            <TooltipLabel>
              <TrendingUp size={12} />
              За месяц
            </TooltipLabel>
            <TooltipValue>{stats.month_views}</TooltipValue>
          </TooltipRow>
        </ViewsTooltip>
      )}

      {error && (
        <div style={{ 
          color: '#e53e3e', 
          fontSize: '12px', 
          marginTop: '4px' 
        }}>
          {error}
        </div>
      )}
    </ViewsCounterContainer>
  );
};

export default ViewsCounter;
