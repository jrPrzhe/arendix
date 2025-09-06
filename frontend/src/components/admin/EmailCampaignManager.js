import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaPlus, FaEdit, FaTrash, FaEye, FaPlay, FaStop, FaSave, FaTimes, FaUsers, FaEnvelope } from 'react-icons/fa';
import { emailCampaignsAPI } from '../../utils/api';

const Container = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border: 1px solid #e1e5e9;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f3f4f6;
`;

const Title = styled.h2`
  margin: 0;
  color: #1f2937;
  font-size: 1.5rem;
  font-weight: 600;
`;

const AddButton = styled.button`
  background: #10b981;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
  
  &:hover {
    background: #059669;
  }
`;

const CampaignGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const CampaignCard = styled.div`
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1.5rem;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #667eea;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  }
`;

const CampaignHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const CampaignTitle = styled.h3`
  margin: 0;
  color: #1f2937;
  font-size: 1.125rem;
  font-weight: 600;
  flex: 1;
`;

const CampaignActions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const ActionButton = styled.button`
  background: none;
  border: none;
  padding: 0.5rem;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #6b7280;
  
  &:hover {
    background: #e5e7eb;
    color: #374151;
  }
  
  &.edit:hover {
    color: #059669;
  }
  
  &.delete:hover {
    color: #dc2626;
  }
  
  &.view:hover {
    color: #2563eb;
  }
  
  &.play:hover {
    color: #10b981;
  }
  
  &.stop:hover {
    color: #dc2626;
  }
`;

const CampaignMeta = styled.div`
  margin-bottom: 1rem;
`;

const CampaignSubject = styled.p`
  margin: 0 0 0.5rem 0;
  color: #4b5563;
  font-size: 0.875rem;
  font-weight: 500;
`;

const CampaignStatus = styled.span`
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
  margin-right: 0.5rem;
`;

const getStatusColor = (status) => {
  const colors = {
    draft: { bg: '#fef3c7', color: '#92400e' },
    scheduled: { bg: '#dbeafe', color: '#1e40af' },
    sending: { bg: '#fef3c7', color: '#92400e' },
    completed: { bg: '#d1fae5', color: '#065f46' },
    completed_with_errors: { bg: '#fef3c7', color: '#92400e' },
    cancelled: { bg: '#fee2e2', color: '#991b1b' },
    failed: { bg: '#fee2e2', color: '#991b1b' }
  };
  return colors[status] || colors.draft;
};

const CampaignTargets = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
`;

const TargetTag = styled.span`
  background: #e0e7ff;
  color: #3730a3;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const CampaignStats = styled.div`
  display: flex;
  gap: 1rem;
  font-size: 0.75rem;
  color: #6b7280;
`;

const StatItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const Modal = styled.div`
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
  padding: 2rem;
  max-width: 900px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e5e7eb;
`;

const ModalTitle = styled.h3`
  margin: 0;
  color: #1f2937;
  font-size: 1.25rem;
  font-weight: 600;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6b7280;
  
  &:hover {
    color: #374151;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-weight: 600;
  color: #374151;
  font-size: 0.875rem;
`;

const Input = styled.input`
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  
  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const TextArea = styled.textarea`
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  min-height: 120px;
  resize: vertical;
  font-family: 'Courier New', monospace;
  
  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const Select = styled.select`
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  
  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const CheckboxGroup = styled.div`
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
`;

const CheckboxItem = styled.label`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 0.875rem;
  color: #374151;
`;

const Checkbox = styled.input`
  width: 1rem;
  height: 1rem;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1rem;
`;

const SaveButton = styled.button`
  background: #10b981;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  
  &:hover {
    background: #059669;
  }
  
  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }
`;

const CancelButton = styled.button`
  background: #6b7280;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  
  &:hover {
    background: #4b5563;
  }
`;

const StatusMessage = styled.div`
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  &.success {
    background: #d1fae5;
    color: #065f46;
    border: 1px solid #a7f3d0;
  }
  
  &.error {
    background: #fee2e2;
    color: #991b1b;
    border: 1px solid #fca5a5;
  }
`;

const TemplateSelector = styled.div`
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 1rem;
  background: #f9fafb;
`;

const TemplateOption = styled.div`
  padding: 0.75rem;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  margin-bottom: 0.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #667eea;
    background: #f0f4ff;
  }
  
  &.selected {
    border-color: #667eea;
    background: #e0e7ff;
  }
`;

const TemplateName = styled.div`
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.25rem;
`;

const TemplateSubject = styled.div`
  font-size: 0.875rem;
  color: #6b7280;
`;

function EmailCampaignManager() {
  const [campaigns, setCampaigns] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [status, setStatus] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    html_content: '',
    target_groups: [],
    target_emails: [],
    scheduled_at: ''
  });

  useEffect(() => {
    loadCampaigns();
    loadTemplates();
  }, []);

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      const response = await emailCampaignsAPI.getCampaigns();
      setCampaigns(response.data.campaigns);
    } catch (error) {
      console.error('Error loading campaigns:', error);
      setStatus({
        type: 'error',
        message: 'Ошибка загрузки кампаний'
      });
    } finally {
      setLoading(false);
    }
  };

  const loadTemplates = async () => {
    try {
      const response = await emailCampaignsAPI.getTemplates();
      setTemplates(response.data.templates);
    } catch (error) {
      console.error('Error loading templates:', error);
    }
  };

  const handleAddCampaign = () => {
    setEditingCampaign(null);
    setFormData({
      name: '',
      subject: '',
      html_content: '',
      target_groups: [],
      target_emails: [],
      scheduled_at: ''
    });
    setShowModal(true);
  };

  const handleEditCampaign = (campaign) => {
    setEditingCampaign(campaign);
    setFormData({
      name: campaign.name,
      subject: campaign.subject,
      html_content: campaign.html_content,
      target_groups: campaign.target_groups || [],
      target_emails: campaign.target_emails || [],
      scheduled_at: campaign.scheduled_at ? campaign.scheduled_at.slice(0, 16) : ''
    });
    setShowModal(true);
  };

  const handleDeleteCampaign = async (campaignId) => {
    if (!window.confirm('Вы уверены, что хотите удалить эту кампанию?')) {
      return;
    }

    try {
      setLoading(true);
      await emailCampaignsAPI.deleteCampaign(campaignId);
      setStatus({
        type: 'success',
        message: 'Кампания успешно удалена'
      });
      loadCampaigns();
    } catch (error) {
      console.error('Error deleting campaign:', error);
      setStatus({
        type: 'error',
        message: 'Ошибка удаления кампании'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteCampaign = async (campaignId) => {
    if (!window.confirm('Вы уверены, что хотите запустить эту кампанию?')) {
      return;
    }

    try {
      setLoading(true);
      await emailCampaignsAPI.executeCampaign(campaignId);
      setStatus({
        type: 'success',
        message: 'Кампания запущена'
      });
      loadCampaigns();
    } catch (error) {
      console.error('Error executing campaign:', error);
      setStatus({
        type: 'error',
        message: 'Ошибка запуска кампании'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelCampaign = async (campaignId) => {
    if (!window.confirm('Вы уверены, что хотите отменить эту кампанию?')) {
      return;
    }

    try {
      setLoading(true);
      await emailCampaignsAPI.cancelCampaign(campaignId);
      setStatus({
        type: 'success',
        message: 'Кампания отменена'
      });
      loadCampaigns();
    } catch (error) {
      console.error('Error cancelling campaign:', error);
      setStatus({
        type: 'error',
        message: 'Ошибка отмены кампании'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      if (editingCampaign) {
        await emailCampaignsAPI.updateCampaign(editingCampaign.id, formData);
        setStatus({
          type: 'success',
          message: 'Кампания успешно обновлена'
        });
      } else {
        await emailCampaignsAPI.createCampaign(formData);
        setStatus({
          type: 'success',
          message: 'Кампания успешно создана'
        });
      }
      
      setShowModal(false);
      loadCampaigns();
      
      // Очищаем статус через 3 секунды
      setTimeout(() => setStatus(null), 3000);
      
    } catch (error) {
      console.error('Error saving campaign:', error);
      setStatus({
        type: 'error',
        message: 'Ошибка сохранения кампании'
      });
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

  const handleCheckboxChange = (group) => {
    setFormData(prev => ({
      ...prev,
      target_groups: prev.target_groups.includes(group)
        ? prev.target_groups.filter(g => g !== group)
        : [...prev.target_groups, group]
    }));
  };

  const handleTemplateSelect = (template) => {
    setFormData(prev => ({
      ...prev,
      name: template.name,
      subject: template.subject,
      html_content: template.html_content
    }));
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCampaign(null);
    setFormData({
      name: '',
      subject: '',
      html_content: '',
      target_groups: [],
      target_emails: [],
      scheduled_at: ''
    });
  };

  const getStatusText = (status) => {
    const statusMap = {
      draft: 'Черновик',
      scheduled: 'Запланировано',
      sending: 'Отправляется',
      completed: 'Завершено',
      completed_with_errors: 'Завершено с ошибками',
      cancelled: 'Отменено',
      failed: 'Ошибка'
    };
    return statusMap[status] || status;
  };

  if (loading && campaigns.length === 0) {
    return (
      <Container>
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          Загрузка кампаний...
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>Управление Email-кампаниями</Title>
        <AddButton onClick={handleAddCampaign}>
          <FaPlus />
          Создать кампанию
        </AddButton>
      </Header>

      {status && (
        <StatusMessage className={status.type}>
          {status.message}
        </StatusMessage>
      )}

      <CampaignGrid>
        {campaigns.map(campaign => (
          <CampaignCard key={campaign.id}>
            <CampaignHeader>
              <CampaignTitle>{campaign.name}</CampaignTitle>
              <CampaignActions>
                <ActionButton
                  className="view"
                  onClick={() => handleEditCampaign(campaign)}
                  title="Просмотр"
                >
                  <FaEye />
                </ActionButton>
                {['draft', 'scheduled'].includes(campaign.status) && (
                  <>
                    <ActionButton
                      className="edit"
                      onClick={() => handleEditCampaign(campaign)}
                      title="Редактировать"
                    >
                      <FaEdit />
                    </ActionButton>
                    <ActionButton
                      className="play"
                      onClick={() => handleExecuteCampaign(campaign.id)}
                      title="Запустить"
                    >
                      <FaPlay />
                    </ActionButton>
                  </>
                )}
                {['draft', 'scheduled'].includes(campaign.status) && (
                  <ActionButton
                    className="stop"
                    onClick={() => handleCancelCampaign(campaign.id)}
                    title="Отменить"
                  >
                    <FaStop />
                  </ActionButton>
                )}
                <ActionButton
                  className="delete"
                  onClick={() => handleDeleteCampaign(campaign.id)}
                  title="Удалить"
                >
                  <FaTrash />
                </ActionButton>
              </CampaignActions>
            </CampaignHeader>
            
            <CampaignMeta>
              <CampaignSubject>{campaign.subject}</CampaignSubject>
              <CampaignStatus style={getStatusColor(campaign.status)}>
                {getStatusText(campaign.status)}
              </CampaignStatus>
            </CampaignMeta>
            
            <CampaignTargets>
              {campaign.target_groups?.map(group => (
                <TargetTag key={group}>
                  <FaUsers />
                  {group === 'clients' ? 'Клиенты' : group === 'sellers' ? 'Продавцы' : group}
                </TargetTag>
              ))}
              {campaign.target_emails?.map(email => (
                <TargetTag key={email}>
                  <FaEnvelope />
                  {email}
                </TargetTag>
              ))}
            </CampaignTargets>
            
            <CampaignStats>
              <StatItem>
                <FaUsers />
                Всего: {campaign.total_recipients || 0}
              </StatItem>
              <StatItem>
                <FaEnvelope />
                Отправлено: {campaign.sent_count || 0}
              </StatItem>
              {campaign.failed_count > 0 && (
                <StatItem style={{ color: '#dc2626' }}>
                  Ошибки: {campaign.failed_count}
                </StatItem>
              )}
            </CampaignStats>
          </CampaignCard>
        ))}
      </CampaignGrid>

      {showModal && (
        <Modal>
          <ModalContent>
            <ModalHeader>
              <ModalTitle>
                {editingCampaign ? 'Редактировать кампанию' : 'Создать новую кампанию'}
              </ModalTitle>
              <CloseButton onClick={handleCloseModal}>
                <FaTimes />
              </CloseButton>
            </ModalHeader>

            <Form onSubmit={handleSubmit}>
              <FormGroup>
                <Label>Выберите шаблон</Label>
                <TemplateSelector>
                  {templates.map(template => (
                    <TemplateOption
                      key={template.id}
                      onClick={() => handleTemplateSelect(template)}
                      className={
                        formData.name === template.name &&
                        formData.subject === template.subject &&
                        formData.html_content === template.html_content
                          ? 'selected'
                          : ''
                      }
                    >
                      <TemplateName>{template.name}</TemplateName>
                      <TemplateSubject>{template.subject}</TemplateSubject>
                    </TemplateOption>
                  ))}
                </TemplateSelector>
              </FormGroup>

              <FormGroup>
                <Label>Название кампании *</Label>
                <Input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Введите название кампании"
                  required
                />
              </FormGroup>

              <FormGroup>
                <Label>Тема письма *</Label>
                <Input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  placeholder="Введите тему письма"
                  required
                />
              </FormGroup>

              <FormGroup>
                <Label>HTML-код *</Label>
                <TextArea
                  name="html_content"
                  value={formData.html_content}
                  onChange={handleInputChange}
                  placeholder="Введите HTML-код письма"
                  required
                />
              </FormGroup>

              <FormGroup>
                <Label>Целевые группы</Label>
                <CheckboxGroup>
                  <CheckboxItem>
                    <Checkbox
                      type="checkbox"
                      checked={formData.target_groups.includes('clients')}
                      onChange={() => handleCheckboxChange('clients')}
                    />
                    Клиенты
                  </CheckboxItem>
                  <CheckboxItem>
                    <Checkbox
                      type="checkbox"
                      checked={formData.target_groups.includes('sellers')}
                      onChange={() => handleCheckboxChange('sellers')}
                    />
                    Продавцы
                  </CheckboxItem>
                </CheckboxGroup>
              </FormGroup>

              <FormGroup>
                <Label>Дополнительные email адреса (через запятую)</Label>
                <Input
                  type="text"
                  name="target_emails"
                  value={formData.target_emails.join(', ')}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    target_emails: e.target.value.split(',').map(email => email.trim()).filter(Boolean)
                  }))}
                  placeholder="email1@example.com, email2@example.com"
                />
              </FormGroup>

              <FormGroup>
                <Label>Запланировать отправку (необязательно)</Label>
                <Input
                  type="datetime-local"
                  name="scheduled_at"
                  value={formData.scheduled_at}
                  onChange={handleInputChange}
                />
              </FormGroup>

              <ButtonGroup>
                <CancelButton type="button" onClick={handleCloseModal}>
                  Отмена
                </CancelButton>
                <SaveButton type="submit" disabled={loading}>
                  {loading ? 'Сохранение...' : (editingCampaign ? 'Обновить' : 'Создать')}
                </SaveButton>
              </ButtonGroup>
            </Form>
          </ModalContent>
        </Modal>
      )}
    </Container>
  );
}

export default EmailCampaignManager;
