import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FaHeart, FaShoppingCart, FaTrash, FaMapMarkerAlt, FaSpinner } from 'react-icons/fa';
import { useCart } from '../utils/cartContext';
import { getProductImageUrl } from '../utils/imageUtils';
import { useAuth } from '../utils/authContext';
import { favoritesAPI } from '../utils/api';

const FavoritesContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const FavoritesHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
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

const FavoritesTitle = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
`;

const ProductCard = styled(motion.div)`
  background: white;
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  cursor: pointer;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  }
`;

const ProductImage = styled.div`
  height: 200px;
  background: linear-gradient(45deg, #f3f4f6, #e5e7eb);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  font-size: 3rem;
`;

const ProductInfo = styled.div`
  padding: 1.5rem;
`;

const ProductTitle = styled.h3`
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #1f2937;
`;

const ProductPrice = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
  color: #2563eb;
  margin-bottom: 0.5rem;
`;

const ProductLocation = styled.div`
  color: #6b7280;
  font-size: 0.9rem;
  margin-bottom: 1rem;
`;

const ProductActions = styled.div`
  display: flex;
  gap: 0.5rem;
  justify-content: space-between;
  align-items: center;
`;

const ActionButton = styled.button`
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  &.primary {
    background: #10b981;
    color: white;
    
    &:hover {
      background: #059669;
    }
  }
  
  &.secondary {
    background: #f3f4f6;
    color: #374151;
    
    &:hover {
      background: #e5e7eb;
    }
  }
  
  &.danger {
    background: #ef4444;
    color: white;
    
    &:hover {
      background: #dc2626;
    }
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: #6b7280;
`;

const EmptyStateIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 1rem;
`;

const EmptyStateTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
`;

const EmptyStateText = styled.p`
  margin-bottom: 2rem;
`;

const BrowseButton = styled.button`
  padding: 1rem 2rem;
  background: #10b981;
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #059669;
    transform: translateY(-2px);
  }
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 4rem 2rem;
  color: #6b7280;
  font-size: 1.2rem;
  gap: 0.5rem;
`;

const ErrorMessage = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: #ef4444;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 10px;
  margin: 2rem 0;
`;

function FavoritesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Загрузка избранного при монтировании компонента
  useEffect(() => {
    if (user) {
      loadFavorites();
    }
  }, [user]);

  const loadFavorites = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await favoritesAPI.getFavorites();
      
      if (response.data.success) {
        setFavorites(response.data.favorites);
      } else {
        setError('Ошибка загрузки избранного: ' + response.data.error);
      }
    } catch (error) {
      console.error('Ошибка загрузки избранного:', error);
      setError('Не удалось загрузить избранное');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product) => {
    // TODO: Добавить в корзину
    console.log('Добавление в корзину:', product);
  };

  const handleRemoveFromFavorites = async (productId) => {
    try {
      await favoritesAPI.removeFromFavorites(productId);
      setFavorites(prev => prev.filter(item => item.product_id !== productId));
      console.log('Товар удален из избранного');
    } catch (error) {
      console.error('Ошибка удаления из избранного:', error);
      alert('Не удалось удалить товар из избранного');
    }
  };

  if (!user) {
    return (
      <FavoritesContainer>
        <LoadingSpinner>
          <FaSpinner style={{ animation: 'spin 1s linear infinite' }} />
          Требуется авторизация
        </LoadingSpinner>
      </FavoritesContainer>
    );
  }

  if (loading) {
    return (
      <FavoritesContainer>
        <LoadingSpinner>
          <FaSpinner style={{ animation: 'spin 1s linear infinite' }} />
          Загрузка избранного...
        </LoadingSpinner>
      </FavoritesContainer>
    );
  }

  return (
    <FavoritesContainer>
      <FavoritesHeader>
        <BackButton onClick={() => navigate('/')}>
          <FaMapMarkerAlt />
          Назад
        </BackButton>
        <FavoritesTitle>Избранное ({favorites.length})</FavoritesTitle>
      </FavoritesHeader>

      {error && (
        <ErrorMessage>
          <h3>Ошибка загрузки</h3>
          <p>{error}</p>
          <button 
            onClick={loadFavorites}
            style={{
              marginTop: '1rem',
              padding: '0.5rem 1rem',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            Попробовать снова
          </button>
        </ErrorMessage>
      )}

      {!error && favorites.length > 0 ? (
        <ProductsGrid>
          {favorites.map((product) => (
            <ProductCard
              key={product.favorite_id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(`/product/${product.product_id}`)}
            >
              <ProductImage>
                {product.main_image ? (
                  <img 
                    src={getProductImageUrl(product.main_image)} 
                    alt={product.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      console.error('Ошибка загрузки изображения:', e.target.src);
                      e.target.style.display = 'none';
                    }}
                  />
                ) : (
                  '🖼️'
                )}
              </ProductImage>
              
              <ProductInfo>
                <ProductTitle>{product.title}</ProductTitle>
                <ProductPrice>{product.price_per_day} ₽/день</ProductPrice>
                <ProductLocation>
                  📍 {product.seller_city || product.seller_name || 'Не указан'}
                </ProductLocation>
                
                {product.category_name && (
                  <div style={{ 
                    fontSize: '0.8rem', 
                    color: '#6b7280', 
                    marginBottom: '0.5rem',
                    background: '#f3f4f6',
                    padding: '0.2rem 0.5rem',
                    borderRadius: '4px',
                    display: 'inline-block'
                  }}>
                    {product.category_name}
                  </div>
                )}
                
                <ProductActions>
                  <ActionButton
                    className="danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveFromFavorites(product.product_id);
                    }}
                  >
                    <FaTrash />
                    Удалить
                  </ActionButton>
                </ProductActions>
              </ProductInfo>
            </ProductCard>
          ))}
        </ProductsGrid>
      ) : (
        <EmptyState>
          <EmptyStateIcon>💔</EmptyStateIcon>
          <EmptyStateTitle>Избранное пусто</EmptyStateTitle>
          <EmptyStateText>
            Добавьте товары в избранное, чтобы быстро найти их позже
          </EmptyStateText>
          <BrowseButton onClick={() => navigate('/')}>
            Перейти к товарам
          </BrowseButton>
        </EmptyState>
      )}
    </FavoritesContainer>
  );
}

export default FavoritesPage; 