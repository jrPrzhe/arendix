import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { adminAPI } from '../../utils/api';

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
`;

const Title = styled.h1`
  margin: 0;
  color: #2d3748;
  font-size: 24px;
`;

const Button = styled.button`
  background: ${props => 
    props.variant === 'danger' ? '#e53e3e' :
    props.variant === 'success' ? '#38a169' :
    props.variant === 'secondary' ? '#718096' : '#3182ce'
  };
  color: white;
  border: none;
  padding: ${props => props.size === 'small' ? '6px 12px' : '12px 24px'};
  border-radius: 6px;
  cursor: pointer;
  font-size: ${props => props.size === 'small' ? '14px' : '16px'};
  transition: all 0.2s;

  &:hover {
    background: ${props => 
      props.variant === 'danger' ? '#c53030' :
      props.variant === 'success' ? '#2f855a' :
      props.variant === 'secondary' ? '#4a5568' : '#2c5aa0'
    };
  }

  &:disabled {
    background: #cbd5e0;
    cursor: not-allowed;
  }
`;

const TemplateGrid = styled.div`
  display: grid;
  gap: 20px;
  margin-bottom: 30px;
`;

const TemplateCard = styled.div`
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
`;

const TemplateHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
`;

const TemplateInfo = styled.div`
  flex: 1;
`;

const TemplateName = styled.h3`
  margin: 0 0 5px 0;
  color: #2d3748;
  font-size: 18px;
`;

const TemplateDescription = styled.p`
  margin: 0 0 10px 0;
  color: #4a5568;
  font-size: 14px;
`;

const TemplateType = styled.span`
  display: inline-block;
  background: ${props => 
    props.type === 'delivery' ? '#bee3f8' :
    props.type === 'pickup' ? '#c6f6d5' : '#fed7d7'
  };
  color: ${props => 
    props.type === 'delivery' ? '#2b6cb0' :
    props.type === 'pickup' ? '#2f855a' : '#c53030'
  };
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
`;

const TemplateActions = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const StatusBadge = styled.span`
  display: inline-block;
  background: ${props => props.active ? '#c6f6d5' : '#fed7d7'};
  color: ${props => props.active ? '#2f855a' : '#c53030'};
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  margin-left: 8px;
`;

const DefaultBadge = styled.span`
  display: inline-block;
  background: #ffd89b;
  color: #744210;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  margin-left: 8px;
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
  border-radius: 8px;
  padding: 20px;
  max-width: 90vw;
  max-height: 90vh;
  overflow-y: auto;
  width: ${props => props.large ? '800px' : '500px'};
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e2e8f0;
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 5px;
  font-weight: 600;
  color: #2d3748;
`;

const Input = styled.input`
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  font-size: 14px;

  &:focus {
    outline: none;
    border-color: #3182ce;
    box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  font-size: 14px;
  resize: vertical;
  min-height: 100px;

  &:focus {
    outline: none;
    border-color: #3182ce;
    box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  font-size: 14px;

  &:focus {
    outline: none;
    border-color: #3182ce;
    box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
  }
`;

const Checkbox = styled.input`
  margin-right: 8px;
`;

const HtmlEditor = styled.textarea`
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  font-size: 12px;
  font-family: 'Courier New', monospace;
  resize: vertical;
  min-height: 400px;

  &:focus {
    outline: none;
    border-color: #3182ce;
    box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
  }
`;

const PreviewContainer = styled.div`
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  padding: 20px;
  max-height: 400px;
  overflow-y: auto;
  background: #f9f9f9;
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
  font-size: 16px;
  color: #4a5568;
`;

const TabContainer = styled.div`
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  border-bottom: 2px solid #e2e8f0;
`;

const Tab = styled.button`
  padding: 12px 24px;
  background: none;
  border: none;
  border-bottom: 3px solid transparent;
  font-size: 16px;
  font-weight: 500;
  color: ${props => props.active ? '#3182ce' : '#4a5568'};
  border-bottom-color: ${props => props.active ? '#3182ce' : 'transparent'};
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    color: #3182ce;
    background: #f7fafc;
  }
`;

const VariablesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-top: 20px;
`;

const VariableCard = styled.div`
  background: #f9f9f9;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 20px;
`;

const VariableName = styled.div`
  font-family: 'Courier New', monospace;
  font-weight: bold;
  color: #2d3748;
  margin-bottom: 8px;
  padding: 4px 8px;
  background: #e2e8f0;
  border-radius: 4px;
  display: inline-block;
`;

const VariableDescription = styled.div`
  color: #4a5568;
  font-size: 14px;
  line-height: 1.5;
`;

const VariableExample = styled.div`
  margin-top: 10px;
  padding: 8px;
  background: #fff;
  border-left: 3px solid #3182ce;
  font-size: 13px;
  color: #2d3748;
`;

const CategoryHeader = styled.h3`
  color: #2d3748;
  margin: 30px 0 15px 0;
  padding-bottom: 10px;
  border-bottom: 1px solid #e2e8f0;
  font-size: 18px;
`;

const ContractTemplateManager = () => {
  const [activeTab, setActiveTab] = useState('templates');
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    template_type: 'delivery',
    html_content: '',
    is_active: true,
    is_default: false
  });

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3001/api/contract-templates', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Ошибка загрузки шаблонов');
      }

      const data = await response.json();
      setTemplates(data.templates);
    } catch (error) {
      console.error('Ошибка загрузки шаблонов:', error);
      setError('Ошибка загрузки шаблонов: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const url = editingTemplate 
        ? `http://localhost:3001/api/contract-templates/${editingTemplate.id}`
        : 'http://localhost:3001/api/contract-templates';
      
      const method = editingTemplate ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Ошибка сохранения шаблона');
      }

      await loadTemplates();
      setShowModal(false);
      setEditingTemplate(null);
      setFormData({
        name: '',
        description: '',
        template_type: 'delivery',
        html_content: '',
        is_active: true,
        is_default: false
      });
    } catch (error) {
      console.error('Ошибка сохранения шаблона:', error);
      setError('Ошибка сохранения шаблона: ' + error.message);
    }
  };

  const handleEdit = (template) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      description: template.description || '',
      template_type: template.template_type,
      html_content: template.html_content,
      is_active: template.is_active,
      is_default: template.is_default
    });
    setShowModal(true);
  };

  const handleDelete = async (template) => {
    if (!window.confirm(`Удалить шаблон "${template.name}"?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3001/api/contract-templates/${template.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Ошибка удаления шаблона');
      }

      await loadTemplates();
    } catch (error) {
      console.error('Ошибка удаления шаблона:', error);
      setError('Ошибка удаления шаблона: ' + error.message);
    }
  };

  const handleSetDefault = async (template) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3001/api/contract-templates/${template.id}/set-default`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Ошибка установки шаблона по умолчанию');
      }

      await loadTemplates();
    } catch (error) {
      console.error('Ошибка установки шаблона по умолчанию:', error);
      setError('Ошибка установки шаблона по умолчанию: ' + error.message);
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'delivery': return 'Доставка';
      case 'pickup': return 'Самовывоз';
      case 'both': return 'Доставка/Самовывоз';
      default: return type;
    }
  };

  // Данные о переменных для шаблонов
  const templateVariables = {
    basic: {
      title: 'Основная информация',
      variables: [
        {
          name: '{Номер_договора}',
          description: 'Уникальный номер договора',
          example: 'Например: ARD-2024-001'
        },
        {
          name: '{Дата_подписания_ДД_ММ_ГГГГ}',
          description: 'Дата подписания договора в формате день.месяц.год',
          example: 'Например: 15.01.2024'
        },
        {
          name: '{Город_подписания}',
          description: 'Город, где подписывается договор',
          example: 'Например: Москва'
        },
        {
          name: '{Название_платформы}',
          description: 'Название платформы',
          example: 'Например: Арендикс'
        }
      ]
    },
    parties: {
      title: 'Информация о сторонах',
      variables: [
        {
          name: '{ФИО_Арендодателя_или_НаименованиеЮЛ}',
          description: 'Полное имя продавца или название организации',
          example: 'Например: Иванов Иван Иванович или ООО "Декор Сервис"'
        },
        {
          name: '{ФИО_Арендатора}',
          description: 'Полное имя клиента',
          example: 'Например: Смирнов Петр Александрович'
        },
        {
          name: '{Телефон_Арендодателя}',
          description: 'Телефон продавца',
          example: 'Например: +7 (999) 123-45-67'
        },
        {
          name: '{Email_Арендодателя}',
          description: 'Email продавца',
          example: 'Например: seller@example.com'
        },
        {
          name: '{Телефон_Арендатора}',
          description: 'Телефон клиента',
          example: 'Например: +7 (999) 987-65-43'
        },
        {
          name: '{Email_Арендатора}',
          description: 'Email клиента',
          example: 'Например: client@example.com'
        }
      ]
    },
    product: {
      title: 'Информация о товаре',
      variables: [
        {
          name: '{Название_декора}',
          description: 'Название арендуемого товара',
          example: 'Например: Арка свадебная белая с цветами'
        },
        {
          name: '{Количество}',
          description: 'Количество арендуемого товара',
          example: 'Например: 1 шт.'
        },
        {
          name: '{Количество_суток}',
          description: 'Количество дней аренды',
          example: 'Например: 3'
        }
      ]
    },
    delivery: {
      title: 'Информация о доставке',
      variables: [
        {
          name: '{Адрес_доставки}',
          description: 'Адрес доставки товара',
          example: 'Например: г. Москва, ул. Пушкина, д. 10'
        },
        {
          name: '{Стоимость_доставки}',
          description: 'Стоимость доставки',
          example: 'Например: 1500'
        },
        {
          name: '{Время_доставки}',
          description: 'Время доставки',
          example: 'Например: с 10:00 до 18:00'
        }
      ]
    },
    pickup: {
      title: 'Информация о самовывозе',
      variables: [
        {
          name: '{Адрес_самовывоза}',
          description: 'Адрес склада для самовывоза',
          example: 'Например: г. Москва, ул. Складская, д. 5'
        },
        {
          name: '{Время_работы_склада}',
          description: 'Время работы склада',
          example: 'Например: Пн-Пт с 9:00 до 18:00'
        },
        {
          name: '{Контактное_лицо_выдача}',
          description: 'Контактное лицо для выдачи',
          example: 'Например: Петров П.П.'
        }
      ]
    },
    dates: {
      title: 'Даты аренды',
      variables: [
        {
          name: '{Дата_начала_ДД_ММ_ГГГГ}',
          description: 'Дата начала аренды',
          example: 'Например: 20.01.2024'
        },
        {
          name: '{Дата_окончания_ДД_ММ_ГГГГ}',
          description: 'Дата окончания аренды',
          example: 'Например: 23.01.2024'
        }
      ]
    },
    financial: {
      title: 'Финансовая информация',
      variables: [
        {
          name: '{Сумма_аренды}',
          description: 'Стоимость аренды',
          example: 'Например: 5000'
        },
        {
          name: '{Общая_стоимость}',
          description: 'Общая стоимость с доставкой',
          example: 'Например: 6500'
        },
        {
          name: '{Сумма_залога}',
          description: 'Сумма залога',
          example: 'Например: 3000'
        }
      ]
    },
    signature: {
      title: 'Информация о подписании',
      variables: [
        {
          name: '{Согласие_продавца}',
          description: 'Отметка о согласии продавца',
          example: 'Например: ✅ СОГЛАСЕН'
        },
        {
          name: '{Дата_согласия_продавца}',
          description: 'Дата согласия продавца',
          example: 'Например: 15.01.2024 14:30'
        },
        {
          name: '{Согласие_клиента}',
          description: 'Отметка о согласии клиента',
          example: 'Например: ✅ СОГЛАСЕН'
        },
        {
          name: '{Дата_согласия_клиента}',
          description: 'Дата согласия клиента',
          example: 'Например: 15.01.2024 12:00'
        },
        {
          name: '{Дата_и_время_подписания_полностью}',
          description: 'Полная дата и время подписания',
          example: 'Например: 15 января 2024 г. 14:30:25'
        }
      ]
    }
  };

  const renderVariables = () => (
    <div>
      <Header>
        <Title>Переменные для шаблонов договоров</Title>
      </Header>
      
      <p style={{ color: '#4a5568', marginBottom: '30px', lineHeight: '1.6' }}>
        Используйте эти переменные в HTML-шаблонах договоров. При создании реального договора они будут заменены на актуальные данные.
        Переменные нужно указывать точно как показано, включая фигурные скобки.
      </p>

      {Object.entries(templateVariables).map(([categoryKey, category]) => (
        <div key={categoryKey}>
          <CategoryHeader>{category.title}</CategoryHeader>
          <VariablesGrid>
            {category.variables.map((variable, index) => (
              <VariableCard key={index}>
                <VariableName>{variable.name}</VariableName>
                <VariableDescription>{variable.description}</VariableDescription>
                <VariableExample>
                  <strong>Пример:</strong> {variable.example}
                </VariableExample>
              </VariableCard>
            ))}
          </VariablesGrid>
        </div>
      ))}
    </div>
  );

  if (loading) {
    return <LoadingSpinner>Загрузка шаблонов...</LoadingSpinner>;
  }

  return (
    <Container>
      <TabContainer>
        <Tab 
          active={activeTab === 'templates'} 
          onClick={() => setActiveTab('templates')}
        >
          📄 Шаблоны договоров
        </Tab>
        <Tab 
          active={activeTab === 'variables'} 
          onClick={() => setActiveTab('variables')}
        >
          🔧 Переменные
        </Tab>
      </TabContainer>

      {activeTab === 'templates' && (
        <>
          <Header>
            <Title>Управление шаблонами договоров</Title>
            <Button onClick={() => setShowModal(true)}>
              + Создать шаблон
            </Button>
          </Header>

      {error && (
        <div style={{ 
          background: '#fed7d7', 
          color: '#c53030', 
          padding: '10px', 
          borderRadius: '4px', 
          marginBottom: '20px' 
        }}>
          {error}
        </div>
      )}

      <TemplateGrid>
        {templates.map(template => (
          <TemplateCard key={template.id}>
            <TemplateHeader>
              <TemplateInfo>
                <TemplateName>
                  {template.name}
                  {template.is_default && <DefaultBadge>По умолчанию</DefaultBadge>}
                  <StatusBadge active={template.is_active}>
                    {template.is_active ? 'Активен' : 'Неактивен'}
                  </StatusBadge>
                </TemplateName>
                <TemplateDescription>{template.description}</TemplateDescription>
                <TemplateType type={template.template_type}>
                  {getTypeLabel(template.template_type)}
                </TemplateType>
              </TemplateInfo>
              <TemplateActions>
                <Button 
                  size="small" 
                  onClick={() => handleEdit(template)}
                >
                  Редактировать
                </Button>
                {!template.is_default && (
                  <Button 
                    size="small" 
                    variant="success"
                    onClick={() => handleSetDefault(template)}
                  >
                    Сделать основным
                  </Button>
                )}
                <Button 
                  size="small" 
                  variant="danger"
                  onClick={() => handleDelete(template)}
                >
                  Удалить
                </Button>
              </TemplateActions>
            </TemplateHeader>
          </TemplateCard>
        ))}
      </TemplateGrid>

      {showModal && (
        <Modal onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <ModalContent large>
            <ModalHeader>
              <h3>{editingTemplate ? 'Редактирование шаблона' : 'Создание шаблона'}</h3>
              <Button 
                variant="secondary" 
                size="small"
                onClick={() => setShowModal(false)}
              >
                ✕
              </Button>
            </ModalHeader>

            <form onSubmit={handleSubmit}>
              <FormGroup>
                <Label>Название шаблона *</Label>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                />
              </FormGroup>

              <FormGroup>
                <Label>Описание</Label>
                <TextArea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows={3}
                />
              </FormGroup>

              <FormGroup>
                <Label>Тип доставки *</Label>
                <Select
                  value={formData.template_type}
                  onChange={(e) => setFormData({...formData, template_type: e.target.value})}
                  required
                >
                  <option value="delivery">Доставка</option>
                  <option value="pickup">Самовывоз</option>
                  <option value="both">Доставка или самовывоз</option>
                </Select>
              </FormGroup>

              <FormGroup>
                <Label>HTML содержимое *</Label>
                <HtmlEditor
                  value={formData.html_content}
                  onChange={(e) => setFormData({...formData, html_content: e.target.value})}
                  placeholder="Введите HTML код шаблона договора..."
                  required
                />
                <div style={{ marginTop: '10px' }}>
                  <Button 
                    type="button"
                    variant="secondary"
                    size="small"
                    onClick={() => setShowPreview(!showPreview)}
                  >
                    {showPreview ? 'Скрыть превью' : 'Показать превью'}
                  </Button>
                </div>
                {showPreview && (
                  <PreviewContainer>
                    <div dangerouslySetInnerHTML={{ __html: formData.html_content }} />
                  </PreviewContainer>
                )}
              </FormGroup>

              <FormGroup>
                <Label>
                  <Checkbox
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                  />
                  Активный шаблон
                </Label>
              </FormGroup>

              <FormGroup>
                <Label>
                  <Checkbox
                    type="checkbox"
                    checked={formData.is_default}
                    onChange={(e) => setFormData({...formData, is_default: e.target.checked})}
                  />
                  Шаблон по умолчанию для данного типа доставки
                </Label>
              </FormGroup>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <Button 
                  type="button"
                  variant="secondary"
                  onClick={() => setShowModal(false)}
                >
                  Отмена
                </Button>
                <Button type="submit">
                  {editingTemplate ? 'Сохранить' : 'Создать'}
                </Button>
              </div>
            </form>
          </ModalContent>
        </Modal>
      )}
      </>
    )}

    {activeTab === 'variables' && renderVariables()}
    </Container>
  );
};

export default ContractTemplateManager;
