import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaPlus, FaEdit, FaTrash, FaEye, FaSave, FaTimes } from 'react-icons/fa';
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

const TemplateGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const TemplateCard = styled.div`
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

const TemplateHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const TemplateTitle = styled.h3`
  margin: 0;
  color: #1f2937;
  font-size: 1.125rem;
  font-weight: 600;
  flex: 1;
`;

const TemplateActions = styled.div`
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
`;

const TemplateMeta = styled.div`
  margin-bottom: 1rem;
`;

const TemplateSubject = styled.p`
  margin: 0 0 0.5rem 0;
  color: #4b5563;
  font-size: 0.875rem;
  font-weight: 500;
`;

const TemplateCategory = styled.span`
  background: #e0e7ff;
  color: #3730a3;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
`;

const TemplateDescription = styled.p`
  margin: 0;
  color: #6b7280;
  font-size: 0.875rem;
  line-height: 1.5;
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
  max-width: 800px;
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

const PreviewContainer = styled.div`
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1rem;
  margin-top: 1rem;
`;

const PreviewTitle = styled.h4`
  margin: 0 0 1rem 0;
  color: #374151;
  font-size: 1rem;
  font-weight: 600;
`;

const PreviewFrame = styled.iframe`
  width: 100%;
  height: 400px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: white;
`;

function EmailTemplateManager() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [status, setStatus] = useState(null);
  const [templateVariables, setTemplateVariables] = useState(null);
  const [showVariables, setShowVariables] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    html_content: '',
    description: '',
    category: 'general'
  });

  useEffect(() => {
    loadTemplates();
    loadTemplateVariables();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const response = await emailCampaignsAPI.getTemplates();
      setTemplates(response.data.templates);
    } catch (error) {
      console.error('Error loading templates:', error);
      setStatus({
        type: 'error',
        message: 'Ошибка загрузки шаблонов'
      });
    } finally {
      setLoading(false);
    }
  };

  const loadTemplateVariables = async () => {
    try {
      const response = await emailCampaignsAPI.getTemplateVariables();
      setTemplateVariables(response.data.variables);
    } catch (error) {
      console.error('Error loading template variables:', error);
    }
  };

  const handleAddTemplate = () => {
    setEditingTemplate(null);
    setFormData({
      name: '',
      subject: '',
      html_content: '',
      description: '',
      category: 'general'
    });
    setShowModal(true);
  };

  const handleEditTemplate = (template) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      subject: template.subject,
      html_content: template.html_content,
      description: template.description || '',
      category: template.category
    });
    setShowModal(true);
  };

  const handleDeleteTemplate = async (templateId) => {
    if (!window.confirm('Вы уверены, что хотите удалить этот шаблон?')) {
      return;
    }

    try {
      setLoading(true);
      await emailCampaignsAPI.deleteTemplate(templateId);
      setStatus({
        type: 'success',
        message: 'Шаблон успешно удален'
      });
      loadTemplates();
    } catch (error) {
      console.error('Error deleting template:', error);
      setStatus({
        type: 'error',
        message: 'Ошибка удаления шаблона'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      if (editingTemplate) {
        await emailCampaignsAPI.updateTemplate(editingTemplate.id, formData);
        setStatus({
          type: 'success',
          message: 'Шаблон успешно обновлен'
        });
      } else {
        await emailCampaignsAPI.createTemplate(formData);
        setStatus({
          type: 'success',
          message: 'Шаблон успешно создан'
        });
      }
      
      setShowModal(false);
      loadTemplates();
      
      // Очищаем статус через 3 секунды
      setTimeout(() => setStatus(null), 3000);
      
    } catch (error) {
      console.error('Error saving template:', error);
      setStatus({
        type: 'error',
        message: 'Ошибка сохранения шаблона'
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

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingTemplate(null);
    setFormData({
      name: '',
      subject: '',
      html_content: '',
      description: '',
      category: 'general'
    });
  };

  const getCategoryColor = (category) => {
    const colors = {
      welcome: '#10b981',
      news: '#f59e0b',
      sellers: '#3b82f6',
      general: '#6b7280'
    };
    return colors[category] || colors.general;
  };

  if (loading && templates.length === 0) {
    return (
      <Container>
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          Загрузка шаблонов...
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>Управление Email-шаблонами</Title>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            onClick={() => setShowVariables(!showVariables)}
            style={{
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            📋 Переменные шаблона
          </button>
          <AddButton onClick={handleAddTemplate}>
            <FaPlus />
            Добавить шаблон
          </AddButton>
        </div>
      </Header>

      {status && (
        <StatusMessage className={status.type}>
          {status.message}
        </StatusMessage>
      )}

      {showVariables && templateVariables && (
        <div style={{
          background: '#f0f9ff',
          border: '1px solid #0ea5e9',
          borderRadius: '8px',
          padding: '1.5rem',
          marginBottom: '2rem'
        }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#0c4a6e' }}>
            📋 Доступные переменные для шаблонов
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
            {Object.entries(templateVariables).map(([category, variables]) => (
              <div key={category} style={{ background: 'white', padding: '1rem', borderRadius: '6px', border: '1px solid #e0e7ff' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', color: '#3730a3', textTransform: 'capitalize' }}>
                  {category === 'user' ? '👤 Пользователь' : 
                   category === 'platform' ? '🏢 Платформа' :
                   category === 'metrics' ? '📊 Метрики' :
                   category === 'campaign' ? '📧 Кампания' : category}
                </h4>
                <div style={{ fontSize: '0.875rem' }}>
                  {Object.entries(variables).map(([key, description]) => (
                    <div key={key} style={{ marginBottom: '0.5rem' }}>
                      <code style={{ 
                        background: '#f1f5f9', 
                        padding: '0.25rem 0.5rem', 
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        color: '#0f172a'
                      }}>
                        {`{{${key}}}`}
                      </code>
                      <span style={{ marginLeft: '0.5rem', color: '#64748b' }}>
                        {description}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#64748b' }}>
            <strong>💡 Как использовать:</strong> Вставьте переменную в HTML-код в формате <code>{`{{имя_переменной}}`}</code>. 
            Например: <code>{`Привет, {{user.name}}! У вас {{metrics.active_bookings}} активных заказов.`}</code>
          </div>
        </div>
      )}

      <TemplateGrid>
        {templates.map(template => (
          <TemplateCard key={template.id}>
            <TemplateHeader>
              <TemplateTitle>{template.name}</TemplateTitle>
              <TemplateActions>
                <ActionButton
                  className="view"
                  onClick={() => handleEditTemplate(template)}
                  title="Просмотр"
                >
                  <FaEye />
                </ActionButton>
                <ActionButton
                  className="edit"
                  onClick={() => handleEditTemplate(template)}
                  title="Редактировать"
                >
                  <FaEdit />
                </ActionButton>
                <ActionButton
                  className="delete"
                  onClick={() => handleDeleteTemplate(template.id)}
                  title="Удалить"
                >
                  <FaTrash />
                </ActionButton>
              </TemplateActions>
            </TemplateHeader>
            
            <TemplateMeta>
              <TemplateSubject>{template.subject}</TemplateSubject>
              <TemplateCategory style={{ backgroundColor: getCategoryColor(template.category) + '20', color: getCategoryColor(template.category) }}>
                {template.category}
              </TemplateCategory>
            </TemplateMeta>
            
            {template.description && (
              <TemplateDescription>{template.description}</TemplateDescription>
            )}
          </TemplateCard>
        ))}
      </TemplateGrid>

      {showModal && (
        <Modal>
          <ModalContent>
            <ModalHeader>
              <ModalTitle>
                {editingTemplate ? 'Редактировать шаблон' : 'Создать новый шаблон'}
              </ModalTitle>
              <CloseButton onClick={handleCloseModal}>
                <FaTimes />
              </CloseButton>
            </ModalHeader>

            <Form onSubmit={handleSubmit}>
              <FormGroup>
                <Label>Название шаблона *</Label>
                <Input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Введите название шаблона"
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
                <Label>Категория</Label>
                <Select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                >
                  <option value="general">Общие</option>
                  <option value="welcome">Приветствие</option>
                  <option value="news">Новости и акции</option>
                  <option value="sellers">Продавцам</option>
                </Select>
              </FormGroup>

              <FormGroup>
                <Label>Описание</Label>
                <Input
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Краткое описание шаблона"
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

              <ButtonGroup>
                <CancelButton type="button" onClick={handleCloseModal}>
                  Отмена
                </CancelButton>
                <SaveButton type="submit" disabled={loading}>
                  {loading ? 'Сохранение...' : (editingTemplate ? 'Обновить' : 'Создать')}
                </SaveButton>
              </ButtonGroup>
            </Form>

            {formData.html_content && (
              <PreviewContainer>
                <PreviewTitle>Предварительный просмотр:</PreviewTitle>
                <PreviewFrame
                  srcDoc={formData.html_content}
                  title="Preview"
                />
              </PreviewContainer>
            )}
          </ModalContent>
        </Modal>
      )}
    </Container>
  );
}

export default EmailTemplateManager;
