import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { sellerAPI } from '../utils/api';
import { getProductImageUrl } from '../utils/imageUtils';

const Modal = styled.div`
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
  padding: 20px;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 16px;
  padding: 30px;
  max-width: 900px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  animation: modalAppear 0.3s ease-out;

  @keyframes modalAppear {
    from {
      opacity: 0;
      transform: scale(0.9) translateY(-50px);
    }
    to {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid #e9ecef;
`;

const Title = styled.h2`
  color: #2c3e50;
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 10px;

  &::before {
    content: '📷';
    font-size: 1.2em;
  }
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6c757d;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.3s ease;

  &:hover {
    background: #f8f9fa;
    color: #495057;
  }
`;

const ImagesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
`;

const ImageCard = styled.div`
  background: #f8f9fa;
  border-radius: 12px;
  padding: 15px;
  border: 2px solid ${props => props.isPrimary ? '#27ae60' : 'transparent'};
  transition: all 0.3s ease;
  position: relative;
  cursor: grab;

  &:hover {
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
    transform: translateY(-2px);
  }

  ${props => props.isDragging && `
    transform: rotate(5deg);
    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.25);
    z-index: 1000;
  `}
`;

const ImagePreview = styled.div`
  width: 100%;
  height: 150px;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 15px;
  position: relative;
  background: #e9ecef;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s ease;
  }

  &:hover img {
    transform: scale(1.05);
  }
`;

const PrimaryBadge = styled.div`
  position: absolute;
  top: 8px;
  left: 8px;
  background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%);
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(39, 174, 96, 0.3);
  z-index: 2;
`;

const OrderBadge = styled.div`
  position: absolute;
  top: 8px;
  right: 8px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  z-index: 2;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const ActionButton = styled.button`
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  flex: 1;
  min-width: 80px;

  &.primary {
    background: ${props => props.isPrimary ? '#95a5a6' : 'linear-gradient(135deg, #3498db 0%, #2980b9 100%)'};
    color: white;
    cursor: ${props => props.isPrimary ? 'not-allowed' : 'pointer'};
  }

  &.replace {
    background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
    color: white;
  }

  &.delete {
    background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
    color: white;
  }

  &:not(.primary[disabled]):hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const DropZone = styled.div`
  border: 2px dashed #27ae60;
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  color: #27ae60;
  background: #f8fffc;
  margin-bottom: 20px;
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    background: #f0fff4;
    border-color: #229954;
  }

  &.drag-over {
    background: #e8f5e8;
    border-color: #198754;
    transform: scale(1.02);
  }

  input {
    display: none;
  }
`;

const Instructions = styled.div`
  background: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  font-size: 0.9rem;
  color: #495057;

  h4 {
    color: #2c3e50;
    margin: 0 0 10px 0;
    font-size: 1rem;
  }

  ul {
    margin: 10px 0;
    padding-left: 20px;
  }

  li {
    margin-bottom: 5px;
  }
`;

const LoadingOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  z-index: 1001;

  .spinner {
    border: 4px solid #f3f3f3;
    border-top: 4px solid #27ae60;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const ErrorMessage = styled.div`
  background: #f8d7da;
  color: #721c24;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  border: 1px solid #f5c6cb;
`;

const SuccessMessage = styled.div`
  background: #d4edda;
  color: #155724;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  border: 1px solid #c3e6cb;
`;

function ProductImageManagerModal({ isOpen, onClose, productId, productTitle, onImagesUpdated }) {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isOpen && productId) {
      loadImages();
    }
  }, [isOpen, productId]);

  const loadImages = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await sellerAPI.getProductImages(productId);
      if (response.data.success) {
        setImages(response.data.images || []);
      } else {
        setError('Ошибка загрузки изображений');
      }
    } catch (err) {
      setError('Ошибка подключения к серверу');
      console.error('Error loading images:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const newImages = Array.from(images);
    const [reorderedItem] = newImages.splice(result.source.index, 1);
    newImages.splice(result.destination.index, 0, reorderedItem);

    // Обновляем порядок локально сразу для лучшего UX
    setImages(newImages);

    try {
      // Подготавливаем данные для API
      const orderData = newImages.map((img, index) => ({
        id: img.id,
        sort_order: index + 1
      }));

      await sellerAPI.updateImageOrder(productId, orderData);
      setSuccess('Порядок изображений обновлен');
      setTimeout(() => setSuccess(''), 3000);
      
      // Уведомляем родительский компонент об изменениях
      if (onImagesUpdated) {
        onImagesUpdated();
      }
    } catch (err) {
      setError('Ошибка изменения порядка изображений');
      // Откатываем изменения при ошибке
      loadImages();
      console.error('Error updating image order:', err);
    }
  };

  const handleSetPrimary = async (imageId) => {
    try {
      setLoading(true);
      await sellerAPI.setPrimaryImage(productId, imageId);
      await loadImages();
      setSuccess('Главное изображение установлено');
      setTimeout(() => setSuccess(''), 3000);
      
      if (onImagesUpdated) {
        onImagesUpdated();
      }
    } catch (err) {
      setError('Ошибка установки главного изображения');
      console.error('Error setting primary image:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteImage = async (imageId) => {
    if (!window.confirm('Вы уверены, что хотите удалить это изображение?')) {
      return;
    }

    try {
      setLoading(true);
      await sellerAPI.deleteProductImage(productId, imageId);
      await loadImages();
      setSuccess('Изображение удалено');
      setTimeout(() => setSuccess(''), 3000);
      
      if (onImagesUpdated) {
        onImagesUpdated();
      }
    } catch (err) {
      setError('Ошибка удаления изображения');
      console.error('Error deleting image:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReplaceImage = async (imageId, file) => {
    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('image', file);
      formData.append('replaceImageId', imageId);

      await sellerAPI.replaceProductImage(productId, imageId, formData);
      await loadImages();
      setSuccess('Изображение заменено. Товар отправлен на модерацию.');
      setTimeout(() => setSuccess(''), 5000);
      
      if (onImagesUpdated) {
        onImagesUpdated();
      }
    } catch (err) {
      setError('Ошибка замены изображения');
      console.error('Error replacing image:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleFileSelect = (imageId) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        handleReplaceImage(imageId, file);
      }
    };
    input.click();
  };

  const handleAddImages = async (files) => {
    try {
      setUploading(true);
      const formData = new FormData();
      
      Array.from(files).forEach((file, index) => {
        formData.append('images', file);
      });

      await sellerAPI.addProductImages(productId, formData);
      await loadImages();
      setSuccess(`Добавлено ${files.length} изображений. Товар отправлен на модерацию.`);
      setTimeout(() => setSuccess(''), 5000);
      
      if (onImagesUpdated) {
        onImagesUpdated();
      }
    } catch (err) {
      setError('Ошибка добавления изображений');
      console.error('Error adding images:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleDropZoneClick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.onchange = (e) => {
      const files = e.target.files;
      if (files.length > 0) {
        handleAddImages(files);
      }
    };
    input.click();
  };

  const getImageUrl = (imageUrl) => {
    const baseUrl = process.env.REACT_APP_API_URL ? 
      process.env.REACT_APP_API_URL.replace('/api', '') : 
      window.location.origin.replace(':3000', ':3001');
    
    return `${baseUrl}${imageUrl?.startsWith('/') ? '' : '/'}${imageUrl}`;
  };

  if (!isOpen) return null;

  return (
    <Modal onClick={(e) => e.target === e.currentTarget && onClose()}>
      <ModalContent>
        {(loading || uploading) && (
          <LoadingOverlay>
            <div className="spinner"></div>
          </LoadingOverlay>
        )}
        
        <Header>
          <Title>Управление фотографиями</Title>
          <CloseButton onClick={onClose}>×</CloseButton>
        </Header>

        {productTitle && (
          <div style={{ marginBottom: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '8px' }}>
            <strong>Товар:</strong> {productTitle}
          </div>
        )}

        {error && <ErrorMessage>{error}</ErrorMessage>}
        {success && <SuccessMessage>{success}</SuccessMessage>}

        <Instructions>
          <h4>💡 Как использовать:</h4>
          <ul>
            <li><strong>Перетаскивание:</strong> Изменяйте порядок фотографий простым перетаскиванием</li>
            <li><strong>Главное фото:</strong> Выберите изображение, которое будет отображаться в карточке товара</li>
            <li><strong>Замена:</strong> Замените фото на новое (товар отправится на модерацию)</li>
            <li><strong>Добавление:</strong> Добавьте новые фотографии через область загрузки</li>
          </ul>
        </Instructions>

        <DropZone onClick={handleDropZoneClick}>
          <div style={{ fontSize: '2rem', marginBottom: '10px' }}>📸</div>
          <div style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '8px' }}>
            Добавить новые фотографии
          </div>
          <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>
            Нажмите или перетащите файлы сюда
          </div>
        </DropZone>

        {images.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
            <div style={{ fontSize: '3rem', marginBottom: '15px' }}>🖼️</div>
            <div>У этого товара пока нет изображений</div>
            <div style={{ fontSize: '0.9rem', marginTop: '8px' }}>
              Добавьте первое изображение через область загрузки выше
            </div>
          </div>
        ) : (
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="images" direction="horizontal">
              {(provided) => (
                <ImagesGrid {...provided.droppableProps} ref={provided.innerRef}>
                  {images.map((image, index) => (
                    <Draggable key={image.id} draggableId={image.id.toString()} index={index}>
                      {(provided, snapshot) => (
                        <ImageCard
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          isPrimary={image.is_primary}
                          isDragging={snapshot.isDragging}
                        >
                          <ImagePreview>
                            <img 
                              src={getProductImageUrl(image.image_url)} 
                              alt={`Фото ${index + 1}`}
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.parentNode.innerHTML = '<div style="color: #6c757d;">Ошибка загрузки</div>';
                              }}
                            />
                            {image.is_primary && <PrimaryBadge>Главное</PrimaryBadge>}
                            <OrderBadge>#{index + 1}</OrderBadge>
                          </ImagePreview>
                          
                          <ActionButtons>
                            <ActionButton
                              className="primary"
                              isPrimary={image.is_primary}
                              onClick={() => !image.is_primary && handleSetPrimary(image.id)}
                              disabled={image.is_primary}
                            >
                              {image.is_primary ? 'Главное' : 'Сделать главным'}
                            </ActionButton>
                            <ActionButton
                              className="replace"
                              onClick={() => handleFileSelect(image.id)}
                            >
                              Заменить
                            </ActionButton>
                            <ActionButton
                              className="delete"
                              onClick={() => handleDeleteImage(image.id)}
                            >
                              Удалить
                            </ActionButton>
                          </ActionButtons>
                        </ImageCard>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </ImagesGrid>
              )}
            </Droppable>
          </DragDropContext>
        )}
      </ModalContent>
    </Modal>
  );
}

export default ProductImageManagerModal;

