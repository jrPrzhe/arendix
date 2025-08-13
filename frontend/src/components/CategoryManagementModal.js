import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { adminAPI } from '../utils/api';
import { apiUtils } from '../utils/api';

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 30px;
  max-width: 800px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  padding-bottom: 15px;
  border-bottom: 2px solid #e9ecef;
`;

const ModalTitle = styled.h2`
  color: #2c3e50;
  margin: 0;
  font-size: 1.5rem;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6c757d;
  padding: 5px;
  
  &:hover {
    color: #495057;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  font-weight: 600;
  color: #495057;
  font-size: 0.9rem;
`;

const Input = styled.input`
  padding: 12px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #3498db;
  }
`;

const Textarea = styled.textarea`
  padding: 12px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 1rem;
  min-height: 100px;
  resize: vertical;
  transition: border-color 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #3498db;
  }
`;

const Select = styled.select`
  padding: 12px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 1rem;
  background: white;
  transition: border-color 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #3498db;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 15px;
  justify-content: flex-end;
  margin-top: 20px;
`;

const Button = styled.button`
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &.primary {
    background: #3498db;
    color: white;
    
    &:hover {
      background: #2980b9;
    }
    
    &:disabled {
      background: #bdc3c7;
      cursor: not-allowed;
    }
  }
  
  &.secondary {
    background: #6c757d;
    color: white;
    
    &:hover {
      background: #5a6268;
    }
  }
  
  &.danger {
    background: #e74c3c;
    color: white;
    
    &:hover {
      background: #c0392b;
    }
  }
`;

const CategoriesList = styled.div`
  margin-top: 30px;
  border-top: 2px solid #e9ecef;
  padding-top: 20px;
`;

const CategoryItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  margin-bottom: 10px;
  background: #f8f9fa;
  
  &:hover {
    background: #e9ecef;
  }
`;

const CategoryInfo = styled.div`
  flex: 1;
`;

const CategoryName = styled.div`
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 5px;
`;

const CategoryDescription = styled.div`
  color: #6c757d;
  font-size: 0.9rem;
`;

const CategoryActions = styled.div`
  display: flex;
  gap: 10px;
`;

const ActionButton = styled.button`
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &.edit {
    background: #f39c12;
    color: white;
    
    &:hover {
      background: #e67e22;
    }
  }
  
  &.delete {
    background: #e74c3c;
    color: white;
    
    &:hover {
      background: #c0392b;
    }
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px;
  color: #6c757d;
  font-style: italic;
`;

const ErrorMessage = styled.div`
  color: #e74c3c;
  background: #fdf2f2;
  border: 1px solid #fecaca;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 20px;
`;

const SuccessMessage = styled.div`
  color: #27ae60;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 20px;
`;

const CategoryManagementModal = ({ isOpen, onClose, onCategoryChange }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    parent_id: null,
    icon_url: '',
    sort_order: 0
  });

  useEffect(() => {
    if (isOpen) {
      loadCategories();
    }
  }, [isOpen]);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getCategories();
      if (response.data.success) {
        setCategories(response.data.categories);
      }
    } catch (error) {
      setError(apiUtils.handleError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      parent_id: null,
      icon_url: '',
      sort_order: 0
    });
    setEditingCategory(null);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      setError('Название категории обязательно');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      if (editingCategory) {
        await adminAPI.updateCategory(editingCategory.id, formData);
        setSuccess('Категория успешно обновлена!');
      } else {
        await adminAPI.createCategory(formData);
        setSuccess('Категория успешно создана!');
      }

      await loadCategories();
      resetForm();
      if (onCategoryChange) {
        onCategoryChange();
      }
    } catch (error) {
      setError(apiUtils.handleError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
      parent_id: category.parent_id || null,
      icon_url: category.icon_url || '',
      sort_order: category.sort_order || 0
    });
  };

  const handleDelete = async (categoryId) => {
    if (!window.confirm('Вы уверены, что хотите удалить эту категорию?')) {
      return;
    }

    try {
      setLoading(true);
      await adminAPI.deleteCategory(categoryId);
      setSuccess('Категория успешно удалена!');
      await loadCategories();
      if (onCategoryChange) {
        onCategoryChange();
      }
    } catch (error) {
      setError(apiUtils.handleError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    resetForm();
  };

  if (!isOpen) return null;

  return (
    <ModalOverlay onClick={onClose}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>
            {editingCategory ? 'Редактировать категорию' : 'Добавить категорию'}
          </ModalTitle>
          <CloseButton onClick={onClose}>&times;</CloseButton>
        </ModalHeader>

        {error && <ErrorMessage>{error}</ErrorMessage>}
        {success && <SuccessMessage>{success}</SuccessMessage>}

        <Form onSubmit={handleSubmit}>
          <FormGroup>
            <Label>Название *</Label>
            <Input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Введите название категории"
              required
            />
          </FormGroup>

          <FormGroup>
            <Label>Описание</Label>
            <Textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Введите описание категории"
            />
          </FormGroup>

          <FormGroup>
            <Label>Родительская категория</Label>
            <Select
              name="parent_id"
              value={formData.parent_id || ''}
              onChange={handleInputChange}
            >
              <option value="">Без родительской категории</option>
              {categories
                .filter(cat => !cat.parent_id)
                .map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>URL иконки</Label>
            <Input
              type="text"
              name="icon_url"
              value={formData.icon_url}
              onChange={handleInputChange}
              placeholder="https://example.com/icon.png"
            />
          </FormGroup>

          <FormGroup>
            <Label>Порядок сортировки</Label>
            <Input
              type="number"
              name="sort_order"
              value={formData.sort_order}
              onChange={handleInputChange}
              placeholder="0"
              min="0"
            />
          </FormGroup>

          <ButtonGroup>
            <Button type="button" className="secondary" onClick={handleCancel}>
              Отмена
            </Button>
            <Button 
              type="submit" 
              className="primary" 
              disabled={loading}
            >
              {loading ? 'Сохранение...' : (editingCategory ? 'Обновить' : 'Создать')}
            </Button>
          </ButtonGroup>
        </Form>

        <CategoriesList>
          <h3>Существующие категории</h3>
          {loading ? (
            <div>Загрузка категорий...</div>
          ) : categories.length === 0 ? (
            <EmptyState>Категории не найдены</EmptyState>
          ) : (
            categories.map(category => (
              <CategoryItem key={category.id}>
                <CategoryInfo>
                  <CategoryName>{category.name}</CategoryName>
                  {category.description && (
                    <CategoryDescription>{category.description}</CategoryDescription>
                  )}
                  {category.parent_id && (
                    <CategoryDescription>
                      Родитель: {categories.find(c => c.id === category.parent_id)?.name || 'Неизвестно'}
                    </CategoryDescription>
                  )}
                </CategoryInfo>
                <CategoryActions>
                  <ActionButton 
                    className="edit"
                    onClick={() => handleEdit(category)}
                  >
                    Редактировать
                  </ActionButton>
                  <ActionButton 
                    className="delete"
                    onClick={() => handleDelete(category.id)}
                  >
                    Удалить
                  </ActionButton>
                </CategoryActions>
              </CategoryItem>
            ))
          )}
        </CategoriesList>
      </ModalContent>
    </ModalOverlay>
  );
};

export default CategoryManagementModal;
