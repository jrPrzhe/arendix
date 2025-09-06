import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FaShoppingCart, FaHeart, FaStar, FaMapMarkerAlt, FaInfoCircle, FaSort, FaTruck, FaStore, FaSortUp, FaSortDown, FaSortAmountDown, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { publicCategoriesAPI, productsAPI, favoritesAPI } from '../utils/api';
import { useCity } from '../utils/cityContext';
import { getImageUrl as getImageUrlUtil } from '../utils/imageUtils';

const CategoriesPageContainer = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
  display: flex;
  gap: 30px;
  min-height: calc(100vh - 120px);
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 20px;
  }
`;

const Sidebar = styled.div`
  width: 280px;
  flex-shrink: 0;
  background: var(--bg-card);
  border-radius: 12px;
  padding: 20px;
  box-shadow: var(--shadow-md);
  border: 1px solid var(--border-primary);
  height: fit-content;
  position: sticky;
  top: 100px;
  
  @media (max-width: 768px) {
    width: 100%;
    position: static;
  }
`;

const SidebarTitle = styled.h2`
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 20px;
  color: var(--text-primary);
  border-bottom: 2px solid var(--accent-warning);
  padding-bottom: 10px;
`;

const CategoryList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const CategoryItem = styled.li`
  margin-bottom: 8px;
`;

const CategoryButton = styled.button`
  width: 100%;
  padding: 12px 16px;
  background: ${props => props.active ? 'var(--accent-warning)' : 'transparent'};
  color: ${props => props.active ? '#000' : 'var(--text-primary)'};
  border: 1px solid ${props => props.active ? 'var(--accent-warning)' : 'var(--border-primary)'};
  border-radius: 8px;
  text-align: left;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: ${props => props.active ? 'var(--accent-warning)' : 'var(--bg-secondary)'};
    border-color: var(--accent-warning);
    transform: translateX(4px);
  }
`;

const MainContent = styled.div`
  flex: 1;
  min-width: 0;
`;

const PageHeader = styled.div`
  margin-bottom: 30px;
  text-align: center;
  padding: 30px;
  background: linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-primary) 100%);
  color: white;
  border-radius: 16px;
  box-shadow: var(--shadow-md);
`;

const PageTitle = styled.h1`
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 10px;
  color: white;
`;

const CategoryDescription = styled.p`
  font-size: 16px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 20px;
`;

const ProductsCount = styled.div`
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 20px;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  display: inline-block;
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 40px;
  
  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
  }
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const ProductCard = styled(motion.div)`
  background: var(--bg-card);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--shadow-md);
  border: 1px solid var(--border-primary);
  transition: all 0.3s ease;
  cursor: pointer;
  width: 300px;
  
  &:hover {
    transform: scale(1.02);
    box-shadow: var(--shadow-lg);
    border-color: var(--accent-warning);
  }
`;

const ProductImage = styled.div`
  width: 100%;
  height: 150px;
  background: linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s ease;
  }
  
  img:hover {
    transform: scale(1.05);
  }
  
  .image-error {
    color: var(--text-muted);
    font-size: 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    background: var(--bg-secondary);
    padding: 20px;
    border-radius: 8px;
    border: 2px dashed var(--border-primary);
  }
  
  .image-count-badge {
    position: absolute;
    top: 8px;
    right: 8px;
    background: rgba(0, 0, 0, 0.8);
    color: white;
    padding: 6px 10px;
    border-radius: 16px;
    font-size: 12px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 4px;
    backdrop-filter: blur(8px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  }
`;

const ProductInfo = styled.div`
  padding: 16px;
`;

const ProductTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text-primary);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const ProductPrice = styled.div`
  font-size: 18px;
  font-weight: 700;
  color: var(--accent-warning);
  margin-bottom: 8px;
`;

const ProductMeta = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 14px;
  color: var(--text-secondary);
`;

const ProductRating = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const ProductLocation = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const ProductActions = styled.div`
  display: flex;
  gap: 8px;
`;

const ActionButton = styled.button`
  flex: 1;
  padding: 8px 12px;
  border: 1px solid var(--border-primary);
  border-radius: 6px;
  background: transparent;
  color: var(--text-primary);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  
  &:hover {
    background: var(--bg-secondary);
    border-color: var(--accent-warning);
    color: var(--accent-warning);
  }
  
  &.primary {
    background: var(--accent-warning);
    color: #000;
    border-color: var(--accent-warning);
    
    &:hover {
      background: #e6b800;
      transform: translateY(-2px);
    }
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: var(--text-secondary);
  background: var(--bg-card);
  border-radius: 12px;
  border: 1px solid var(--border-primary);
  box-shadow: var(--shadow-sm);
`;

const EmptyStateIcon = styled.div`
  font-size: 48px;
  margin-bottom: 20px;
  opacity: 0.5;
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 20px;
  color: var(--text-secondary);
`;

const Spinner = styled.div`
  width: 40px;
  height: 40px;
  border: 3px solid var(--border-primary);
  border-top: 3px solid var(--accent-warning);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const FiltersContainer = styled.div`
  background: var(--bg-card);
  border-radius: 12px;
  margin-bottom: 24px;
  box-shadow: var(--shadow-md);
  border: 1px solid var(--border-primary);
  overflow: hidden;
`;

const FiltersHeader = styled.div`
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: background-color 0.3s ease;
  
  &:hover {
    background: var(--bg-secondary);
  }
`;

const FiltersTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
`;

const ToggleFiltersButton = styled.button`
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 8px;
  border-radius: 6px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: var(--bg-secondary);
    color: var(--text-primary);
  }
`;

const FiltersContent = styled(motion.div)`
  padding: 0 20px 20px 20px;
`;

const FiltersRow = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
  
  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
`;

const FilterGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const FilterLabel = styled.span`
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
`;

const SortButton = styled.button`
  padding: 10px 16px;
  border: 1px solid var(--border-primary);
  border-radius: 8px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 120px;
  justify-content: center;
  
  &:hover {
    border-color: var(--accent-warning);
    background: var(--bg-secondary);
  }
  
  &.asc {
    border-color: var(--accent-warning);
    background: rgba(255, 193, 7, 0.1);
    color: var(--accent-warning);
  }
  
  &.desc {
    border-color: var(--accent-warning);
    background: rgba(255, 193, 7, 0.1);
    color: var(--accent-warning);
  }
  
  &.none {
    border-color: var(--border-primary);
    background: var(--bg-primary);
    color: var(--text-secondary);
  }
`;

const ToggleContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const ToggleSwitch = styled.label`
  position: relative;
  display: inline-block;
  width: 50px;
  height: 24px;
`;

const ToggleInput = styled.input`
  opacity: 0;
  width: 0;
  height: 0;
  
  &:checked + span {
    background-color: var(--accent-warning);
  }
  
  &:checked + span:before {
    transform: translateX(26px);
  }
`;

const ToggleSlider = styled.span`
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--border-primary);
  transition: 0.3s;
  border-radius: 24px;
  
  &:before {
    position: absolute;
    content: "";
    height: 18px;
    width: 18px;
    left: 3px;
    bottom: 3px;
    background-color: white;
    transition: 0.3s;
    border-radius: 50%;
    box-shadow: var(--shadow-sm);
  }
`;

const ToggleLabel = styled.span`
  font-size: 14px;
  color: var(--text-primary);
  font-weight: 500;
`;

const ClearFiltersButton = styled.button`
  padding: 8px 16px;
  background: transparent;
  border: 1px solid var(--border-primary);
  border-radius: 6px;
  color: var(--text-secondary);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: var(--bg-secondary);
    border-color: var(--accent-warning);
    color: var(--accent-warning);
  }
`;

const CategoriesPage = () => {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const { selectedCity } = useCity();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Состояние фильтров
  const [filters, setFilters] = useState({
    priceSort: 'none', // 'none', 'asc', 'desc'
    ordersSort: 'none', // 'none', 'asc', 'desc'
    delivery: false,
    storeOpen: false
  });

  // Состояние свернутости фильтров
  const [isFiltersCollapsed, setIsFiltersCollapsed] = useState(false);

  // Используем импортированную утилиту getImageUrl
  const getImageUrl = getImageUrlUtil;

  // Функция для получения основного изображения продукта
  const getProductImage = (product) => {
    // Сначала проверяем primary_image (как на странице магазина)
    if (product.primary_image) {
      return product.primary_image;
    }
    
    // Если primary_image нет, проверяем main_image
    if (product.main_image) {
      return product.main_image;
    }
    
    // Если main_image нет, ищем primary изображение в массиве images
    if (product.images && product.images.length > 0) {
      const primaryImage = product.images.find(img => img.is_primary);
      if (primaryImage) {
        return primaryImage.image_url;
      }
      // Если primary не найден, берем первое изображение
      return product.images[0].image_url;
    }
    
    return null;
  };



  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    if (categoryId && categories.length > 0) {
      const category = categories.find(cat => cat.id.toString() === categoryId);
      if (category) {
        setSelectedCategory(category);
        loadProducts(category.id);
      }
    }
  }, [categoryId, categories, selectedCity, navigate]);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const response = await publicCategoriesAPI.getCategories();
      setCategories(response.data.categories);
    } catch (err) {
      console.error('Ошибка загрузки категорий:', err);
      setError('Не удалось загрузить категории');
    } finally {
      setLoading(false);
    }
  };

  const loadProducts = async (categoryId) => {
    try {
      setLoading(true);
      
      // Формируем параметры запроса
      const params = { category: categoryId };
      
      // Добавляем фильтр по городу, если он выбран
      if (selectedCity) {
        params.cityId = selectedCity.id;
      }
      
      const response = await productsAPI.getProducts(params);
      const productsData = response.data.products || [];
      console.log('Loaded products:', productsData);
      setProducts(productsData);
    } catch (err) {
      console.error('Ошибка загрузки товаров:', err);
      setError('Не удалось загрузить товары');
    } finally {
      setLoading(false);
    }
  };

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    navigate(`/categories/${category.id}`);
  };

  const handleProductClick = (product) => {
    navigate(`/product/${product.id}`);
  };

  const handleAddToCart = (e, product) => {
    e.stopPropagation();
    // TODO: Добавить логику добавления в корзину
    console.log('Добавить в корзину:', product.id);
  };

  const handleAddToFavorites = async (e, product) => {
    e.stopPropagation();
    try {
      // Проверяем, авторизован ли пользователь
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Для добавления в избранное необходимо войти в систему');
        navigate('/login');
        return;
      }

      // Отправляем запрос на добавление в избранное
      const response = await favoritesAPI.addToFavorites(product.id);
      
      if (response.data.success) {
        alert('Товар добавлен в избранное!');
      } else {
        if (response.data.error === 'Product already in favorites') {
          alert('Товар уже находится в избранном');
        } else {
          alert('Ошибка добавления в избранное: ' + (response.data.error || 'Неизвестная ошибка'));
        }
      }
    } catch (error) {
      console.error('Ошибка при добавлении в избранное:', error);
      
      if (error.response && error.response.status === 400) {
        alert('Товар уже находится в избранном');
      } else if (error.response && error.response.status === 401) {
        alert('Для добавления в избранное необходимо войти в систему');
        navigate('/login');
      } else {
        alert('Произошла ошибка при добавлении в избранное');
      }
    }
  };

  // Функция для применения фильтров
  const applyFilters = (productsToFilter) => {
    let filteredProducts = [...productsToFilter];
    
    // Сортировка по цене
    if (filters.priceSort === 'asc') {
      filteredProducts.sort((a, b) => parseFloat(a.price_per_day) - parseFloat(b.price_per_day));
    } else if (filters.priceSort === 'desc') {
      filteredProducts.sort((a, b) => parseFloat(b.price_per_day) - parseFloat(a.price_per_day));
    }
    
    // Сортировка по заказам (если есть поле orders_count)
    if (filters.ordersSort === 'asc') {
      filteredProducts.sort((a, b) => (a.orders_count || 0) - (b.orders_count || 0));
    } else if (filters.ordersSort === 'desc') {
      filteredProducts.sort((a, b) => (b.orders_count || 0) - (a.orders_count || 0));
    }
    
    // Фильтр по доставке (если есть поле has_delivery)
    if (filters.delivery) {
      filteredProducts = filteredProducts.filter(product => product.has_delivery);
    }
    
    // Фильтр по статусу работы магазина (если есть поле store_is_open)
    if (filters.storeOpen) {
      filteredProducts = filteredProducts.filter(product => product.store_is_open);
    }
    
    return filteredProducts;
  };

  // Обработчик изменения фильтров
  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  // Обработчик сортировки (циклический переключатель)
  const handleSortToggle = (sortType) => {
    setFilters(prev => {
      const currentSort = prev[sortType];
      let newSort;
      
      if (currentSort === 'none') {
        newSort = 'asc';
      } else if (currentSort === 'asc') {
        newSort = 'desc';
      } else {
        newSort = 'none';
      }
      
      return {
        ...prev,
        [sortType]: newSort
      };
    });
  };

  // Очистка всех фильтров
  const clearFilters = () => {
    setFilters({
      priceSort: 'none',
      ordersSort: 'none',
      delivery: false,
      storeOpen: false
    });
  };

  // Переключение состояния свернутости фильтров
  const toggleFilters = () => {
    setIsFiltersCollapsed(!isFiltersCollapsed);
  };

  // Функция для получения иконки сортировки
  const getSortIcon = (sortType) => {
    switch (sortType) {
      case 'asc':
        return <FaSortUp />;
      case 'desc':
        return <FaSortDown />;
      case 'none':
      default:
        return <FaSortAmountDown />;
    }
  };

  // Функция для получения текста сортировки
  const getSortText = (sortType) => {
    switch (sortType) {
      case 'asc':
        return 'По возрастанию';
      case 'desc':
        return 'По убыванию';
      case 'none':
      default:
        return 'Без сортировки';
    }
  };

  if (loading && !selectedCategory) {
    return (
      <LoadingSpinner>
        <Spinner />
      </LoadingSpinner>
    );
  }

  if (error) {
    return (
      <CategoriesPageContainer>
        <EmptyState>
          <EmptyStateIcon>⚠️</EmptyStateIcon>
          <h3>Ошибка загрузки</h3>
          <p>{error}</p>
        </EmptyState>
      </CategoriesPageContainer>
    );
  }

  // Применяем фильтры к продуктам
  const filteredProducts = applyFilters(products);

  return (
    <CategoriesPageContainer>
      <Sidebar>
        <SidebarTitle>Категории ({categories.length})</SidebarTitle>
        <CategoryList>
          {categories.length > 0 ? (
            categories.map((category) => (
              <CategoryItem key={category.id}>
                <CategoryButton
                  active={selectedCategory?.id === category.id}
                  onClick={() => handleCategorySelect(category)}
                >
                  {category.name}
                </CategoryButton>
              </CategoryItem>
            ))
          ) : (
            <div style={{ padding: '16px', color: 'var(--text-secondary)', textAlign: 'center' }}>
              Категории не загружены
            </div>
          )}
        </CategoryList>
      </Sidebar>

      <MainContent>
        {categoryId ? (
          selectedCategory && (
            <>
              <PageHeader>
                <PageTitle>{selectedCategory.name}</PageTitle>
                {selectedCategory.description && (
                  <CategoryDescription>{selectedCategory.description}</CategoryDescription>
                )}
                <ProductsCount>
                  Найдено товаров: {filteredProducts.length}
                </ProductsCount>
              </PageHeader>

              {/* Компонент фильтрации */}
              <FiltersContainer>
                <FiltersHeader onClick={toggleFilters}>
                  <FiltersTitle>
                    <FaSort />
                    Фильтры и сортировка
                  </FiltersTitle>
                  <ToggleFiltersButton onClick={(e) => {
                    e.stopPropagation();
                    toggleFilters();
                  }}>
                    {isFiltersCollapsed ? <FaChevronDown /> : <FaChevronUp />}
                  </ToggleFiltersButton>
                </FiltersHeader>
                
                <AnimatePresence>
                  {!isFiltersCollapsed && (
                    <FiltersContent
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                    >
                      <FiltersRow>
                        <FilterGroup>
                          <FilterLabel>
                            <FaSort />
                            По цене
                          </FilterLabel>
                          <SortButton
                            className={filters.priceSort}
                            onClick={() => handleSortToggle('priceSort')}
                          >
                            {getSortIcon(filters.priceSort)}
                            {getSortText(filters.priceSort)}
                          </SortButton>
                        </FilterGroup>

                        <FilterGroup>
                          <FilterLabel>
                            <FaSort />
                            По заказам
                          </FilterLabel>
                          <SortButton
                            className={filters.ordersSort}
                            onClick={() => handleSortToggle('ordersSort')}
                          >
                            {getSortIcon(filters.ordersSort)}
                            {getSortText(filters.ordersSort)}
                          </SortButton>
                        </FilterGroup>

                        <FilterGroup>
                          <FilterLabel>
                            <FaTruck />
                            Доставка
                          </FilterLabel>
                          <ToggleContainer>
                            <ToggleSwitch>
                              <ToggleInput
                                type="checkbox"
                                checked={filters.delivery}
                                onChange={(e) => handleFilterChange('delivery', e.target.checked)}
                              />
                              <ToggleSlider />
                            </ToggleSwitch>
                            <ToggleLabel>
                              {filters.delivery ? 'Включено' : 'Выключено'}
                            </ToggleLabel>
                          </ToggleContainer>
                        </FilterGroup>

                        <FilterGroup>
                          <FilterLabel>
                            <FaStore />
                            Магазин работает сейчас
                          </FilterLabel>
                          <ToggleContainer>
                            <ToggleSwitch>
                              <ToggleInput
                                type="checkbox"
                                checked={filters.storeOpen}
                                onChange={(e) => handleFilterChange('storeOpen', e.target.checked)}
                              />
                              <ToggleSlider />
                            </ToggleSwitch>
                            <ToggleLabel>
                              {filters.storeOpen ? 'Включено' : 'Выключено'}
                            </ToggleLabel>
                          </ToggleContainer>
                        </FilterGroup>

                        <ClearFiltersButton onClick={clearFilters}>
                          Очистить фильтры
                        </ClearFiltersButton>
                      </FiltersRow>
                    </FiltersContent>
                  )}
                </AnimatePresence>
              </FiltersContainer>

              {loading ? (
                <LoadingSpinner>
                  <Spinner />
                </LoadingSpinner>
              ) : filteredProducts.length > 0 ? (
                <ProductsGrid>
                  {filteredProducts.map((product) => (
                                         <ProductCard
                       key={product.id}
                       whileHover={{ scale: 1.02 }}
                       onClick={() => handleProductClick(product)}
                     >
                                             <ProductImage>
                                                   {(() => {
                            const productImage = getProductImage(product);
                            console.log('Rendering product:', { 
                              id: product.id, 
                              title: product.title, 
                              primary_image: product.primary_image,
                              main_image: product.main_image,
                              images: product.images,
                              productImage,
                              images_count: product.images_count 
                            });
                            return productImage ? (
                             <>
                               <img 
                                 src={getImageUrl(productImage)}
                                 alt={product.title}
                                 onError={(e) => {
                                   console.log('Image load error:', e.target.src);
                                   e.target.style.display = 'none';
                                   const fallback = e.target.parentNode.querySelector('.image-error');
                                   if (fallback) fallback.style.display = 'flex';
                                 }}
                                 onLoad={(e) => {
                                   console.log('Image loaded successfully:', e.target.src);
                                   e.target.style.display = 'block';
                                   const fallback = e.target.parentNode.querySelector('.image-error');
                                   if (fallback) fallback.style.display = 'none';
                                 }}
                                 style={{ display: 'block' }}
                               />
                               {/* Fallback для ошибки загрузки изображения */}
                               <div className="image-error" style={{ display: 'none' }}>
                                 📷
                                 <span style={{ fontSize: '12px' }}>Ошибка загрузки</span>
                               </div>
                               {/* Счетчик изображений поверх картинки */}
                               {product.images_count > 0 && (
                                 <div className="image-count-badge">
                                   📷 {product.images_count}
                                 </div>
                               )}
                             </>
                           ) : (
                             <div className="image-error">
                               📷
                               <span style={{ fontSize: '12px' }}>Нет фото</span>
                             </div>
                           );
                         })()}
                       </ProductImage>
                      
                      <ProductInfo>
                        <ProductTitle>{product.title}</ProductTitle>
                        <ProductPrice>{product.price_per_day} ₽/день</ProductPrice>
                        
                        <ProductMeta>
                          <ProductRating>
                            <FaStar style={{ color: 'var(--accent-warning)' }} />
                            {product.rating || 'Нет'}
                          </ProductRating>
                          <ProductLocation>
                            <FaMapMarkerAlt />
                            {product.seller_city || product.pickup_city || product.pickup_address || 'Не указан'}
                          </ProductLocation>
                        </ProductMeta>
                        
                        {/* Количество изображений */}
                        {product.images_count > 0 && (
                          <div style={{ 
                            fontSize: '12px', 
                            color: 'var(--text-muted)', 
                            marginBottom: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}>
                            📷 {product.images_count} фото
                          </div>
                        )}
                        
                        <ProductActions>
                          <ActionButton
                            className="primary"
                            onClick={(e) => handleAddToFavorites(e, product)}
                          >
                            <FaHeart />
                            В избранное
                          </ActionButton>
                        </ProductActions>
                      </ProductInfo>
                    </ProductCard>
                  ))}
                </ProductsGrid>
              ) : (
                <EmptyState>
                  <EmptyStateIcon>📦</EmptyStateIcon>
                  <h3>Товары не найдены</h3>
                  <p>В данной категории пока нет товаров</p>
                </EmptyState>
              )}
            </>
          )
        ) : (
          <>
            <PageHeader>
              <PageTitle>Все категории</PageTitle>
              <CategoryDescription>
                Выберите категорию слева для просмотра товаров
              </CategoryDescription>
            </PageHeader>
            
            <EmptyState>
              <EmptyStateIcon>📂</EmptyStateIcon>
              <h3>Выберите категорию</h3>
              <p>Используйте меню слева для выбора категории товаров</p>
            </EmptyState>
          </>
        )}
      </MainContent>
    </CategoriesPageContainer>
  );
};

export default CategoriesPage;
