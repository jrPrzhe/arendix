import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { categoriesAPI } from '../utils/api';

const CategoriesContainer = styled.div`
  width: 100%;
  min-width: 1200px;
  margin-bottom: 2rem;
  background: var(--bg-secondary);
  border-radius: 8px;
  padding: 16px;
  box-sizing: border-box;
  border: 1px solid var(--border-primary);
  
  @media (max-width: 1200px) {
    min-width: 100%;
  }
`;

const CategoriesTitle = styled.h2`
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 1rem;
  color: var(--accent-warning);
`;

const CategoriesBar = styled.div`
  display: flex;
  gap: 0;
  padding: 0;
  width: 100%;
  min-width: 100%;
  align-items: center;
  border-bottom: 1px solid var(--border-primary);
  padding-bottom: 12px;
  flex-wrap: nowrap;
  justify-content: flex-start;
  overflow: visible;
  
  @media (max-width: 768px) {
    justify-content: flex-start;
    overflow-x: auto;
  }
  
  @media (max-width: 480px) {
    justify-content: flex-start;
    overflow-x: auto;
  }
`;

const CategoryButton = styled.button`
  border-radius: 8px;
  padding: 8px 16px;
  background: transparent;
  border: none;
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  display: flex;
  align-items: center;
  text-align: center;
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  margin-right: 16px;
  margin-bottom: 0;
  
  &:hover {
    color: var(--accent-warning);
  }
  
  ${props => props.active && `
    background: var(--accent-warning);
    color: var(--text-inverse);
  `}
  
  &:not(:last-child)::after {
    content: '';
    position: absolute;
    right: -8px;
    top: 50%;
    transform: translateY(-50%);
    width: 1px;
    height: 16px;
    background: var(--border-primary);
  }
  

`;

const SortButton = styled.button`
  border-radius: 8px;
  padding: 8px 16px;
  background: transparent;
  border: none;
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  display: flex;
  align-items: center;
  text-align: center;
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
  gap: 6px;
  margin-left: auto;
  margin-bottom: 0;
  white-space: nowrap;
  flex-shrink: 0;
  
  &:hover {
    color: var(--accent-warning);
  }
`;

const SortIcon = styled.span`
  font-size: 24px;
  line-height: 1;
`;

const SortModal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const SortModalContent = styled.div`
  background: var(--bg-secondary);
  border-radius: 12px;
  padding: 24px;
  max-width: 400px;
  width: 90%;
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--border-primary);
`;

const SortModalTitle = styled.h3`
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 20px;
  color: var(--accent-warning);
  text-align: center;
`;

const SortOptions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
`;

const SortOption = styled.label`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border: 2px solid ${props => props.selected ? 'var(--accent-warning)' : 'var(--border-primary)'};
  border-radius: 8px;
  background: ${props => props.selected ? 'var(--accent-warning)' : 'transparent'};
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: ${props => props.selected ? 'var(--accent-warning)' : 'var(--accent-warning)'};
    background: ${props => props.selected ? 'var(--accent-warning)' : 'var(--bg-tertiary)'};
  }
`;

const SortOptionText = styled.span`
  font-size: 16px;
  color: var(--text-primary);
  font-weight: 500;
`;

const SortOptionCheck = styled.div`
  width: 20px;
  height: 20px;
  border: 2px solid ${props => props.selected ? 'var(--accent-warning)' : 'var(--text-secondary)'};
  border-radius: 50%;
  background: ${props => props.selected ? 'var(--accent-warning)' : 'transparent'};
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-inverse);
  font-size: 14px;
  font-weight: bold;
`;

const ApplyButton = styled.button`
  width: 100%;
  padding: 14px;
  background: var(--accent-warning);
  color: var(--text-inverse);
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: var(--accent-warning);
    opacity: 0.9;
  }
  
  &:active {
    transform: scale(0.98);
  }
`;

const CategoriesDropdown = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 16px;
  margin-top: 8px;
  background: var(--bg-tertiary);
  border-radius: 8px;
  border: 1px solid var(--border-primary);
  animation: slideDown 0.3s ease;
  
  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const CategoriesFilter = ({ onCategoryChange, onSortChange, selectedCategory, selectedSort, sellersCount = 0 }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSortModal, setShowSortModal] = useState(false);
  const [tempSort, setTempSort] = useState(selectedSort);
  const [showAllCategories, setShowAllCategories] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await categoriesAPI.getCategories();
        if (response.data.success) {
          setCategories(response.data.categories);
        }
      } catch (error) {
        console.error('Ошибка загрузки категорий:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    setTempSort(selectedSort);
  }, [selectedSort]);

  const handleCategoryClick = (categoryId) => {
    const newCategory = selectedCategory === categoryId ? null : categoryId;
    onCategoryChange(newCategory);
  };

  const handleSortOptionClick = (sortType) => {
    setTempSort(sortType);
  };

  const handleApplySort = () => {
    onSortChange(tempSort);
    setShowSortModal(false);
  };

  const handleCloseModal = () => {
    setShowSortModal(false);
    setTempSort(selectedSort);
  };

  const toggleShowAllCategories = () => {
    setShowAllCategories(!showAllCategories);
  };

  if (loading) {
    return (
      <CategoriesContainer>
        <CategoriesTitle>Все магазины</CategoriesTitle>
        <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-secondary)' }}>Загрузка категорий...</div>
      </CategoriesContainer>
    );
  }

  const sortOptions = [
    { id: 'recommended', label: 'Доверюсь вам' },
    { id: 'rating', label: 'С высоким рейтингом' },
    { id: 'newest', label: 'Новые' },
    { id: 'products', label: 'По количеству товаров' }
  ];

  // Получаем название выбранной категории
  const selectedCategoryName = selectedCategory 
    ? categories.find(cat => cat.id === selectedCategory)?.name 
    : null;

  return (
    <CategoriesContainer>
      <CategoriesTitle>
        {selectedCategoryName ? `Магазины в категории "${selectedCategoryName}"` : 'Все магазины'}
        {sellersCount > 0 && (
          <span style={{ 
            fontSize: '16px', 
            fontWeight: 'normal', 
            color: 'var(--text-secondary)',
            marginLeft: '12px'
          }}>
            ({sellersCount} найдено)
          </span>
        )}
      </CategoriesTitle>
      
      <CategoriesBar>
        <CategoryButton
          active={!selectedCategory}
          onClick={() => handleCategoryClick(null)}
        >
          Все
        </CategoryButton>
        
        {categories.slice(0, 5).map((category) => (
          <CategoryButton
            key={category.id}
            active={selectedCategory === category.id}
            onClick={() => handleCategoryClick(category.id)}
          >
            {category.name}
          </CategoryButton>
        ))}
        
        {categories.length > 5 && (
          <CategoryButton
            onClick={toggleShowAllCategories}
            style={{ color: 'var(--accent-warning)' }}
          >
            Ещё
          </CategoryButton>
        )}
        
        <SortButton onClick={() => setShowSortModal(true)}>
          <SortIcon>⚙️</SortIcon>
          Сортировка
        </SortButton>
      </CategoriesBar>

      {showAllCategories && categories.length > 5 && (
        <CategoriesDropdown>
          {categories.slice(5).map((category) => (
            <CategoryButton
              key={category.id}
              active={selectedCategory === category.id}
              onClick={() => handleCategoryClick(category.id)}
              style={{ 
                margin: '4px 8px 4px 0',
                fontSize: '13px',
                padding: '6px 12px'
              }}
            >
              {category.name}
            </CategoryButton>
          ))}
        </CategoriesDropdown>
      )}

      {showSortModal && (
        <SortModal onClick={handleCloseModal}>
          <SortModalContent onClick={(e) => e.stopPropagation()}>
            <SortModalTitle>Какие показать сначала?</SortModalTitle>
            
            <SortOptions>
              {sortOptions.map((option) => (
                <SortOption
                  key={option.id}
                  selected={tempSort === option.id}
                  onClick={() => handleSortOptionClick(option.id)}
                >
                  <SortOptionText>{option.label}</SortOptionText>
                  <SortOptionCheck selected={tempSort === option.id}>
                    {tempSort === option.id ? '✓' : ''}
                  </SortOptionCheck>
                </SortOption>
              ))}
            </SortOptions>
            
            <ApplyButton onClick={handleApplySort}>
              Показать
            </ApplyButton>
          </SortModalContent>
        </SortModal>
      )}
    </CategoriesContainer>
  );
};

export default CategoriesFilter;
