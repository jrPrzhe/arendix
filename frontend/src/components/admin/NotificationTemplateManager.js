import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { 
    FaPlus, 
    FaEdit, 
    FaTrash, 
    FaSave, 
    FaTimes, 
    FaEye, 
    FaFlask,
    FaArrowsAltV,
    FaEnvelope,
    FaBell,
    FaTelegram,
    FaUser,
    FaCog
} from 'react-icons/fa';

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
  display: flex;
  align-items: center;
  gap: 0.5rem;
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

const ProcessTable = styled.div`
  background: #f9fafb;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 2rem;
`;

const TableHeader = styled.div`
  display: grid;
  grid-template-columns: 50px 200px 200px 1fr 1fr 1fr 120px;
  background: #374151;
  color: white;
  padding: 1rem;
  font-weight: 600;
  gap: 1rem;
  align-items: center;
`;

const TableRow = styled.div`
  display: grid;
  grid-template-columns: 50px 200px 200px 1fr 1fr 1fr 120px;
  padding: 1rem;
  border-bottom: 1px solid #e5e7eb;
  gap: 1rem;
  align-items: center;
  background: white;
  
  &:nth-child(even) {
    background: #f9fafb;
  }
  
  &:hover {
    background: #f3f4f6;
  }
`;

const ProcessOrder = styled.div`
  font-weight: 600;
  color: #6b7280;
  text-align: center;
`;

const UserType = styled.div`
  font-weight: 500;
  color: #374151;
`;

const ActionType = styled.div`
  font-weight: 500;
  color: #374151;
`;

const TemplateCell = styled.div`
  max-height: 60px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
  
  &:hover {
    color: #3b82f6;
  }
`;

const Actions = styled.div`
  display: flex;
  gap: 0.5rem;
  justify-content: center;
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
  
  &.edit {
    color: #3b82f6;
    &:hover { background: #dbeafe; }
  }
  
  &.delete {
    color: #ef4444;
    &:hover { background: #fee2e2; }
  }
  
  &.test {
    color: #10b981;
    &:hover { background: #d1fae5; }
  }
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
  font-weight: 500;
  color: #374151;
`;

const Input = styled.input`
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const Textarea = styled.textarea`
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 1rem;
  min-height: 100px;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const Select = styled.select`
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const CheckboxGroup = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
`;

const Checkbox = styled.input`
  margin-right: 0.5rem;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1rem;
`;

const Button = styled.button`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &.primary {
    background: #3b82f6;
    color: white;
    
    &:hover {
      background: #2563eb;
    }
  }
  
  &.secondary {
    background: #6b7280;
    color: white;
    
    &:hover {
      background: #4b5563;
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

const StatusBadge = styled.span`
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
  
  &.enabled {
    background: #d1fae5;
    color: #065f46;
  }
  
  &.disabled {
    background: #fee2e2;
    color: #991b1b;
  }
`;

const TestResults = styled.div`
  background: #f3f4f6;
  border-radius: 6px;
  padding: 1rem;
  margin-top: 1rem;
`;

const TestResultItem = styled.div`
  margin-bottom: 1rem;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const TestResultLabel = styled.div`
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const TestResultContent = styled.div`
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  padding: 0.75rem;
  font-family: monospace;
  white-space: pre-wrap;
  max-height: 200px;
  overflow-y: auto;
`;

const NotificationTemplateManager = () => {
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState(null);
    const [showTestResults, setShowTestResults] = useState(false);
    const [testResults, setTestResults] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        user_type: 'client',
        action_type: '',
        process_order: 1,
        email_template: '',
        system_notification_template: '',
        telegram_template: '',
        email_enabled: true,
        system_notification_enabled: true,
        telegram_enabled: true,
        is_active: true
    });

    useEffect(() => {
        console.log('🚀 NotificationTemplateManager загружен');
        console.log('🔍 Проверка токена...');
        const token = localStorage.getItem('token');
        console.log('🔑 Токен при загрузке:', token ? 'Присутствует' : 'Отсутствует');
        
        if (token) {
            fetchTemplates();
        } else {
            console.error('❌ Токен не найден при загрузке компонента');
            setError('Требуется авторизация. Пожалуйста, войдите в систему.');
            setLoading(false);
        }
    }, []);

    const fetchTemplates = async () => {
        try {
            const token = localStorage.getItem('token');
            console.log('🔑 Токен из localStorage:', token ? token.substring(0, 20) + '...' : 'не найден');
            
            if (!token) {
                console.error('❌ Токен не найден');
                setError('Требуется авторизация. Пожалуйста, войдите в систему.');
                return;
            }

            console.log('📡 Отправка запроса к API...');
            const response = await fetch('http://localhost:3001/api/admin/notification-templates', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            console.log('📥 Ответ от API:', response.status, response.statusText);
            
            if (response.ok) {
                const data = await response.json();
                console.log('✅ Данные получены:', data);
                setTemplates(data.data || []);
            } else {
                const errorData = await response.json();
                console.error('❌ Ошибка загрузки шаблонов:', errorData);
                setError(errorData.error || 'Ошибка загрузки шаблонов');
            }
        } catch (error) {
            console.error('💥 Ошибка загрузки шаблонов:', error);
            setError('Ошибка загрузки шаблонов: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                alert('Требуется авторизация');
                return;
            }

            const url = editingTemplate 
                ? `http://localhost:3001/api/admin/notification-templates/${editingTemplate.id}`
                : 'http://localhost:3001/api/admin/notification-templates';
            
            const method = editingTemplate ? 'PUT' : 'POST';
            
            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });
            
            if (response.ok) {
                await fetchTemplates();
                setShowModal(false);
                resetForm();
            } else {
                const error = await response.json();
                alert(error.message || error.error || 'Ошибка сохранения');
            }
        } catch (error) {
            console.error('Ошибка сохранения:', error);
            alert('Ошибка сохранения: ' + error.message);
        }
    };

    const handleEdit = (template) => {
        setEditingTemplate(template);
        setFormData({
            name: template.name,
            description: template.description,
            user_type: template.user_type,
            action_type: template.action_type,
            process_order: template.process_order,
            email_template: template.email_template || '',
            system_notification_template: template.system_notification_template || '',
            telegram_template: template.telegram_template || '',
            email_enabled: template.email_enabled,
            system_notification_enabled: template.system_notification_enabled,
            telegram_enabled: template.telegram_enabled,
            is_active: template.is_active
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Вы уверены, что хотите удалить этот шаблон?')) return;
        
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                alert('Требуется авторизация');
                return;
            }

            const response = await fetch(`http://localhost:3001/api/admin/notification-templates/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                await fetchTemplates();
            } else {
                const error = await response.json();
                alert(error.message || error.error || 'Ошибка удаления');
            }
        } catch (error) {
            console.error('Ошибка удаления:', error);
            alert('Ошибка удаления: ' + error.message);
        }
    };

    const handleTest = async (template) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                alert('Требуется авторизация');
                return;
            }

            const response = await fetch(`http://localhost:3001/api/admin/notification-templates/${template.id}/test`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    test_data: {
                        client_name: 'Тестовый Клиент',
                        seller_name: 'Тестовый Продавец',
                        booking_id: 'TEST-12345'
                    }
                })
            });
            
            if (response.ok) {
                const data = await response.json();
                setTestResults(data.data);
                setShowTestResults(true);
            } else {
                const error = await response.json();
                alert(error.message || error.error || 'Ошибка тестирования');
            }
        } catch (error) {
            console.error('Ошибка тестирования:', error);
            alert('Ошибка тестирования: ' + error.message);
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            user_type: 'client',
            action_type: '',
            process_order: 1,
            email_template: '',
            system_notification_template: '',
            telegram_template: '',
            email_enabled: true,
            system_notification_enabled: true,
            telegram_enabled: true,
            is_active: true
        });
        setEditingTemplate(null);
    };

    const openCreateModal = () => {
        resetForm();
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        resetForm();
    };

    const getUserTypeLabel = (type) => {
        const labels = {
            'client': 'Покупатель',
            'seller': 'Продавец',
            'admin': 'Администратор'
        };
        return labels[type] || type;
    };

         const getActionTypeLabel = (action) => {
         const labels = {
             'booking_created': 'Создание бронирования',
             'new_booking_for_seller': 'Новый заказ для продавца',
             'contract_signed_by_client': 'Подписание договора клиентом',
             'contract_signed_by_seller': 'Подписание договора продавцом',
             'booking_confirmed': 'Подтверждение бронирования',
             'booking_confirmed_client': 'Получение подтверждения клиентом',
             'item_transferred': 'Передача товара',
             'item_returned': 'Возврат товара',
             'rental_completed': 'Завершение аренды',
             'payment_received': 'Получение оплаты',
             'payment_refunded': 'Возврат оплаты',
             'dispute_opened': 'Открытие спора',
             'dispute_resolved': 'Разрешение спора',
             'review_submitted': 'Отправка отзыва',
             'review_approved': 'Одобрение отзыва',
             'support_ticket_created': 'Создание тикета поддержки',
             'support_ticket_resolved': 'Решение тикета поддержки'
         };
         return labels[action] || action;
     };

    if (loading) {
        return <Container>Загрузка...</Container>;
    }

    if (error) {
        return (
            <Container>
                <div style={{ color: 'red', textAlign: 'center', padding: '2rem' }}>
                    <h3>Ошибка загрузки</h3>
                    <p>{error}</p>
                    <button 
                        onClick={() => {
                            setError(null);
                            fetchTemplates();
                        }}
                        style={{
                            background: '#3b82f6',
                            color: 'white',
                            border: 'none',
                            padding: '0.5rem 1rem',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        Попробовать снова
                    </button>
                </div>
            </Container>
        );
    }

    return (
        <Container>
            <Header>
                <Title>
                    <FaCog />
                    Управление шаблонами уведомлений
                </Title>
                <AddButton onClick={openCreateModal}>
                    <FaPlus />
                    Добавить шаблон
                </AddButton>
            </Header>

            <ProcessTable>
                <TableHeader>
                    <div>№</div>
                    <div>Пользователь</div>
                    <div>Действие</div>
                    <div>Email</div>
                    <div>Системное уведомление</div>
                    <div>Telegram</div>
                    <div>Действия</div>
                </TableHeader>
                
                {templates.map((template) => (
                    <TableRow key={template.id}>
                        <ProcessOrder>{template.process_order}</ProcessOrder>
                        <UserType>{getUserTypeLabel(template.user_type)}</UserType>
                        <ActionType>{getActionTypeLabel(template.action_type)}</ActionType>
                        <TemplateCell 
                            title={template.email_template || 'Шаблон не задан'}
                            onClick={() => handleEdit(template)}
                        >
                            {template.email_enabled ? (
                                <StatusBadge className="enabled">✓ Включен</StatusBadge>
                            ) : (
                                <StatusBadge className="disabled">✗ Отключен</StatusBadge>
                            )}
                            {template.email_template && (
                                <div style={{ marginTop: '0.5rem', fontSize: '0.875rem' }}>
                                    {template.email_template.substring(0, 50)}...
                                </div>
                            )}
                        </TemplateCell>
                        <TemplateCell 
                            title={template.system_notification_template || 'Шаблон не задан'}
                            onClick={() => handleEdit(template)}
                        >
                            {template.system_notification_enabled ? (
                                <StatusBadge className="enabled">✓ Включен</StatusBadge>
                            ) : (
                                <StatusBadge className="disabled">✗ Отключен</StatusBadge>
                            )}
                            {template.system_notification_template && (
                                <div style={{ marginTop: '0.5rem', fontSize: '0.875rem' }}>
                                    {template.system_notification_template.substring(0, 50)}...
                                </div>
                            )}
                        </TemplateCell>
                        <TemplateCell 
                            title={template.telegram_template || 'Шаблон не задан'}
                            onClick={() => handleEdit(template)}
                        >
                            {template.telegram_enabled ? (
                                <StatusBadge className="enabled">✓ Включен</StatusBadge>
                            ) : (
                                <StatusBadge className="disabled">✗ Отключен</StatusBadge>
                            )}
                            {template.telegram_template && (
                                <div style={{ marginTop: '0.5rem', fontSize: '0.875rem' }}>
                                    {template.telegram_template.substring(0, 50)}...
                                </div>
                            )}
                        </TemplateCell>
                        <Actions>
                            <ActionButton 
                                className="edit" 
                                onClick={() => handleEdit(template)}
                                title="Редактировать"
                            >
                                <FaEdit />
                            </ActionButton>
                            <ActionButton 
                                className="test" 
                                onClick={() => handleTest(template)}
                                title="Тестировать"
                            >
                                <FaFlask />
                            </ActionButton>
                            <ActionButton 
                                className="delete" 
                                onClick={() => handleDelete(template.id)}
                                title="Удалить"
                            >
                                <FaTrash />
                            </ActionButton>
                        </Actions>
                    </TableRow>
                ))}
            </ProcessTable>

            {/* Модальное окно для создания/редактирования */}
            {showModal && (
                <Modal>
                    <ModalContent>
                        <ModalHeader>
                            <ModalTitle>
                                {editingTemplate ? 'Редактировать шаблон' : 'Создать новый шаблон'}
                            </ModalTitle>
                            <CloseButton onClick={closeModal}>&times;</CloseButton>
                        </ModalHeader>
                        
                        <Form onSubmit={handleSubmit}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <FormGroup>
                                    <Label>Название</Label>
                                    <Input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        required
                                    />
                                </FormGroup>
                                
                                <FormGroup>
                                    <Label>Описание</Label>
                                    <Input
                                        type="text"
                                        value={formData.description}
                                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                                    />
                                </FormGroup>
                                
                                <FormGroup>
                                    <Label>Тип пользователя</Label>
                                    <Select
                                        value={formData.user_type}
                                        onChange={(e) => setFormData({...formData, user_type: e.target.value})}
                                        required
                                    >
                                        <option value="client">Покупатель</option>
                                        <option value="seller">Продавец</option>
                                        <option value="admin">Администратор</option>
                                    </Select>
                                </FormGroup>
                                
                                                                 <FormGroup>
                                     <Label>Тип действия</Label>
                                     <Select
                                         value={formData.action_type}
                                         onChange={(e) => setFormData({...formData, action_type: e.target.value})}
                                         required
                                     >
                                         <option value="">Выберите действие</option>
                                         <option value="booking_created">Создание бронирования</option>
                                         <option value="new_booking_for_seller">Новый заказ для продавца</option>
                                         <option value="contract_signed_by_client">Подписание договора клиентом</option>
                                         <option value="contract_signed_by_seller">Подписание договора продавцом</option>
                                         <option value="booking_confirmed">Подтверждение бронирования</option>
                                         <option value="booking_confirmed_client">Получение подтверждения клиентом</option>
                                         <option value="item_transferred">Передача товара</option>
                                         <option value="item_returned">Возврат товара</option>
                                         <option value="rental_completed">Завершение аренды</option>
                                         <option value="payment_received">Получение оплаты</option>
                                         <option value="payment_refunded">Возврат оплаты</option>
                                         <option value="dispute_opened">Открытие спора</option>
                                         <option value="dispute_resolved">Разрешение спора</option>
                                         <option value="review_submitted">Отправка отзыва</option>
                                         <option value="review_approved">Одобрение отзыва</option>
                                         <option value="support_ticket_created">Создание тикета поддержки</option>
                                         <option value="support_ticket_resolved">Решение тикета поддержки</option>
                                     </Select>
                                 </FormGroup>
                                
                                <FormGroup>
                                    <Label>Порядок в процессе</Label>
                                    <Input
                                        type="number"
                                        value={formData.process_order}
                                        onChange={(e) => setFormData({...formData, process_order: parseInt(e.target.value)})}
                                        required
                                        min="1"
                                    />
                                </FormGroup>
                            </div>
                            
                            <FormGroup>
                                <Label>Шаблон для Email</Label>
                                <Textarea
                                    value={formData.email_template}
                                    onChange={(e) => setFormData({...formData, email_template: e.target.value})}
                                    placeholder="Введите шаблон для email рассылки..."
                                />
                            </FormGroup>
                            
                            <FormGroup>
                                <Label>Шаблон для системного уведомления</Label>
                                <Textarea
                                    value={formData.system_notification_template}
                                    onChange={(e) => setFormData({...formData, system_notification_template: e.target.value})}
                                    placeholder="Введите шаблон для системного уведомления..."
                                />
                            </FormGroup>
                            
                            <FormGroup>
                                <Label>Шаблон для Telegram</Label>
                                <Textarea
                                    value={formData.telegram_template}
                                    onChange={(e) => setFormData({...formData, telegram_template: e.target.value})}
                                    placeholder="Введите шаблон для Telegram уведомления..."
                                />
                            </FormGroup>
                            
                            <CheckboxGroup>
                                <Label>
                                    <Checkbox
                                        type="checkbox"
                                        checked={formData.email_enabled}
                                        onChange={(e) => setFormData({...formData, email_enabled: e.target.checked})}
                                    />
                                    Email включен
                                </Label>
                                <Label>
                                    <Checkbox
                                        type="checkbox"
                                        checked={formData.system_notification_enabled}
                                        onChange={(e) => setFormData({...formData, system_notification_enabled: e.target.checked})}
                                    />
                                    Системные уведомления включены
                                </Label>
                                <Label>
                                    <Checkbox
                                        type="checkbox"
                                        checked={formData.telegram_enabled}
                                        onChange={(e) => setFormData({...formData, telegram_enabled: e.target.checked})}
                                    />
                                    Telegram включен
                                </Label>
                                <Label>
                                    <Checkbox
                                        type="checkbox"
                                        checked={formData.is_active}
                                        onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                                    />
                                    Шаблон активен
                                </Label>
                            </CheckboxGroup>
                            
                            <ButtonGroup>
                                <Button type="button" className="secondary" onClick={closeModal}>
                                    Отмена
                                </Button>
                                <Button type="submit" className="primary">
                                    {editingTemplate ? 'Сохранить' : 'Создать'}
                                </Button>
                            </ButtonGroup>
                        </Form>
                    </ModalContent>
                </Modal>
            )}

            {/* Модальное окно с результатами тестирования */}
            {showTestResults && testResults && (
                <Modal>
                    <ModalContent>
                        <ModalHeader>
                            <ModalTitle>Результаты тестирования шаблона</ModalTitle>
                            <CloseButton onClick={() => setShowTestResults(false)}>&times;</CloseButton>
                        </ModalHeader>
                        
                        <TestResults>
                            <TestResultItem>
                                <TestResultLabel>
                                    <FaEnvelope />
                                    Email шаблон
                                </TestResultLabel>
                                <TestResultContent>
                                    {testResults.test_results.email}
                                </TestResultContent>
                            </TestResultItem>
                            
                            <TestResultItem>
                                <TestResultLabel>
                                    <FaBell />
                                    Системное уведомление
                                </TestResultLabel>
                                <TestResultContent>
                                    {testResults.test_results.system_notification}
                                </TestResultContent>
                            </TestResultItem>
                            
                            <TestResultItem>
                                <TestResultLabel>
                                    <FaTelegram />
                                    Telegram шаблон
                                </TestResultLabel>
                                <TestResultContent>
                                    {testResults.test_results.telegram}
                                </TestResultContent>
                            </TestResultItem>
                        </TestResults>
                        
                        <ButtonGroup>
                            <Button 
                                type="button" 
                                className="primary" 
                                onClick={() => setShowTestResults(false)}
                            >
                                Закрыть
                            </Button>
                        </ButtonGroup>
                    </ModalContent>
                </Modal>
            )}
        </Container>
    );
};

export default NotificationTemplateManager;
