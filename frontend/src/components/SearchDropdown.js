import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FaSearch, FaStore, FaBox, FaTimes } from 'react-icons/fa';
import { searchAPI } from '../utils/api';
import { getProductImageUrl } from '../utils/imageUtils';

const SearchDropdownContainer = styled(motion.div)`
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: var(--bg-card);
  border: 1px solid var(--border-primary);
  border-radius: 8px;
  box-shadow: var(--shadow-lg);
  z-index: 1001;
  margin-top: 0.5rem;
  max-height: 400px;
  overflow-y: auto;
`;

const SearchSection = styled.div`
  padding: 1rem;
  border-bottom: 1px solid var(--border-secondary);

  &:last-child {
    border-bottom: none;
  }
`;

const SectionTitle = styled.h4`
  margin: 0 0 0.75rem 0;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

const SearchResultItem = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 6px;
  text-decoration: none;
  color: var(--text-primary);
  transition: all 0.2s ease;

  &:hover {
    background: var(--bg-secondary);
    color: var(--accent-primary);
  }
`;

const ProductImage = styled.div`
  width: 50px;
  height: 50px;
  border-radius: 8px;
  background: var(--bg-secondary);
  flex-shrink: 0;
  overflow: hidden;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .placeholder {
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 1rem;
    font-weight: bold;
  }
`;

const SellerAvatar = styled.div`
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: var(--bg-secondary);
  flex-shrink: 0;
  overflow: hidden;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .placeholder {
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 1rem;
    font-weight: bold;
  }
`;

const ResultInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const ResultTitle = styled.div`
  font-weight: 600;
  margin-bottom: 0.25rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ResultSubtitle = styled.div`
  font-size: 0.875rem;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ResultPrice = styled.div`
  font-weight: 600;
  color: var(--accent-primary);
  font-size: 0.875rem;
`;

const ResultRating = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: var(--text-secondary);
`;

const AllResultsLink = styled(Link)`
  display: block;
  padding: 1rem;
  text-align: center;
  background: var(--bg-secondary);
  color: var(--accent-primary);
  text-decoration: none;
  font-weight: 600;
  border-radius: 0 0 8px 8px;
  transition: all 0.2s ease;

  &:hover {
    background: var(--accent-primary);
    color: var(--text-inverse);
  }
`;

const NoResults = styled.div`
  padding: 2rem;
  text-align: center;
  color: var(--text-secondary);
`;

const LoadingSpinner = styled.div`
  padding: 2rem;
  text-align: center;
  color: var(--text-secondary);
`;

const SearchDropdown = ({ 
  searchQuery, 
  isVisible, 
  onClose, 
  onResultClick 
}) => {
  const [searchResults, setSearchResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!isVisible || !searchQuery || searchQuery.trim().length < 2) {
      setSearchResults(null);
      return;
    }

    const searchTimeout = setTimeout(async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const response = await searchAPI.search(searchQuery.trim(), 6);
        if (response.data.success) {
          setSearchResults(response.data);
        } else {
          setError('Ошибка поиска');
        }
      } catch (err) {
        console.error('Ошибка поиска:', err);
        setError('Ошибка соединения');
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(searchTimeout);
  }, [searchQuery, isVisible]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    };

    if (isVisible) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isVisible, onClose]);

  const handleResultClick = () => {
    onResultClick();
    onClose();
  };

  if (!isVisible || !searchQuery || searchQuery.trim().length < 2) {
    return null;
  }

  return (
    <AnimatePresence>
      <SearchDropdownContainer
        ref={dropdownRef}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
      >
        {isLoading && (
          <LoadingSpinner>
            🔍 Поиск...
          </LoadingSpinner>
        )}

        {error && (
          <NoResults>
            ❌ {error}
          </NoResults>
        )}

        {!isLoading && !error && searchResults && (
          <>
            {searchResults.products.length > 0 && (
              <SearchSection>
                <SectionTitle>
                  <FaBox style={{ marginRight: '0.5rem' }} />
                  Товары
                </SectionTitle>
                {searchResults.products.map((product) => (
                  <SearchResultItem
                    key={product.id}
                    to={`/product/${product.id}`}
                    onClick={handleResultClick}
                  >
                    <ProductImage>
                      {product.main_image ? (
                        <img
                          src={getProductImageUrl(product.main_image)}
                          alt={product.title}
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div 
                        className="placeholder"
                        style={{ 
                          display: product.main_image ? 'none' : 'flex'
                        }}
                      >
                        🖼️
                      </div>
                    </ProductImage>
                    <ResultInfo>
                      <ResultTitle>{product.title}</ResultTitle>
                      <ResultSubtitle>
                        {product.category_name} • {product.pickup_city}
                      </ResultSubtitle>
                    </ResultInfo>
                    <div>
                      <ResultPrice>
                        {new Intl.NumberFormat('ru-RU', {
                          style: 'currency',
                          currency: 'RUB',
                          minimumFractionDigits: 0,
                        }).format(product.price_per_day)}/день
                      </ResultPrice>
                      {product.rating && (
                        <ResultRating>
                          ⭐ {product.rating}
                        </ResultRating>
                      )}
                    </div>
                  </SearchResultItem>
                ))}
              </SearchSection>
            )}

            {searchResults.sellers.length > 0 && (
              <SearchSection>
                <SectionTitle>
                  <FaStore style={{ marginRight: '0.5rem' }} />
                  Магазины
                </SectionTitle>
                {searchResults.sellers.map((seller) => (
                  <SearchResultItem
                    key={seller.id}
                    to={`/seller/${seller.id}`}
                    onClick={handleResultClick}
                  >
                    <SellerAvatar>
                      {seller.avatar_url ? (
                        <img
                          src={getProductImageUrl(seller.avatar_url)}
                          alt={seller.name}
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div 
                        className="placeholder"
                        style={{ 
                          display: seller.avatar_url ? 'none' : 'flex'
                        }}
                      >
                        👤
                      </div>
                    </SellerAvatar>
                    <ResultInfo>
                      <ResultTitle>{seller.name}</ResultTitle>
                      <ResultSubtitle>
                        {seller.city} • {seller.products_count} товаров
                      </ResultSubtitle>
                    </ResultInfo>
                    {seller.rating && (
                      <ResultRating>
                        ⭐ {seller.rating}
                      </ResultRating>
                    )}
                  </SearchResultItem>
                ))}
              </SearchSection>
            )}

            {searchResults.products.length === 0 && searchResults.sellers.length === 0 && (
              <NoResults>
                🔍 По вашему запросу ничего не найдено
              </NoResults>
            )}

            {(searchResults.products.length > 0 || searchResults.sellers.length > 0) && (
              <AllResultsLink
                to={`/search?q=${encodeURIComponent(searchQuery.trim())}`}
                onClick={handleResultClick}
              >
                Все результаты
              </AllResultsLink>
            )}
          </>
        )}
      </SearchDropdownContainer>
    </AnimatePresence>
  );
};

export default SearchDropdown;
