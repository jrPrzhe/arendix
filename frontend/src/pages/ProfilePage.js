import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaEdit, FaSave, FaTimes } from 'react-icons/fa';
import { useAuth } from '../utils/authContext';
import { authAPI } from '../utils/api';

const ProfileContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
`;

const ProfileHeader = styled.div`
  text-align: center;
  margin-bottom: 3rem;
`;

const ProfileTitle = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 1rem;
`;

const ProfileSubtitle = styled.p`
  font-size: 1.1rem;
  color: #6b7280;
`;

const ProfileCard = styled.div`
  background: white;
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
`;

const ProfileSection = styled.div`
  margin-bottom: 2rem;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  display: block;
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }
  
  &:disabled {
    background: #f9fafb;
    color: #6b7280;
    cursor: not-allowed;
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;
  min-height: 100px;
  resize: vertical;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
`;

const Button = styled.button`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  &.primary {
    background: #2563eb;
    color: white;
    
    &:hover {
      background: #1d4ed8;
      transform: translateY(-2px);
    }
    
    &:disabled {
      background: #9ca3af;
      cursor: not-allowed;
      transform: none;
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

const InfoRow = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 0;
  border-bottom: 1px solid #f3f4f6;
  
  &:last-child {
    border-bottom: none;
  }
`;

const InfoIcon = styled.div`
  width: 40px;
  height: 40px;
  background: #f3f4f6;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
`;

const InfoContent = styled.div`
  flex: 1;
`;

const InfoLabel = styled.div`
  font-size: 0.9rem;
  color: #6b7280;
  margin-bottom: 0.25rem;
`;

const InfoValue = styled.div`
  font-weight: 500;
  color: #1f2937;
`;

const EditButton = styled.button`
  background: none;
  border: none;
  color: #2563eb;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  transition: all 0.3s ease;
  
  &:hover {
    background: #f3f4f6;
  }
`;

const SuccessMessage = styled.div`
  background: #d1fae5;
  color: #065f46;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ErrorMessage = styled.div`
  background: #fee2e2;
  color: #991b1b;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

function ProfilePage() {
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    email: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        phone: user.phone || '',
        email: user.email || ''
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    setMessage(null);
    
    try {
      const response = await authAPI.getProfile();
      if (response.data.success) {
        // Обновляем данные пользователя в контексте
        updateProfile(response.data.user);
        setIsEditing(false);
        setMessage({ type: 'success', text: 'Профиль успешно обновлен' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Ошибка при обновлении профиля' });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      phone: user.phone || '',
      email: user.email || ''
    });
    setMessage(null);
  };

  if (!user) {
    return <div>Загрузка...</div>;
  }

  return (
    <ProfileContainer>
      <ProfileHeader>
        <ProfileTitle>Профиль</ProfileTitle>
        <ProfileSubtitle>Управление личными данными</ProfileSubtitle>
      </ProfileHeader>

      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {message.type === 'success' ? (
            <SuccessMessage>
              ✅ {message.text}
            </SuccessMessage>
          ) : (
            <ErrorMessage>
              ❌ {message.text}
            </ErrorMessage>
          )}
        </motion.div>
      )}

      <ProfileCard>
        <ProfileSection>
          <SectionTitle>
            <FaUser />
            Личная информация
          </SectionTitle>
          
          {!isEditing ? (
            <>
              <InfoRow>
                <InfoIcon>
                  <FaUser />
                </InfoIcon>
                <InfoContent>
                  <InfoLabel>Имя</InfoLabel>
                  <InfoValue>{user.first_name || 'Не указано'}</InfoValue>
                </InfoContent>
              </InfoRow>
              
              <InfoRow>
                <InfoIcon>
                  <FaUser />
                </InfoIcon>
                <InfoContent>
                  <InfoLabel>Фамилия</InfoLabel>
                  <InfoValue>{user.last_name || 'Не указано'}</InfoValue>
                </InfoContent>
              </InfoRow>
              
              <InfoRow>
                <InfoIcon>
                  <FaEnvelope />
                </InfoIcon>
                <InfoContent>
                  <InfoLabel>Email</InfoLabel>
                  <InfoValue>{user.email}</InfoValue>
                </InfoContent>
              </InfoRow>
              
              <InfoRow>
                <InfoIcon>
                  <FaPhone />
                </InfoIcon>
                <InfoContent>
                  <InfoLabel>Телефон</InfoLabel>
                  <InfoValue>{user.phone || 'Не указан'}</InfoValue>
                </InfoContent>
              </InfoRow>
              
              <ButtonGroup>
                <Button 
                  className="primary"
                  onClick={() => setIsEditing(true)}
                >
                  <FaEdit />
                  Редактировать
                </Button>
              </ButtonGroup>
            </>
          ) : (
            <>
              <FormGroup>
                <Label>Имя</Label>
                <Input
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleInputChange}
                  placeholder="Введите имя"
                />
              </FormGroup>
              
              <FormGroup>
                <Label>Фамилия</Label>
                <Input
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleInputChange}
                  placeholder="Введите фамилию"
                />
              </FormGroup>
              
              <FormGroup>
                <Label>Email</Label>
                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  disabled
                  placeholder="Email"
                />
              </FormGroup>
              
              <FormGroup>
                <Label>Телефон</Label>
                <Input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Введите номер телефона"
                />
              </FormGroup>
              
              <ButtonGroup>
                <Button 
                  className="secondary"
                  onClick={handleCancel}
                >
                  <FaTimes />
                  Отмена
                </Button>
                <Button 
                  className="primary"
                  onClick={handleSave}
                  disabled={loading}
                >
                  <FaSave />
                  {loading ? 'Сохранение...' : 'Сохранить'}
                </Button>
              </ButtonGroup>
            </>
          )}
        </ProfileSection>
      </ProfileCard>

      <ProfileCard>
        <ProfileSection>
          <SectionTitle>
            <FaUser />
            Информация об аккаунте
          </SectionTitle>
          
          <InfoRow>
            <InfoIcon>
              <FaUser />
            </InfoIcon>
            <InfoContent>
              <InfoLabel>Роль</InfoLabel>
              <InfoValue>
                {user.role === 'admin' && 'Администратор'}
                {user.role === 'seller' && 'Продавец'}
                {user.role === 'client' && 'Клиент'}
              </InfoValue>
            </InfoContent>
          </InfoRow>
          
          <InfoRow>
            <InfoIcon>
              <FaUser />
            </InfoIcon>
            <InfoContent>
              <InfoLabel>Статус</InfoLabel>
              <InfoValue>
                {user.status === 'active' && 'Активен'}
                {user.status === 'inactive' && 'Неактивен'}
                {user.status === 'banned' && 'Заблокирован'}
              </InfoValue>
            </InfoContent>
          </InfoRow>
          
          <InfoRow>
            <InfoIcon>
              <FaUser />
            </InfoIcon>
            <InfoContent>
              <InfoLabel>Дата регистрации</InfoLabel>
              <InfoValue>
                {user.created_at ? new Date(user.created_at).toLocaleDateString('ru-RU') : 'Не указана'}
              </InfoValue>
            </InfoContent>
          </InfoRow>
        </ProfileSection>
      </ProfileCard>
    </ProfileContainer>
  );
}

export default ProfilePage; 