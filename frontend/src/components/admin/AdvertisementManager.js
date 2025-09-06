import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaPlus, FaTrash, FaEdit, FaEye, FaUpload, FaImage } from 'react-icons/fa';
import { adminAPI } from '../../utils/api';
import { getProductImageUrl } from '../../utils/imageUtils';

const Container = styled.div`
  padding: 20px;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid var(--border-primary);
`;

const Title = styled.h2`
  color: var(--text-primary);
  font-size: 1.8rem;
  font-weight: 600;
  margin: 0;
`;

const AddButton = styled.button`
  background: var(--accent-primary);
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  
  &:hover {
    background: var(--accent-primary-rgb);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
`;

const AdCard = styled.div`
  background: var(--bg-card);
  border: 2px solid var(--border-primary);
  border-radius: 12px;
  padding: 20px;
  transition: all 0.3s ease;
  position: relative;
  
  &:hover {
    border-color: var(--accent-primary);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }
`;

const AdImage = styled.div`
  width: 100%;
  height: 150px;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 15px;
  background: var(--bg-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .placeholder {
    color: var(--text-muted);
    font-size: 14px;
    text-align: center;
  }
`;

const AdTitle = styled.h3`
  color: var(--text-primary);
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 8px 0;
`;

const AdDescription = styled.p`
  color: var(--text-secondary);
  font-size: 14px;
  margin: 0 0 15px 0;
  line-height: 1.4;
`;

const AdActions = styled.div`
  display: flex;
  gap: 10px;
  justify-content: flex-end;
`;

const ActionButton = styled.button`
  background: ${props => {
    switch (props.variant) {
      case 'success':
        return 'var(--accent-success)';
      case 'warning':
        return 'var(--accent-warning)';
      case 'danger':
        return 'var(--accent-danger)';
      case 'secondary':
        return 'var(--bg-tertiary)';
      default:
        return 'var(--accent-primary)';
    }
  }};
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  }
  
  ${props => props.variant === 'secondary' && `
    color: var(--text-primary);
  `}
`;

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
`;

const ModalContent = styled.div`
  background: var(--bg-card);
  border-radius: 12px;
  padding: 30px;
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  border: 2px solid var(--border-primary);
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid var(--border-primary);
`;

const ModalTitle = styled.h3`
  color: var(--text-primary);
  margin: 0;
  font-size: 1.5rem;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: var(--text-muted);
  
  &:hover {
    color: var(--text-primary);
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
  color: var(--text-primary);
  font-weight: 500;
  font-size: 14px;
`;

const Input = styled.input`
  padding: 12px;
  border: 2px solid var(--border-primary);
  border-radius: 8px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 14px;
  transition: border-color 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: var(--accent-primary);
  }
`;

const Textarea = styled.textarea`
  padding: 12px;
  border: 2px solid var(--border-primary);
  border-radius: 8px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 14px;
  min-height: 100px;
  resize: vertical;
  transition: border-color 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: var(--accent-primary);
  }
`;

const FileInput = styled.div`
  border: 2px dashed var(--border-primary);
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: var(--accent-primary);
    background: var(--bg-secondary);
  }
  
  input[type="file"] {
    display: none;
  }
`;

const FileInputLabel = styled.label`
  color: var(--text-primary);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  
  .icon {
    font-size: 24px;
    color: var(--accent-primary);
  }
`;

const SubmitButton = styled.button`
  background: var(--accent-primary);
  color: white;
  border: none;
  padding: 14px 24px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.3s ease;
  
  &:hover {
    background: var(--accent-primary-rgb);
    transform: translateY(-2px);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: var(--text-muted);
  
  .icon {
    font-size: 48px;
    margin-bottom: 20px;
    opacity: 0.5;
  }
  
  h3 {
    margin: 0 0 10px 0;
    color: var(--text-primary);
  }
  
  p {
    margin: 0;
    font-size: 16px;
  }
`;

const AdvertisementManager = () => {
  const [advertisements, setAdvertisements] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAd, setEditingAd] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image: null,
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    link: ''
  });

  useEffect(() => {
    fetchAdvertisements();
  }, []);

  const fetchAdvertisements = async () => {
    try {
      setIsLoading(true);
      const response = await adminAPI.getAdvertisements();
      setAdvertisements(response.data.advertisements || []);
    } catch (error) {
      console.error('Ошибка при загрузке реклам:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setIsLoading(true);
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('background', formData.background);
      formDataToSend.append('link', formData.link);
      
      if (formData.image) {
        formDataToSend.append('image', formData.image);
      }

      if (editingAd) {
        await adminAPI.updateAdvertisement(editingAd.id, formDataToSend);
      } else {
        await adminAPI.createAdvertisement(formDataToSend);
      }

      await fetchAdvertisements();
      closeModal();
    } catch (error) {
      console.error('Ошибка при сохранении рекламы:', error);
      alert('Ошибка при сохранении рекламы');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Вы уверены, что хотите удалить эту рекламу?')) return;
    
    try {
      setIsLoading(true);
      await adminAPI.deleteAdvertisement(id);
      await fetchAdvertisements();
    } catch (error) {
      console.error('Ошибка при удалении рекламы:', error);
      alert('Ошибка при удалении рекламы');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      setIsLoading(true);
      await adminAPI.toggleAdvertisementStatus(id, !currentStatus);
      await fetchAdvertisements();
    } catch (error) {
      console.error('Ошибка при изменении статуса рекламы:', error);
      alert('Ошибка при изменении статуса рекламы');
    } finally {
      setIsLoading(false);
    }
  };

  const openModal = (ad = null) => {
    if (ad) {
      setEditingAd(ad);
      setFormData({
        title: ad.title,
        description: ad.description,
        image: null,
        background: ad.background || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        link: ad.link || ''
      });
    } else {
      setEditingAd(null);
      setFormData({
        title: '',
        description: '',
        image: null,
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        link: ''
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingAd(null);
    setFormData({
      title: '',
      description: '',
      image: null,
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      link: ''
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, image: file }));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (isLoading && advertisements.length === 0) {
    return (
      <Container>
        <div>Загрузка...</div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>Управление рекламными слайдами</Title>
        <AddButton onClick={() => openModal()}>
          <FaPlus />
          Добавить рекламу
        </AddButton>
      </Header>

      {advertisements.length === 0 ? (
        <EmptyState>
          <div className="icon">📢</div>
          <h3>Рекламные слайды не найдены</h3>
          <p>Добавьте первую рекламу, чтобы начать</p>
        </EmptyState>
      ) : (
        <Grid>
          {advertisements.map((ad) => (
            <AdCard key={ad.id}>
              <AdImage>
                {ad.image_url ? (
                                          <img src={getProductImageUrl(ad.image_url)} alt={ad.title} />
                ) : (
                  <div className="placeholder">
                    <FaImage />
                    <div>Изображение не загружено</div>
                  </div>
                )}
              </AdImage>
              
              <AdTitle>{ad.title}</AdTitle>
              <AdDescription>{ad.description}</AdDescription>
              
              <AdActions>
                <ActionButton
                  variant={ad.is_active ? "success" : "warning"}
                  onClick={() => handleToggleStatus(ad.id, ad.is_active)}
                  title={ad.is_active ? "Деактивировать" : "Активировать"}
                >
                  {ad.is_active ? "✅ Активна" : "⏸️ Неактивна"}
                </ActionButton>
                <ActionButton
                  variant="secondary"
                  onClick={() => openModal(ad)}
                >
                  <FaEdit />
                  Изменить
                </ActionButton>
                <ActionButton
                  variant="danger"
                  onClick={() => handleDelete(ad.id)}
                >
                  <FaTrash />
                  Удалить
                </ActionButton>
              </AdActions>
            </AdCard>
          ))}
        </Grid>
      )}

      {isModalOpen && (
        <Modal onClick={closeModal}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>
                {editingAd ? 'Изменить рекламу' : 'Добавить рекламу'}
              </ModalTitle>
              <CloseButton onClick={closeModal}>&times;</CloseButton>
            </ModalHeader>

            <Form onSubmit={handleSubmit}>
              <FormGroup>
                <Label>Заголовок</Label>
                <Input
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Введите заголовок рекламы"
                  required
                />
              </FormGroup>

              <FormGroup>
                <Label>Описание</Label>
                <Textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Введите описание рекламы"
                  required
                />
              </FormGroup>

              <FormGroup>
                <Label>Ссылка (необязательно)</Label>
                <Input
                  name="link"
                  value={formData.link}
                  onChange={handleInputChange}
                  placeholder="https://example.com"
                  type="url"
                />
              </FormGroup>

              <FormGroup>
                <Label>Фоновый градиент</Label>
                <Input
                  name="background"
                  value={formData.background}
                  onChange={handleInputChange}
                  placeholder="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                />
              </FormGroup>

              <FormGroup>
                <Label>Изображение</Label>
                <FileInput>
                  <FileInputLabel>
                    <div className="icon">
                      <FaUpload />
                    </div>
                    <div>
                      {formData.image ? formData.image.name : 'Нажмите для выбора файла'}
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                  </FileInputLabel>
                </FileInput>
              </FormGroup>

              <SubmitButton type="submit" disabled={isLoading}>
                {isLoading ? 'Сохранение...' : (editingAd ? 'Сохранить изменения' : 'Добавить рекламу')}
              </SubmitButton>
            </Form>
          </ModalContent>
        </Modal>
      )}
    </Container>
  );
};

export default AdvertisementManager;
