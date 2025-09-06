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

const TemplatesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
`;

const TemplateCard = styled.div`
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

const TemplateHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
`;

const TemplateName = styled.h3`
  color: #2c3e50;
  margin: 0;
  font-size: 1.1rem;
`;

const TemplateActions = styled.div`
  display: flex;
  gap: 8px;
`;

const ActionButton = styled.button`
  background: ${props => props.variant === 'danger' ? '#dc3545' : '#6c757d'};
  color: white;
  border: none;
  padding: 5px 10px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
  transition: background 0.3s ease;

  &:hover {
    background: ${props => props.variant === 'danger' ? '#c82333' : '#5a6268'};
  }
`;

const TemplateDescription = styled.p`
  color: #6c757d;
  font-size: 0.9rem;
  margin: 0 0 15px 0;
  line-height: 1.4;
`;

const TemplateText = styled.div`
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  padding: 15px;
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
  color: #495057;
  line-height: 1.4;
  max-height: 100px;
  overflow-y: auto;
  margin-bottom: 15px;
`;

const TemplateVariables = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 15px;
`;

const VariableTag = styled.span`
  background: #e3f2fd;
  color: #1976d2;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 500;
`;

const TemplateMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.8rem;
  color: #6c757d;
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
  max-width: 600px;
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
  font-family: 'Courier New', monospace;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: #0088cc;
    box-shadow: 0 0 0 2px rgba(0, 136, 204, 0.2);
  }
`;

const VariablesHelp = styled.div`
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  padding: 15px;
  margin-bottom: 20px;
`;

const VariablesTitle = styled.h4`
  color: #2c3e50;
  margin: 0 0 10px 0;
  font-size: 0.9rem;
`;

const VariablesList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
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

const PreviewButton = styled.button`
  background: #17a2b8;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  margin-top: 10px;
  transition: background 0.3s ease;
  
  &:hover {
    background: #138496;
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

const TelegramTemplateManager = () => {
  const [templates, setTemplates] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    template_text: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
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
    } finally {
      setLoading(false);
    }
  };

  const handleAddTemplate = () => {
    setEditingTemplate(null);
    setFormData({
      name: '',
      description: '',
      template_text: ''
    });
    setShowModal(true);
  };

  const handleEditTemplate = (template) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      description: template.description || '',
      template_text: template.template_text
    });
    setShowModal(true);
  };

  const handleDeleteTemplate = async (templateId) => {
    if (!window.confirm('Вы уверены, что хотите удалить этот шаблон?')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/telegram-campaigns/templates/${templateId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        await fetchTemplates();
      }
    } catch (error) {
      console.error('Ошибка удаления шаблона:', error);
    }
  };

  const handleSaveTemplate = async () => {
    if (!formData.name || !formData.template_text) {
      alert('Название и текст шаблона обязательны');
      return;
    }

    try {
      setLoading(true);
      const url = editingTemplate 
        ? `/api/admin/telegram-campaigns/templates/${editingTemplate.id}`
        : '/api/admin/telegram-campaigns/templates';
      
      const method = editingTemplate ? 'PUT' : 'POST';
      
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
        await fetchTemplates();
        alert(editingTemplate ? 'Шаблон обновлен успешно!' : 'Шаблон создан успешно!');
      } else {
        const errorData = await response.json();
        alert(`Ошибка: ${errorData.error || 'Неизвестная ошибка'}`);
      }
    } catch (error) {
      console.error('Ошибка сохранения шаблона:', error);
      alert('Ошибка сохранения шаблона');
    } finally {
      setLoading(false);
    }
  };

  const handlePreviewTemplate = () => {
    if (!formData.template_text) {
      alert('Сначала введите текст шаблона');
      return;
    }

    let previewText = formData.template_text;
    
    // Заменяем переменные на примеры
    previewText = previewText.replace(/\{\{first_name\}\}/g, 'Иван');
    previewText = previewText.replace(/\{\{last_name\}\}/g, 'Иванов');
    previewText = previewText.replace(/\{\{store_name\}\}/g, 'Магазин "Техника"');
    previewText = previewText.replace(/\{\{city\}\}/g, 'Москва');
    previewText = previewText.replace(/\{\{platform_name\}\}/g, 'Arenda Platform');
    previewText = previewText.replace(/\{\{current_date\}\}/g, new Date().toLocaleDateString('ru-RU'));
    previewText = previewText.replace(/\{\{support_email\}\}/g, 'support@arenda.com');
    previewText = previewText.replace(/\{\{campaign_name\}\}/g, 'Тестовая кампания');
    previewText = previewText.replace(/\{\{sender_name\}\}/g, 'Администратор');

    alert(`Предварительный просмотр шаблона:\n\n${previewText}`);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingTemplate(null);
    setFormData({
      name: '',
      description: '',
      template_text: ''
    });
  };

  const availableVariables = [
    { name: 'first_name', description: 'Имя пользователя' },
    { name: 'last_name', description: 'Фамилия пользователя' },
    { name: 'store_name', description: 'Название магазина' },
    { name: 'city', description: 'Город пользователя' },
    { name: 'platform_name', description: 'Название платформы' },
    { name: 'current_date', description: 'Текущая дата' },
    { name: 'support_email', description: 'Email поддержки' }
  ];

  if (loading && templates.length === 0) {
    return <div>Загрузка шаблонов...</div>;
  }

  return (
    <Container>
      <Header>
        <Title>Шаблоны сообщений</Title>
        <AddButton onClick={handleAddTemplate}>
          + Добавить шаблон
        </AddButton>
      </Header>

      <TemplatesGrid>
        {templates.map(template => (
          <TemplateCard key={template.id}>
            <TemplateHeader>
              <TemplateName>{template.name}</TemplateName>
              <TemplateActions>
                <ActionButton onClick={() => handleEditTemplate(template)}>
                  ✏️
                </ActionButton>
                <ActionButton 
                  variant="danger" 
                  onClick={() => handleDeleteTemplate(template.id)}
                >
                  🗑️
                </ActionButton>
              </TemplateActions>
            </TemplateHeader>
            
            {template.description && (
              <TemplateDescription>{template.description}</TemplateDescription>
            )}
            
            <TemplateText>{template.template_text}</TemplateText>
            
            <TemplateMeta>
              <span>Создан: {new Date(template.created_at).toLocaleDateString()}</span>
              <span>Автор: {template.creator_name || 'Неизвестно'}</span>
            </TemplateMeta>
          </TemplateCard>
        ))}
      </TemplatesGrid>

      {showModal && (
        <Modal>
          <ModalContent>
            <ModalHeader>
              <ModalTitle>
                {editingTemplate ? 'Редактировать шаблон' : 'Новый шаблон'}
              </ModalTitle>
              <CloseButton onClick={handleCloseModal}>&times;</CloseButton>
            </ModalHeader>

            <VariablesHelp>
              <VariablesTitle>Доступные переменные:</VariablesTitle>
              <VariablesList>
                {availableVariables.map(variable => (
                  <VariableTag key={variable.name} title={variable.description}>
                    {`{{${variable.name}}}`}
                  </VariableTag>
                ))}
              </VariablesList>
            </VariablesHelp>

            <FormGroup>
              <Label>Название шаблона *</Label>
              <Input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Введите название шаблона"
              />
            </FormGroup>

            <FormGroup>
              <Label>Описание</Label>
              <Input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Краткое описание шаблона"
              />
            </FormGroup>

            <FormGroup>
              <Label>Текст шаблона *</Label>
              <TextArea
                value={formData.template_text}
                onChange={(e) => setFormData({...formData, template_text: e.target.value})}
                placeholder="Введите текст сообщения. Используйте {{переменная}} для вставки динамического контента."
              />
              <PreviewButton onClick={handlePreviewTemplate} type="button">
                👁️ Предварительный просмотр
              </PreviewButton>
            </FormGroup>

            <ModalActions>
              <CancelButton onClick={handleCloseModal}>
                Отмена
              </CancelButton>
              <SaveButton onClick={handleSaveTemplate} disabled={loading}>
                {loading ? 'Сохранение...' : 'Сохранить'}
              </SaveButton>
            </ModalActions>
          </ModalContent>
        </Modal>
      )}
    </Container>
  );
};

export default TelegramTemplateManager;
