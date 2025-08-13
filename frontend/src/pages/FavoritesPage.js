import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FaHeart, FaShoppingCart, FaTrash, FaArrowLeft } from 'react-icons/fa';
import { useAuth } from '../utils/authContext';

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

// Моковые данные избранного (в реальном приложении будут загружаться с сервера)
const mockFavorites = [
  {
    id: 1,
    productId: '04687cbb-8c0f-4847-b329-f26cfd6711a6',
    title: 'Тестовый товар для аренды',
    price_per_day: 1000,
    pickup_address: 'Москва, ул. Тестовая, 1',
    images: []
  }
];

function FavoritesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [favorites, setFavorites] = useState(mockFavorites);

  const handleAddToCart = (product) => {
    // TODO: Добавить в корзину
    console.log('Добавление в корзину:', product);
  };

  const handleRemoveFromFavorites = (productId) => {
    setFavorites(prev => prev.filter(item => item.productId !== productId));
  };

  if (!user) {
    return <div>Загрузка...</div>;
  }

  return (
    <FavoritesContainer>
      <FavoritesHeader>
        <BackButton onClick={() => navigate('/')}>
          <FaArrowLeft />
          Назад
        </BackButton>
        <FavoritesTitle>Избранное ({favorites.length})</FavoritesTitle>
      </FavoritesHeader>

      {favorites.length > 0 ? (
        <ProductsGrid>
          {favorites.map((product) => (
            <ProductCard
              key={product.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(`/product/${product.productId}`)}
            >
              <ProductImage>
                {product.images && product.images.length > 0 ? (
                  <img 
                    src={product.images[0].image_url} 
                    alt={product.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  '🖼️'
                )}
              </ProductImage>
              
              <ProductInfo>
                <ProductTitle>{product.title}</ProductTitle>
                <ProductPrice>{product.price_per_day} ₽/день</ProductPrice>
                <ProductLocation>
                  📍 {product.pickup_address || 'Адрес не указан'}
                </ProductLocation>
                
                <ProductActions>
                  <ActionButton
                    className="primary"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToCart(product);
                    }}
                  >
                    <FaShoppingCart />
                    В корзину
                  </ActionButton>
                  
                  <ActionButton
                    className="danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveFromFavorites(product.productId);
                    }}
                  >
                    <FaTrash />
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