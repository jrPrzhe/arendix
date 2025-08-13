import React, { useState, useEffect } from 'react';
import styled from 'styled-components';

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 30px;
  max-width: 600px;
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
  margin: 0;
  color: #2c3e50;
  font-size: 1.5rem;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6c757d;
  padding: 5px;
  border-radius: 4px;
  transition: all 0.2s;

  &:hover {
    background: #f8f9fa;
    color: #495057;
  }
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #495057;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: #3498db;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 12px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: #3498db;
  }
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 12px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 1rem;
  min-height: 100px;
  resize: vertical;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: #3498db;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 15px;
  justify-content: flex-end;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 2px solid #e9ecef;
`;

const Button = styled.button`
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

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
`;

const ReviewInfo = styled.div`
  background: #f8f9fa;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
  border-left: 4px solid #3498db;
`;

const ReviewEditModal = ({ review, isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    rating: 5,
    punctuality_rating: 3,
    quality_rating: 3,
    comment: '',
    status: 'active'
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (review) {
      setFormData({
        rating: review.rating || 5,
        punctuality_rating: review.punctuality_rating || 3,
        quality_rating: review.quality_rating || 3,
        comment: review.comment || '',
        status: review.status || 'active'
      });
    }
  }, [review]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await onSave(review.id, formData);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (!isOpen) return null;

  return (
    <ModalOverlay onClick={onClose}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>Редактирование отзыва</ModalTitle>
          <CloseButton onClick={onClose}>&times;</CloseButton>
        </ModalHeader>

        {review && (
          <ReviewInfo>
            <div style={{ marginBottom: '10px' }}>
              <strong>Товар:</strong> {review.product_title}
            </div>
            <div style={{ marginBottom: '10px' }}>
              <strong>От:</strong> {review.reviewer_first_name} {review.reviewer_last_name} ({review.reviewer_role === 'seller' ? 'Продавец' : 'Клиент'})
            </div>
            <div>
              <strong>Кому:</strong> {review.reviewed_first_name} {review.reviewed_last_name} ({review.reviewed_role === 'seller' ? 'Продавец' : 'Клиент'})
            </div>
          </ReviewInfo>
        )}

        <form onSubmit={handleSubmit}>
          <FormGroup>
            <Label>Общая оценка (звезды)</Label>
            <Select
              value={formData.rating}
              onChange={(e) => handleChange('rating', parseInt(e.target.value))}
            >
              <option value={5}>5 звезд - Отлично</option>
              <option value={4}>4 звезды - Хорошо</option>
              <option value={3}>3 звезды - Удовлетворительно</option>
              <option value={2}>2 звезды - Плохо</option>
              <option value={1}>1 звезда - Очень плохо</option>
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>Оценка пунктуальности</Label>
            <Select
              value={formData.punctuality_rating}
              onChange={(e) => handleChange('punctuality_rating', parseInt(e.target.value))}
            >
              <option value={3}>3 - Да, все было отлично</option>
              <option value={2}>2 - В основном да, но были задержки</option>
              <option value={1}>1 - Нет, много задержек</option>
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>Оценка качества</Label>
            <Select
              value={formData.quality_rating}
              onChange={(e) => handleChange('quality_rating', parseInt(e.target.value))}
            >
              <option value={3}>3 - Да, полностью</option>
              <option value={2}>2 - В основном да, но есть замечания</option>
              <option value={1}>1 - Нет, много недостатков</option>
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>Комментарий</Label>
            <Textarea
              value={formData.comment}
              onChange={(e) => handleChange('comment', e.target.value)}
              placeholder="Введите комментарий к отзыву..."
              minLength={10}
            />
            <div style={{ fontSize: '0.8rem', color: '#6c757d', marginTop: '5px' }}>
              Минимум 10 символов
            </div>
          </FormGroup>

          <FormGroup>
            <Label>Статус отзыва</Label>
            <Select
              value={formData.status}
              onChange={(e) => handleChange('status', e.target.value)}
            >
              <option value="active">Активен</option>
              <option value="pending">На модерации</option>
              <option value="rejected">Отклонен</option>
              <option value="hidden">Скрыт</option>
            </Select>
          </FormGroup>

          <ButtonGroup>
            <Button type="button" className="secondary" onClick={onClose}>
              Отмена
            </Button>
            <Button type="submit" className="primary" disabled={loading || formData.comment.length < 10}>
              {loading ? 'Сохранение...' : 'Сохранить'}
            </Button>
          </ButtonGroup>
        </form>
      </ModalContent>
    </ModalOverlay>
  );
};

export default ReviewEditModal;
