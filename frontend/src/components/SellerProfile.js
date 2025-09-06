import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { sellerAPI } from '../utils/api';
import { apiUtils } from '../utils/api';
import TelegramIntegration from './seller/TelegramIntegration';

// Styled Components (использующие дизайн из SellerSettingsContent)
const ProfileContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const TabContainer = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
`;

const TabNavigation = styled.div`
  display: flex;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
`;

const TabButton = styled.button`
  flex: 1;
  padding: 1rem 1.5rem;
  background: ${props => props.active ? 'white' : 'transparent'};
  border: none;
  border-bottom: 3px solid ${props => props.active ? '#3b82f6' : 'transparent'};
  color: ${props => props.active ? '#3b82f6' : '#64748b'};
  font-weight: ${props => props.active ? '600' : '500'};
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 0.9rem;

  &:hover {
    background: ${props => props.active ? 'white' : '#f1f5f9'};
    color: ${props => props.active ? '#3b82f6' : '#475569'};
  }

  @media (max-width: 768px) {
    flex-direction: column;
    padding: 0.75rem 0.5rem;
    font-size: 0.8rem;
  }
`;

const TabContent = styled.div`
  padding: 2rem;
  display: ${props => props.active ? 'block' : 'none'};
  max-height: 600px;
  overflow-y: auto;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const SettingsSection = styled.div`
  margin-bottom: 2rem;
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

const ProfileGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-weight: 500;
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
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }

  &:disabled {
    background-color: #f9fafb;
    color: #6b7280;
    cursor: not-allowed;
  }
`;

const TextArea = styled.textarea`
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  min-height: 80px;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const SubmitButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: #10b981;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  align-self: flex-start;
  
  &:hover {
    background: #059669;
  }
  
  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }
`;

const Message = styled.div`
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  
  &.success {
    background: #dcfce7;
    color: #166534;
    border: 1px solid #bbf7d0;
  }
  
  &.error {
    background: #fef2f2;
    color: #dc2626;
    border: 1px solid #fecaca;
  }
`;

const SellerProfile = () => {
  const [activeTab, setActiveTab] = useState('basic');
  const [loading, setLoading] = useState({
    basic: false,
    company: false,
    banking: false
  });
  const [success, setSuccess] = useState({
    basic: false,
    company: false,
    banking: false
  });
  const [error, setError] = useState('');
  const [profile, setProfile] = useState({});

  // Формы для каждой вкладки
  const [basicForm, setBasicForm] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    store_name: '',
    city: '',
    address: '',
    bio: ''
  });

  const [companyForm, setCompanyForm] = useState({
    company_inn: '',
    company_name: '',
    company_legal_form: '',
    company_ogrn: '',
    company_kpp: '',
    company_phone: '',
    company_address: '',
    company_email: '',
    company_website: '',
    company_registration_date: '',
    company_description: ''
  });

  const [bankingForm, setBankingForm] = useState({
    company_bank_name: '',
    company_bank_account: '',
    company_bank_bik: '',
    company_bank_correspondent_account: ''
  });

  // Загрузка профиля
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await sellerAPI.getProfile();
      if (response.data.success) {
        const data = response.data.profile;
        setProfile(data);
        
        // Заполняем формы
        setBasicForm({
          first_name: data.first_name || '',
          last_name: data.last_name || '',
          phone: data.phone || '',
          store_name: data.store_name || '',
          city: data.city || '',
          address: data.address || '',
          bio: data.bio || ''
        });

        setCompanyForm({
          company_inn: data.company_inn || '',
          company_name: data.company_name || '',
          company_legal_form: data.company_legal_form || '',
          company_ogrn: data.company_ogrn || '',
          company_kpp: data.company_kpp || '',
          company_phone: data.company_phone || '',
          company_address: data.company_address || '',
          company_email: data.company_email || '',
          company_website: data.company_website || '',
          company_registration_date: data.company_registration_date || '',
          company_description: data.company_description || ''
        });

        setBankingForm({
          company_bank_name: data.company_bank_name || '',
          company_bank_account: data.company_bank_account || '',
          company_bank_bik: data.company_bank_bik || '',
          company_bank_correspondent_account: data.company_bank_correspondent_account || ''
        });
      }
    } catch (error) {
      setError(apiUtils.handleError(error));
    }
  };

  // Обработчики изменений форм
  const handleBasicChange = (e) => {
    setBasicForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleCompanyChange = (e) => {
    setCompanyForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleBankingChange = (e) => {
    setBankingForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  // Обработчики отправки форм
  const handleBasicSubmit = async (e) => {
    e.preventDefault();
    setLoading(prev => ({ ...prev, basic: true }));
    setError('');
    setSuccess(prev => ({ ...prev, basic: false }));

    try {
      const response = await sellerAPI.updateProfile(basicForm);
      if (response.data.success) {
        setSuccess(prev => ({ ...prev, basic: true }));
        setTimeout(() => setSuccess(prev => ({ ...prev, basic: false })), 3000);
        await loadProfile(); // Перезагружаем профиль
      }
    } catch (error) {
      setError(apiUtils.handleError(error));
    } finally {
      setLoading(prev => ({ ...prev, basic: false }));
    }
  };

  const handleCompanySubmit = async (e) => {
    e.preventDefault();
    setLoading(prev => ({ ...prev, company: true }));
    setError('');
    setSuccess(prev => ({ ...prev, company: false }));

    try {
      const response = await sellerAPI.updateProfile(companyForm);
      if (response.data.success) {
        setSuccess(prev => ({ ...prev, company: true }));
        setTimeout(() => setSuccess(prev => ({ ...prev, company: false })), 3000);
        await loadProfile(); // Перезагружаем профиль
      }
    } catch (error) {
      setError(apiUtils.handleError(error));
    } finally {
      setLoading(prev => ({ ...prev, company: false }));
    }
  };

  const handleBankingSubmit = async (e) => {
    e.preventDefault();
    setLoading(prev => ({ ...prev, banking: true }));
    setError('');
    setSuccess(prev => ({ ...prev, banking: false }));

    try {
      const response = await sellerAPI.updateProfile(bankingForm);
      if (response.data.success) {
        setSuccess(prev => ({ ...prev, banking: true }));
        setTimeout(() => setSuccess(prev => ({ ...prev, banking: false })), 3000);
        await loadProfile(); // Перезагружаем профиль
      }
    } catch (error) {
      setError(apiUtils.handleError(error));
    } finally {
      setLoading(prev => ({ ...prev, banking: false }));
    }
  };

  // Компоненты вкладок
  const renderBasicInfo = () => (
    <Form onSubmit={handleBasicSubmit}>
      {success.basic && (
        <Message className="success">✅ Основная информация успешно сохранена!</Message>
      )}
      
      <ProfileGrid>
        <FormGroup>
          <Label>Имя</Label>
          <Input 
            type="text" 
            name="first_name"
            value={basicForm.first_name}
            onChange={handleBasicChange}
            placeholder="Введите имя"
          />
        </FormGroup>
        <FormGroup>
          <Label>Фамилия</Label>
          <Input 
            type="text" 
            name="last_name"
            value={basicForm.last_name}
            onChange={handleBasicChange}
            placeholder="Введите фамилию"
          />
        </FormGroup>
        <FormGroup>
          <Label>Email (неизменяемый)</Label>
          <Input 
            type="email" 
            value={profile.email || ''} 
            disabled 
          />
        </FormGroup>
        <FormGroup>
          <Label>Телефон</Label>
          <Input 
            type="tel" 
            name="phone"
            value={basicForm.phone}
            onChange={handleBasicChange}
            placeholder="Введите номер телефона"
          />
        </FormGroup>
        <FormGroup>
          <Label>Название магазина</Label>
          <Input 
            type="text" 
            name="store_name"
            value={basicForm.store_name}
            onChange={handleBasicChange}
            placeholder="Введите название магазина"
          />
        </FormGroup>
        <FormGroup>
          <Label>Город</Label>
          <Input 
            type="text" 
            name="city"
            value={basicForm.city}
            onChange={handleBasicChange}
            placeholder="Введите город"
          />
        </FormGroup>
      </ProfileGrid>
      
      <FormGroup>
        <Label>Адрес</Label>
        <Input 
          type="text" 
          name="address"
          value={basicForm.address}
          onChange={handleBasicChange}
          placeholder="Введите адрес"
        />
      </FormGroup>
      
      <FormGroup>
        <Label>О себе</Label>
        <TextArea 
          name="bio"
          value={basicForm.bio}
          onChange={handleBasicChange}
          placeholder="Расскажите о себе и своем магазине"
          rows={3}
        />
      </FormGroup>

      <SubmitButton type="submit" disabled={loading.basic}>
        {loading.basic ? '💾 Сохранение...' : '💾 Сохранить основную информацию'}
      </SubmitButton>
    </Form>
  );

  const renderCompanyInfo = () => (
    <Form onSubmit={handleCompanySubmit}>
      {success.company && (
        <Message className="success">✅ Информация о компании успешно сохранена!</Message>
      )}
      
      <ProfileGrid>
        <FormGroup>
          <Label>ИНН</Label>
          <Input 
            type="text" 
            name="company_inn"
            value={companyForm.company_inn}
            onChange={handleCompanyChange}
            placeholder="Введите ИНН (10 или 12 цифр)"
            maxLength={12}
          />
        </FormGroup>
        <FormGroup>
          <Label>Название компании</Label>
          <Input 
            type="text" 
            name="company_name"
            value={companyForm.company_name}
            onChange={handleCompanyChange}
            placeholder="Введите название компании"
          />
        </FormGroup>
        <FormGroup>
          <Label>Правовая форма</Label>
          <Input 
            type="text" 
            name="company_legal_form"
            value={companyForm.company_legal_form}
            onChange={handleCompanyChange}
            placeholder="ООО, ИП, АО и т.д."
          />
        </FormGroup>
      </ProfileGrid>
      
      <ProfileGrid>
        <FormGroup>
          <Label>ОГРН</Label>
          <Input 
            type="text" 
            name="company_ogrn"
            value={companyForm.company_ogrn}
            onChange={handleCompanyChange}
            placeholder="Введите ОГРН"
            maxLength={15}
          />
        </FormGroup>
        <FormGroup>
          <Label>КПП</Label>
          <Input 
            type="text" 
            name="company_kpp"
            value={companyForm.company_kpp}
            onChange={handleCompanyChange}
            placeholder="Введите КПП"
            maxLength={9}
          />
        </FormGroup>
        <FormGroup>
          <Label>Телефон компании</Label>
          <Input 
            type="tel" 
            name="company_phone"
            value={companyForm.company_phone}
            onChange={handleCompanyChange}
            placeholder="Введите телефон компании"
          />
        </FormGroup>
      </ProfileGrid>
      
      <FormGroup>
        <Label>Юридический адрес</Label>
        <TextArea 
          name="company_address"
          value={companyForm.company_address}
          onChange={handleCompanyChange}
          placeholder="Введите юридический адрес компании"
          rows={2}
        />
      </FormGroup>
      
      <ProfileGrid>
        <FormGroup>
          <Label>Email компании</Label>
          <Input 
            type="email" 
            name="company_email"
            value={companyForm.company_email}
            onChange={handleCompanyChange}
            placeholder="Введите email компании"
          />
        </FormGroup>
        <FormGroup>
          <Label>Веб-сайт компании</Label>
          <Input 
            type="url" 
            name="company_website"
            value={companyForm.company_website}
            onChange={handleCompanyChange}
            placeholder="https://example.com"
          />
        </FormGroup>
        <FormGroup>
          <Label>Дата регистрации компании</Label>
          <Input 
            type="date" 
            name="company_registration_date"
            value={companyForm.company_registration_date}
            onChange={handleCompanyChange}
          />
        </FormGroup>
      </ProfileGrid>
      
      <FormGroup>
        <Label>Описание деятельности</Label>
        <TextArea 
          name="company_description"
          value={companyForm.company_description}
          onChange={handleCompanyChange}
          placeholder="Опишите деятельность вашей компании"
          rows={3}
        />
      </FormGroup>

      <SubmitButton type="submit" disabled={loading.company}>
        {loading.company ? '💾 Сохранение...' : '💾 Сохранить информацию о компании'}
      </SubmitButton>
    </Form>
  );

  const renderBankingInfo = () => (
    <Form onSubmit={handleBankingSubmit}>
      {success.banking && (
        <Message className="success">✅ Банковские реквизиты успешно сохранены!</Message>
      )}
      
      <ProfileGrid>
        <FormGroup>
          <Label>Название банка</Label>
          <Input 
            type="text" 
            name="company_bank_name"
            value={bankingForm.company_bank_name}
            onChange={handleBankingChange}
            placeholder="Введите название банка"
          />
        </FormGroup>
        <FormGroup>
          <Label>Расчетный счет</Label>
          <Input 
            type="text" 
            name="company_bank_account"
            value={bankingForm.company_bank_account}
            onChange={handleBankingChange}
            placeholder="Введите расчетный счет"
            maxLength={20}
          />
        </FormGroup>
        <FormGroup>
          <Label>БИК банка</Label>
          <Input 
            type="text" 
            name="company_bank_bik"
            value={bankingForm.company_bank_bik}
            onChange={handleBankingChange}
            placeholder="Введите БИК банка"
            maxLength={9}
          />
        </FormGroup>
        <FormGroup>
          <Label>Корреспондентский счет</Label>
          <Input 
            type="text" 
            name="company_bank_correspondent_account"
            value={bankingForm.company_bank_correspondent_account}
            onChange={handleBankingChange}
            placeholder="Введите корреспондентский счет"
            maxLength={20}
          />
        </FormGroup>
      </ProfileGrid>

      <SubmitButton type="submit" disabled={loading.banking}>
        {loading.banking ? '💾 Сохранение...' : '💾 Сохранить банковские реквизиты'}
      </SubmitButton>
    </Form>
  );



  return (
    <ProfileContainer>
      {error && <Message className="error">{error}</Message>}
      
      <TabContainer>
        <TabNavigation>
          <TabButton 
            active={activeTab === 'basic'} 
            onClick={() => setActiveTab('basic')}
          >
            👤 Основная информация
          </TabButton>
          <TabButton 
            active={activeTab === 'company'} 
            onClick={() => setActiveTab('company')}
          >
            🏢 Информация о компании
          </TabButton>
          <TabButton 
            active={activeTab === 'banking'} 
            onClick={() => setActiveTab('banking')}
          >
            🏦 Банковские реквизиты
          </TabButton>
          <TabButton 
            active={activeTab === 'telegram'} 
            onClick={() => setActiveTab('telegram')}
          >
            📱 Telegram
          </TabButton>
        </TabNavigation>

        <TabContent active={activeTab === 'basic'}>
          {renderBasicInfo()}
        </TabContent>
        
        <TabContent active={activeTab === 'company'}>
          {renderCompanyInfo()}
        </TabContent>
        
        <TabContent active={activeTab === 'banking'}>
          {renderBankingInfo()}
        </TabContent>

        <TabContent active={activeTab === 'telegram'}>
          <SettingsSection>
            <SectionTitle>
              📱 Интеграция с Telegram
            </SectionTitle>
            <TelegramIntegration />
          </SettingsSection>
        </TabContent>
      </TabContainer>
    </ProfileContainer>
  );
};

export default SellerProfile;
