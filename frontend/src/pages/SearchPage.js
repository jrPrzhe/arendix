import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FaSearch, FaBox, FaStore, FaFilter, FaSort, FaMapMarkerAlt, FaStar } from 'react-icons/fa';
import { searchAPI } from '../utils/api';
import { getProductImageUrl } from '../utils/imageUtils';

const SearchPageContainer = styled.div`
  min-height: 100vh;
  background: var(--bg-primary);
  padding-top: 100px;
`;

const SearchHeader = styled.div`
  background: var(--bg-card);
  padding: 2rem;
  margin-bottom: 2rem;
  border-bottom: 1px solid var(--border-primary);
`;

const SearchTitle = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
`;

const SearchSubtitle = styled.p`
  color: var(--text-secondary);
  font-size: 1.1rem;
`;

const SearchInputContainer = styled.div`
  max-width: 600px;
  margin: 2rem auto 0;
  position: relative;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 1rem 1rem 1rem 3rem;
  border: 2px solid var(--border-primary);
  border-radius: 25px;
  font-size: 1.1rem;
  background: var(--bg-card);
  color: var(--text-primary);
  transition: all 0.3s ease;

  &:focus {
    outline: none;
    border-color: var(--accent-primary);
    box-shadow: 0 0 0 3px rgba(var(--accent-primary-rgb), 0.1);
  }

  &::placeholder {
    color: var(--text-muted);
  }
`;

const SearchIcon = styled(FaSearch)`
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-secondary);
  font-size: 1.2rem;
`;

const ContentContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
`;

const FiltersContainer = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
`;

const FilterButton = styled.button`
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-primary);
  border-radius: 20px;
  background: var(--bg-card);
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    background: var(--bg-secondary);
    border-color: var(--accent-primary);
  }

  &.active {
    background: var(--accent-primary);
    color: var(--text-inverse);
    border-color: var(--accent-primary);
  }
`;

const ResultsContainer = styled.div`
  display: grid;
  gap: 2rem;
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const SellersGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const ProductCard = styled(motion.div)`
  background: var(--bg-card);
  border: 1px solid var(--border-primary);
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-lg);
    border-color: var(--accent-primary);
  }
`;

const ProductImage = styled.div`
  width: 100%;
  height: 200px;
  background: var(--bg-secondary);
  border-radius: 8px 8px 0 0;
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
    font-size: 2rem;
    font-weight: bold;
  }
`;

const ProductInfo = styled.div`
  padding: 1rem;
`;

const ProductTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
  line-height: 1.4;
`;

const ProductCategory = styled.p`
  color: var(--text-secondary);
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
`;

const ProductLocation = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--text-secondary);
  font-size: 0.9rem;
  margin-bottom: 0.75rem;
`;

const ProductPrice = styled.div`
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--accent-primary);
  margin-bottom: 0.5rem;
`;

const ProductRating = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--text-secondary);
  font-size: 0.9rem;
`;

const SellerCard = styled(motion.div)`
  background: var(--bg-card);
  border: 1px solid var(--border-primary);
  border-radius: 12px;
  padding: 1.5rem;
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-lg);
    border-color: var(--accent-primary);
  }
`;

const SellerHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
`;

const SellerAvatar = styled.img`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--bg-secondary);
  border: 3px solid var(--border-primary);
`;

const SellerInfo = styled.div`
  flex: 1;
`;

const SellerName = styled.h3`
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.25rem;
`;

const SellerLocation = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--text-secondary);
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
`;

const SellerStats = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const SellerRating = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--text-secondary);
  font-size: 0.9rem;
`;

const ProductsCount = styled.div`
  color: var(--text-secondary);
  font-size: 0.9rem;
`;

const NoResults = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: var(--text-secondary);
`;

const LoadingSpinner = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: var(--text-secondary);
`;

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const [searchResults, setSearchResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');

  const searchQuery = searchParams.get('q') || '';

  useEffect(() => {
    if (searchQuery) {
      performSearch();
    } else {
      // Если запрос пустой, очищаем результаты
      setSearchResults(null);
    }
  }, [searchQuery]);

  const performSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await searchAPI.search(searchQuery, 50);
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
  };

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
  };

  const handleSortChange = (sort) => {
    setSortBy(sort);
  };

  const getFilteredResults = () => {
    if (!searchResults) return { products: [], sellers: [] };

    let products = [...searchResults.products];
    let sellers = [...searchResults.sellers];

    // Фильтрация
    if (activeFilter === 'products') {
      sellers = [];
    } else if (activeFilter === 'sellers') {
      products = [];
    }

    // Сортировка
    if (sortBy === 'rating') {
      products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      sellers.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === 'price') {
      products.sort((a, b) => a.price_per_day - b.price_per_day);
    } else if (sortBy === 'newest') {
      products.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      sellers.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    return { products, sellers };
  };

  const { products, sellers } = getFilteredResults();

  if (isLoading) {
    return (
      <SearchPageContainer>
        <SearchHeader>
          <SearchTitle>Поиск</SearchTitle>
          <SearchSubtitle>Выполняется поиск...</SearchSubtitle>
        </SearchHeader>
        <LoadingSpinner>🔍 Поиск...</LoadingSpinner>
      </SearchPageContainer>
    );
  }

  if (error) {
    return (
      <SearchPageContainer>
        <SearchHeader>
          <SearchTitle>Ошибка поиска</SearchTitle>
          <SearchSubtitle>{error}</SearchSubtitle>
        </SearchHeader>
      </SearchPageContainer>
    );
  }

  // Если нет поискового запроса, показываем пустую страницу
  if (!searchQuery.trim()) {
    return (
      <SearchPageContainer>
        <SearchHeader>
          <SearchTitle>Поиск</SearchTitle>
          <SearchSubtitle>Введите поисковый запрос для начала поиска</SearchSubtitle>
          
          <SearchInputContainer>
            <SearchInput
              type="text"
              placeholder="Поиск декоративных элементов..."
              value=""
              readOnly
            />
            <SearchIcon />
          </SearchInputContainer>
        </SearchHeader>
      </SearchPageContainer>
    );
  }

  return (
    <SearchPageContainer>
      <SearchHeader>
        <SearchTitle>
          Результаты поиска: "{searchQuery}"
        </SearchTitle>
        <SearchSubtitle>
          Найдено {searchResults?.total || 0} результатов
        </SearchSubtitle>
        
        <SearchInputContainer>
          <SearchInput
            type="text"
            placeholder="Поиск декоративных элементов..."
            value={searchQuery}
            readOnly
          />
          <SearchIcon />
        </SearchInputContainer>
      </SearchHeader>

      <ContentContainer>
        <FiltersContainer>
          <FilterButton
            className={activeFilter === 'all' ? 'active' : ''}
            onClick={() => handleFilterChange('all')}
          >
            <FaFilter />
            Все результаты ({searchResults?.total || 0})
          </FilterButton>
          
          <FilterButton
            className={activeFilter === 'products' ? 'active' : ''}
            onClick={() => handleFilterChange('products')}
          >
            <FaBox />
            Товары ({searchResults?.products?.length || 0})
          </FilterButton>
          
          <FilterButton
            className={activeFilter === 'sellers' ? 'active' : ''}
            onClick={() => handleFilterChange('sellers')}
          >
            <FaStore />
            Магазины ({searchResults?.sellers?.length || 0})
          </FilterButton>

          <FilterButton
            className={sortBy === 'relevance' ? 'active' : ''}
            onClick={() => handleSortChange('relevance')}
          >
            <FaSort />
            По релевантности
          </FilterButton>
          
          <FilterButton
            className={sortBy === 'rating' ? 'active' : ''}
            onClick={() => handleSortChange('rating')}
          >
            <FaStar />
            По рейтингу
          </FilterButton>
          
          <FilterButton
            className={sortBy === 'price' ? 'active' : ''}
            onClick={() => handleSortChange('price')}
          >
            <FaSort />
            По цене
          </FilterButton>
        </FiltersContainer>

        <ResultsContainer>
          {products.length > 0 && (
            <div>
              <SectionTitle>
                <FaBox />
                Товары ({products.length})
              </SectionTitle>
              <ProductsGrid>
                {products.map((product) => (
                  <Link key={product.id} to={`/product/${product.id}`} style={{ textDecoration: 'none' }}>
                    <ProductCard
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.2 }}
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
                      <ProductInfo>
                        <ProductTitle>{product.title}</ProductTitle>
                        <ProductCategory>{product.category_name}</ProductCategory>
                        <ProductLocation>
                          <FaMapMarkerAlt />
                          {product.seller_city || product.pickup_city || 'Не указан'}
                        </ProductLocation>
                        <ProductPrice>
                          {new Intl.NumberFormat('ru-RU', {
                            style: 'currency',
                            currency: 'RUB',
                            minimumFractionDigits: 0,
                          }).format(product.price_per_day)}/день
                        </ProductPrice>
                        {product.rating && (
                          <ProductRating>
                            <FaStar />
                            {product.rating}
                          </ProductRating>
                        )}
                      </ProductInfo>
                    </ProductCard>
                  </Link>
                ))}
              </ProductsGrid>
            </div>
          )}

          {sellers.length > 0 && (
            <div>
              <SectionTitle>
                <FaStore />
                Магазины ({sellers.length})
              </SectionTitle>
              <SellersGrid>
                {sellers.map((seller) => (
                  <Link key={seller.id} to={`/seller/${seller.id}`} style={{ textDecoration: 'none' }}>
                    <SellerCard
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.2 }}
                    >
                      <SellerHeader>
                        <SellerAvatar
                          src={seller.avatar_url ? getProductImageUrl(seller.avatar_url) : '/images/placeholder-avatar.jpg'}
                          alt={seller.name}
                          onError={(e) => {
                            e.target.src = '/images/placeholder-avatar.jpg';
                          }}
                        />
                        <SellerInfo>
                          <SellerName>{seller.name}</SellerName>
                          <SellerLocation>
                            <FaMapMarkerAlt />
                            {seller.seller_city || seller.city || 'Не указан'}
                          </SellerLocation>
                        </SellerInfo>
                      </SellerHeader>
                      
                      <SellerStats>
                        <SellerRating>
                          <FaStar />
                          {seller.rating || 'Нет оценок'}
                        </SellerRating>
                        <ProductsCount>
                          {seller.products_count} товаров
                        </ProductsCount>
                      </SellerStats>
                    </SellerCard>
                  </Link>
                ))}
              </SellersGrid>
            </div>
          )}

          {products.length === 0 && sellers.length === 0 && searchResults && (
            <NoResults>
              <h3>🔍 По вашему запросу ничего не найдено</h3>
              <p>Попробуйте изменить поисковый запрос или использовать другие ключевые слова</p>
            </NoResults>
          )}
        </ResultsContainer>
      </ContentContainer>
    </SearchPageContainer>
  );
};

export default SearchPage;
