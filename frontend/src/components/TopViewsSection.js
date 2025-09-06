import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { TrendingUp, Eye, Star, MapPin, Calendar } from 'react-feather';
import ViewsCounter from './ViewsCounter';
import VerificationBadge from './VerificationBadge';

const TopViewsContainer = styled.div`
  background: ${props => props.theme === 'dark' ? '#1a202c' : '#ffffff'};
  border: 1px solid ${props => props.theme === 'dark' ? '#2d3748' : '#e2e8f0'};
  border-radius: 12px;
  padding: 24px;
  margin: 20px 0;
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const SectionTitle = styled.h3`
  font-size: 20px;
  font-weight: 600;
  color: ${props => props.theme === 'dark' ? '#e2e8f0' : '#2d3748'};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const PeriodSelector = styled.div`
  display: flex;
  gap: 8px;
`;

const PeriodButton = styled.button`
  padding: 8px 16px;
  border: 1px solid ${props => props.active 
    ? (props.theme === 'dark' ? '#63b3ed' : '#3182ce')
    : (props.theme === 'dark' ? '#4a5568' : '#e2e8f0')
  };
  border-radius: 6px;
  background: ${props => props.active 
    ? (props.theme === 'dark' ? '#63b3ed' : '#3182ce')
    : 'transparent'
  };
  color: ${props => props.active 
    ? '#ffffff'
    : (props.theme === 'dark' ? '#e2e8f0' : '#4a5568')
  };
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;

  &:hover {
    background: ${props => props.active 
      ? (props.theme === 'dark' ? '#63b3ed' : '#3182ce')
      : (props.theme === 'dark' ? '#2d3748' : '#f7fafc')
    };
  }
`;

const TabsContainer = styled.div`
  display: flex;
  border-bottom: 1px solid ${props => props.theme === 'dark' ? '#2d3748' : '#e2e8f0'};
  margin-bottom: 20px;
`;

const Tab = styled.button`
  padding: 12px 24px;
  border: none;
  background: transparent;
  color: ${props => props.active 
    ? (props.theme === 'dark' ? '#63b3ed' : '#3182ce')
    : (props.theme === 'dark' ? '#a0aec0' : '#718096')
  };
  cursor: pointer;
  border-bottom: 2px solid ${props => props.active 
    ? (props.theme === 'dark' ? '#63b3ed' : '#3182ce')
    : 'transparent'
  };
  transition: all 0.2s ease;
  font-weight: ${props => props.active ? '600' : '400'};

  &:hover {
    color: ${props => props.active 
      ? (props.theme === 'dark' ? '#63b3ed' : '#3182ce')
      : (props.theme === 'dark' ? '#e2e8f0' : '#2d3748')
    };
  }
`;

const ItemsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
`;

const ItemCard = styled.div`
  background: ${props => props.theme === 'dark' ? '#2d3748' : '#f7fafc'};
  border: 1px solid ${props => props.theme === 'dark' ? '#4a5568' : '#e2e8f0'};
  border-radius: 8px;
  padding: 16px;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    border-color: ${props => props.theme === 'dark' ? '#63b3ed' : '#3182ce'};
  }
`;

const ItemHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
`;

const ItemTitle = styled.h4`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme === 'dark' ? '#e2e8f0' : '#2d3748'};
  margin: 0;
  flex: 1;
  margin-right: 12px;
`;

const ViewsBadge = styled.div`
  background: ${props => props.theme === 'dark' ? '#63b3ed' : '#3182ce'};
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
`;

const ItemDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const DetailRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
`;

const DetailLabel = styled.span`
  color: ${props => props.theme === 'dark' ? '#a0aec0' : '#718096'};
  display: flex;
  align-items: center;
  gap: 4px;
`;

const DetailValue = styled.span`
  color: ${props => props.theme === 'dark' ? '#e2e8f0' : '#2d3748'};
  font-weight: 500;
`;

const Price = styled.div`
  font-size: 18px;
  font-weight: 700;
  color: ${props => props.theme === 'dark' ? '#48bb78' : '#38a169'};
`;

const Rating = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  color: ${props => props.theme === 'dark' ? '#f6ad55' : '#d69e2e'};
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
  color: ${props => props.theme === 'dark' ? '#a0aec0' : '#718096'};
`;

const ErrorMessage = styled.div`
  color: #e53e3e;
  text-align: center;
  padding: 20px;
  background: #fed7d7;
  border-radius: 8px;
  margin: 20px 0;
`;

const TopViewsSection = ({ theme = 'light', className = '' }) => {
  const [activeTab, setActiveTab] = useState('products');
  const [period, setPeriod] = useState('month');
  const [products, setProducts] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const periods = [
    { key: 'today', label: 'Сегодня' },
    { key: 'week', label: 'Неделя' },
    { key: 'month', label: 'Месяц' }
  ];

  // Загрузка топ товаров
  const loadTopProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/views/top/products?period=${period}&limit=6`);
      if (response.ok) {
        const data = await response.json();
        setProducts(data.products);
      } else {
        throw new Error('Failed to load top products');
      }
    } catch (error) {
      console.error('Error loading top products:', error);
      setError('Ошибка загрузки топ товаров');
    } finally {
      setLoading(false);
    }
  };

  // Загрузка топ магазинов
  const loadTopSellers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/views/top/sellers?period=${period}&limit=6`);
      if (response.ok) {
        const data = await response.json();
        setSellers(data.sellers);
      } else {
        throw new Error('Failed to load top sellers');
      }
    } catch (error) {
      console.error('Error loading top sellers:', error);
      setError('Ошибка загрузки топ магазинов');
    } finally {
      setLoading(false);
    }
  };

  // Загрузка данных при изменении периода или вкладки
  useEffect(() => {
    if (activeTab === 'products') {
      loadTopProducts();
    } else {
      loadTopSellers();
    }
  }, [period, activeTab]);

  // Обработчик изменения периода
  const handlePeriodChange = (newPeriod) => {
    setPeriod(newPeriod);
  };

  // Обработчик изменения вкладки
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setError(null);
  };

  // Форматирование цены
  const formatPrice = (price) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0
    }).format(price);
  };

  // Форматирование рейтинга
  const formatRating = (rating) => {
    return rating ? rating.toFixed(1) : '0.0';
  };

  if (loading) {
    return (
      <TopViewsContainer theme={theme} className={className}>
        <LoadingSpinner theme={theme}>
          <Calendar size={20} />
          <span style={{ marginLeft: '8px' }}>Загрузка топ по просмотрам...</span>
        </LoadingSpinner>
      </TopViewsContainer>
    );
  }

  return (
    <TopViewsContainer theme={theme} className={className}>
      <SectionHeader>
        <SectionTitle theme={theme}>
          <TrendingUp size={24} />
          Топ по просмотрам
        </SectionTitle>
        <PeriodSelector>
          {periods.map(({ key, label }) => (
            <PeriodButton
              key={key}
              active={period === key}
              theme={theme}
              onClick={() => handlePeriodChange(key)}
            >
              {label}
            </PeriodButton>
          ))}
        </PeriodSelector>
      </SectionHeader>

      <TabsContainer theme={theme}>
        <Tab
          active={activeTab === 'products'}
          theme={theme}
          onClick={() => handleTabChange('products')}
        >
          Товары
        </Tab>
        <Tab
          active={activeTab === 'sellers'}
          theme={theme}
          onClick={() => handleTabChange('sellers')}
        >
          Магазины
        </Tab>
      </TabsContainer>

      {error && (
        <ErrorMessage>
          {error}
        </ErrorMessage>
      )}

      {activeTab === 'products' && (
        <ItemsGrid>
          {products.map((product) => (
            <ItemCard key={product.id} theme={theme}>
              <ItemHeader>
                <ItemTitle theme={theme}>{product.title}</ItemTitle>
                <ViewsBadge theme={theme}>
                  <Eye size={12} />
                  {product.period_views}
                </ViewsBadge>
              </ItemHeader>
              
              <ItemDetails>
                <DetailRow>
                  <DetailLabel theme={theme}>
                    <MapPin size={14} />
                    Продавец
                  </DetailLabel>
                  <DetailValue theme={theme}>{product.seller_name}</DetailValue>
                </DetailRow>
                
                <DetailRow>
                  <DetailLabel theme={theme}>
                    <MapPin size={14} />
                    Город
                  </DetailLabel>
                  <DetailValue theme={theme}>{product.seller_city || 'Не указан'}</DetailValue>
                </DetailRow>
                
                <DetailRow>
                  <DetailLabel theme={theme}>
                    <Star size={14} />
                    Рейтинг
                  </DetailLabel>
                  <Rating theme={theme}>
                    <Star size={14} />
                    {formatRating(product.rating)}
                  </Rating>
                </DetailRow>
                
                <DetailRow>
                  <DetailLabel theme={theme}>
                    <Eye size={14} />
                    Всего просмотров
                  </DetailLabel>
                  <DetailValue theme={theme}>{product.views_count}</DetailValue>
                </DetailRow>
                
                <Price theme={theme}>
                  {formatPrice(product.price_per_day)} / день
                </Price>
              </ItemDetails>
            </ItemCard>
          ))}
        </ItemsGrid>
      )}

      {activeTab === 'sellers' && (
        <ItemsGrid>
          {sellers.map((seller) => (
            <ItemCard key={seller.id} theme={theme}>
              <ItemHeader>
                <ItemTitle theme={theme}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {seller.store_name || `${seller.first_name} ${seller.last_name}`}
                    {seller.store_verified && (
                      <VerificationBadge status="verified" showText={false} />
                    )}
                  </div>
                </ItemTitle>
                <ViewsBadge theme={theme}>
                  <Eye size={12} />
                  {seller.period_views}
                </ViewsBadge>
              </ItemHeader>
              
              <ItemDetails>
                <DetailRow>
                  <DetailLabel theme={theme}>
                    <MapPin size={14} />
                    Город
                  </DetailLabel>
                  <DetailValue theme={theme}>{seller.city || 'Не указан'}</DetailValue>
                </DetailRow>
                
                <DetailRow>
                  <DetailLabel theme={theme}>
                    <Star size={14} />
                    Рейтинг
                  </DetailLabel>
                  <Rating theme={theme}>
                    <Star size={14} />
                    {formatRating(seller.rating)}
                  </Rating>
                </DetailRow>
                
                <DetailRow>
                  <DetailLabel theme={theme}>
                    <TrendingUp size={14} />
                    Товаров
                  </DetailLabel>
                  <DetailValue theme={theme}>{seller.products_count}</DetailValue>
                </DetailRow>
              </ItemDetails>
            </ItemCard>
          ))}
        </ItemsGrid>
      )}

      {!loading && !error && (
        <div style={{ 
          textAlign: 'center', 
          marginTop: '20px',
          color: theme === 'dark' ? '#a0aec0' : '#718096',
          fontSize: '14px'
        }}>
          Показаны топ {activeTab === 'products' ? 'товары' : 'магазины'} за {period === 'today' ? 'сегодня' : period === 'week' ? 'неделю' : 'месяц'}
        </div>
      )}
    </TopViewsContainer>
  );
};

export default TopViewsSection;
