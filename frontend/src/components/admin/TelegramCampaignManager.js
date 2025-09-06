import React, { useState, useEffect } from 'react';
import styled from 'styled-components';

const Container = styled.div`
  max-width: 100%;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const Title = styled.h2`
  color: #2c3e50;
  margin: 0;
`;

const AddButton = styled.button`
  background: #0088cc;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.3s ease;

  &:hover {
    background: #006699;
  }
`;

const CampaignsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 20px;
`;

const CampaignCard = styled.div`
  background: white;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: box-shadow 0.3s ease;

  &:hover {
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  }
`;

const CampaignHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
`;

const CampaignName = styled.h3`
  color: #2c3e50;
  margin: 0;
  font-size: 1.1rem;
`;

const CampaignActions = styled.div`
  display: flex;
  gap: 8px;
`;

const ActionButton = styled.button`
  background: ${props => {
    if (props.variant === 'danger') return '#dc3545';
    if (props.variant === 'success') return '#28a745';
    if (props.variant === 'warning') return '#ffc107';
    return '#6c757d';
  }};
  color: ${props => props.variant === 'warning' ? '#212529' : 'white'};
  border: none;
  padding: 5px 10px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
  transition: background 0.3s ease;

  &:hover {
    background: ${props => {
      if (props.variant === 'danger') return '#c82333';
      if (props.variant === 'success') return '#218838';
      if (props.variant === 'warning') return '#e0a800';
      return '#5a6268';
    }};
  }
`;

const CampaignDescription = styled.p`
  color: #6c757d;
  font-size: 0.9rem;
  margin: 0 0 15px 0;
  line-height: 1.4;
`;

const CampaignText = styled.div`
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  padding: 15px;
  font-size: 0.9rem;
  color: #495057;
  line-height: 1.4;
  max-height: 100px;
  overflow-y: auto;
  margin-bottom: 15px;
`;

const CampaignMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.8rem;
  color: #6c757d;
  margin-bottom: 15px;
`;

const StatusBadge = styled.span`
  background: ${props => {
    switch (props.status) {
      case 'draft': return '#6c757d';
      case 'scheduled': return '#17a2b8';
      case 'active': return '#28a745';
      case 'completed': return '#28a745';
      case 'cancelled': return '#dc3545';
      default: return '#6c757d';
    }
  }};
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.7rem;
  font-weight: 500;
`;

const TargetInfo = styled.div`
  background: #e3f2fd;
  border: 1px solid #bbdefb;
  border-radius: 4px;
  padding: 10px;
  font-size: 0.8rem;
  color: #1976d2;
  margin-bottom: 15px;
`;

const Modal = styled.div`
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
  border-radius: 8px;
  padding: 30px;
  max-width: 700px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const ModalTitle = styled.h2`
  color: #2c3e50;
  margin: 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6c757d;
  
  &:hover {
    color: #495057;
  }
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 5px;
  color: #2c3e50;
  font-weight: 500;
`;

const Input = styled.input`
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #0088cc;
    box-shadow: 0 0 0 2px rgba(0, 136, 204, 0.2);
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  min-height: 120px;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: #0088cc;
    box-shadow: 0 0 0 2px rgba(0, 136, 204, 0.2);
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #0088cc;
    box-shadow: 0 0 0 2px rgba(0, 136, 204, 0.2);
  }
`;

const ModalActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
`;

const SaveButton = styled.button`
  background: #0088cc;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  
  &:hover {
    background: #006699;
  }
  
  &:disabled {
    background: #6c757d;
    cursor: not-allowed;
  }
`;

const CancelButton = styled.button`
  background: #6c757d;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  
  &:hover {
    background: #5a6268;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px;
  color: #6c757d;
`;

const TelegramCampaignManager = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    message_text: '',
    target_type: 'all_sellers',
    target_categories: [],
    target_sellers: [],
    scheduled_at: '',
    template_id: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCampaigns();
    fetchSellers();
    fetchTemplates();
  }, []);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/telegram-campaigns', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setCampaigns(data.campaigns || []);
      }
    } catch (error) {
      console.error('Ошибка загрузки кампаний:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSellers = async () => {
    try {
      const response = await fetch('/api/admin/telegram-campaigns/sellers', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setSellers(data.sellers || []);
      }
    } catch (error) {
      console.error('Ошибка загрузки продавцов:', error);
    }
  };

  const fetchTemplates = async () => {
    try {
      const response = await fetch('/api/admin/telegram-campaigns/templates', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setTemplates(data.templates || []);
      }
    } catch (error) {
      console.error('Ошибка загрузки шаблонов:', error);
    }
  };

  const handleAddCampaign = () => {
    setEditingCampaign(null);
    setFormData({
      name: '',
      description: '',
      message_text: '',
      target_type: 'all_sellers',
      target_categories: [],
      target_sellers: [],
      scheduled_at: '',
      template_id: ''
    });
    setShowModal(true);
  };

  const handleEditCampaign = (campaign) => {
    setEditingCampaign(campaign);
    setFormData({
      name: campaign.name,
      description: campaign.description || '',
      message_text: campaign.message_text,
      target_type: campaign.target_type,
      target_categories: campaign.target_categories || [],
      target_sellers: campaign.target_sellers || [],
      scheduled_at: campaign.scheduled_at && campaign.scheduled_at !== 'null' ? campaign.scheduled_at.slice(0, 16) : '',
      template_id: ''
    });
    setShowModal(true);
  };

  const handleDeleteCampaign = async (campaignId) => {
    if (!window.confirm('Вы уверены, что хотите удалить эту кампанию?')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/telegram-campaigns/${campaignId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        await fetchCampaigns();
      }
    } catch (error) {
      console.error('Ошибка удаления кампании:', error);
    }
  };

  const handleExecuteCampaign = async (campaignId) => {
    if (!window.confirm('Вы уверены, что хотите выполнить эту кампанию?')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/telegram-campaigns/${campaignId}/execute`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        await fetchCampaigns();
        alert('Кампания запущена успешно!');
      }
    } catch (error) {
      console.error('Ошибка выполнения кампании:', error);
      alert('Ошибка выполнения кампании');
    }
  };

  const handleSaveCampaign = async () => {
    if (!formData.name || !formData.message_text || !formData.target_type) {
      alert('Название, текст сообщения и тип целевой аудитории обязательны');
      return;
    }

    try {
      setLoading(true);
      const url = editingCampaign 
        ? `/api/admin/telegram-campaigns/${editingCampaign.id}`
        : '/api/admin/telegram-campaigns';
      
      const method = editingCampaign ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setShowModal(false);
        await fetchCampaigns();
        alert(editingCampaign ? 'Кампания обновлена успешно!' : 'Кампания создана успешно!');
      } else {
        const errorData = await response.json();
        alert(`Ошибка: ${errorData.error || 'Неизвестная ошибка'}`);
      }
    } catch (error) {
      console.error('Ошибка сохранения кампании:', error);
      alert('Ошибка сохранения кампании');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCampaign(null);
    setFormData({
      name: '',
      description: '',
      message_text: '',
      target_type: 'all_sellers',
      target_categories: [],
      target_sellers: [],
      scheduled_at: '',
      template_id: ''
    });
  };

  const handleTemplateChange = (templateId) => {
    if (templateId) {
      const template = templates.find(t => t.id === templateId);
      if (template) {
        setFormData({
          ...formData,
          template_id: templateId,
          message_text: template.template_text,
          name: template.name || formData.name,
          description: template.description || formData.description
        });
      }
    } else {
      setFormData({
        ...formData,
        template_id: '',
        message_text: ''
      });
    }
  };

  const getTargetTypeLabel = (targetType) => {
    switch (targetType) {
      case 'all_sellers': return 'Все продавцы';
      case 'by_category': return 'По категориям';
      case 'specific_sellers': return 'Конкретные продавцы';
      default: return targetType;
    }
  };

  if (loading && campaigns.length === 0) {
    return <div>Загрузка кампаний...</div>;
  }

  return (
    <Container>
      <Header>
        <Title>Кампании рассылки</Title>
        <AddButton onClick={handleAddCampaign}>
          + Создать кампанию
        </AddButton>
      </Header>

      {campaigns.length === 0 ? (
        <EmptyState>
          <h3>Кампании не найдены</h3>
          <p>Создайте первую кампанию для начала работы с Telegram рассылками</p>
        </EmptyState>
      ) : (
        <CampaignsGrid>
          {campaigns.map(campaign => (
            <CampaignCard key={campaign.id}>
              <CampaignHeader>
                <CampaignName>{campaign.name}</CampaignName>
                <CampaignActions>
                  {campaign.status === 'draft' && (
                    <ActionButton onClick={() => handleEditCampaign(campaign)}>
                      ✏️
                    </ActionButton>
                  )}
                  {campaign.status === 'draft' && (
                    <ActionButton 
                      variant="success" 
                      onClick={() => handleExecuteCampaign(campaign.id)}
                    >
                      ▶️
                    </ActionButton>
                  )}
                  <ActionButton 
                    variant="danger" 
                    onClick={() => handleDeleteCampaign(campaign.id)}
                  >
                    🗑️
                  </ActionButton>
                </CampaignActions>
              </CampaignHeader>
              
              {campaign.description && (
                <CampaignDescription>{campaign.description}</CampaignDescription>
              )}
              
              <CampaignText>{campaign.message_text}</CampaignText>
              
              <TargetInfo>
                <strong>Целевая аудитория:</strong> {getTargetTypeLabel(campaign.target_type)}
              </TargetInfo>
              
              <CampaignMeta>
                <span>Создан: {new Date(campaign.created_at).toLocaleDateString()}</span>
                <StatusBadge status={campaign.status}>
                  {campaign.status}
                </StatusBadge>
              </CampaignMeta>
              
                             <CampaignMeta>
                 <span>Автор: {campaign.creator_name || 'Неизвестно'}</span>
                 {campaign.scheduled_at && campaign.scheduled_at !== 'null' && (
                   <span>Запланировано: {new Date(campaign.scheduled_at).toLocaleString()}</span>
                 )}
               </CampaignMeta>
            </CampaignCard>
          ))}
        </CampaignsGrid>
      )}

      {showModal && (
        <Modal>
          <ModalContent>
            <ModalHeader>
              <ModalTitle>
                {editingCampaign ? 'Редактировать кампанию' : 'Новая кампания'}
              </ModalTitle>
              <CloseButton onClick={handleCloseModal}>&times;</CloseButton>
            </ModalHeader>

            <FormGroup>
              <Label>Название кампании *</Label>
              <Input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Введите название кампании"
              />
            </FormGroup>

            <FormGroup>
              <Label>Описание</Label>
              <Input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Краткое описание кампании"
              />
            </FormGroup>

            <FormGroup>
              <Label>Шаблон сообщения</Label>
              <Select
                value={formData.template_id}
                onChange={(e) => handleTemplateChange(e.target.value)}
              >
                <option value="">Выберите шаблон (опционально)</option>
                {templates.map(template => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </Select>
              <small style={{ color: '#6c757d', marginTop: '5px', display: 'block' }}>
                При выборе шаблона текст сообщения и название будут заполнены автоматически
              </small>
            </FormGroup>

            <FormGroup>
              <Label>Текст сообщения *</Label>
              <TextArea
                value={formData.message_text}
                onChange={(e) => setFormData({...formData, message_text: e.target.value})}
                placeholder="Введите текст сообщения для рассылки"
              />
            </FormGroup>

            <FormGroup>
              <Label>Тип целевой аудитории *</Label>
              <Select
                value={formData.target_type}
                onChange={(e) => setFormData({...formData, target_type: e.target.value})}
              >
                <option value="all_sellers">Все продавцы</option>
                <option value="by_category">По категориям</option>
                <option value="specific_sellers">Конкретные продавцы</option>
              </Select>
            </FormGroup>

            {formData.target_type === 'specific_sellers' && (
              <FormGroup>
                <Label>Выберите продавцов *</Label>
                <Select
                  multiple
                  value={formData.target_sellers}
                  onChange={(e) => {
                    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
                    setFormData({...formData, target_sellers: selectedOptions});
                  }}
                  style={{ minHeight: '120px' }}
                >
                  {sellers.map(seller => (
                    <option key={seller.id} value={seller.id}>
                      {seller.first_name} {seller.last_name} - {seller.store_name} (@{seller.telegram_username})
                    </option>
                  ))}
                </Select>
                <small style={{ color: '#6c757d', marginTop: '5px', display: 'block' }}>
                  Используйте Ctrl+Click для выбора нескольких продавцов
                </small>
              </FormGroup>
            )}

            <FormGroup>
              <Label>Время отправки (опционально)</Label>
              <Input
                type="datetime-local"
                value={formData.scheduled_at}
                onChange={(e) => setFormData({...formData, scheduled_at: e.target.value})}
              />
            </FormGroup>

            <ModalActions>
              <CancelButton onClick={handleCloseModal}>
                Отмена
              </CancelButton>
              <SaveButton onClick={handleSaveCampaign} disabled={loading}>
                {loading ? 'Сохранение...' : 'Сохранить'}
              </SaveButton>
            </ModalActions>
          </ModalContent>
        </Modal>
      )}
    </Container>
  );
};

export default TelegramCampaignManager;
