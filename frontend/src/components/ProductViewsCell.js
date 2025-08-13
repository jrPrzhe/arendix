import React, { useState, useEffect } from 'react';
import styled from 'styled-components';

const ViewsCell = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  color: #495057;
`;

const ViewsCount = styled.span`
  font-size: 0.9rem;
  color: #6c757d;
`;

const RefreshButton = styled.button`
  background: none;
  border: none;
  color: #6c757d;
  cursor: pointer;
  padding: 2px;
  border-radius: 4px;
  transition: all 0.2s ease;
  font-size: 12px;

  &:hover {
    color: #495057;
    background: #f8f9fa;
  }

  &:disabled {
    color: #adb5bd;
    cursor: not-allowed;
  }
`;

const LoadingSpinner = styled.div`
  width: 12px;
  height: 12px;
  border: 2px solid #f3f3f3;
  border-top: 2px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const ProductViewsCell = ({ productId, initialViews = 0, size = 'small' }) => {
  const [views, setViews] = useState(initialViews);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setViews(initialViews);
  }, [initialViews]);

  const refreshViews = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await fetch(`http://localhost:3001/api/views/products/${productId}/views/stats`);
      if (!response.ok) {
        throw new Error('Ошибка загрузки статистики просмотров');
      }
      
      const data = await response.json();
      if (data.success) {
        setViews(data.stats.total_views || 0);
      } else {
        throw new Error(data.error || 'Ошибка загрузки статистики');
      }
    } catch (error) {
      console.error('Ошибка загрузки просмотров товара:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatViews = (count) => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    } else if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  return (
    <ViewsCell>
      <ViewsCount>
        {error ? 'Ошибка' : formatViews(views)}
      </ViewsCount>
      
      <RefreshButton 
        onClick={refreshViews} 
        disabled={loading}
        title="Обновить количество просмотров"
      >
        {loading ? <LoadingSpinner /> : '🔄'}
      </RefreshButton>
    </ViewsCell>
  );
};

export default ProductViewsCell;
