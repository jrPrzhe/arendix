# Разделение вкладки "Профиль" на подвкладки

## 🎯 Запрос пользователя

Внутри вкладки "👤 Профиль" требуется разбить на 3 подвкладки:
1. **👤 Основная информация**
2. **🏢 Информация о компании**
3. **🏦 Банковские реквизиты**

Каждая вкладка должна иметь свою собственную кнопку "Сохранить".

## ✅ Реализованные изменения

### **1. Создан новый компонент `SellerProfile.js`**

#### **Структура компонента:**
```javascript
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
  
  // Отдельные формы для каждой вкладки
  const [basicForm, setBasicForm] = useState({...});
  const [companyForm, setCompanyForm] = useState({...});
  const [bankingForm, setBankingForm] = useState({...});
};
```

#### **Ключевые особенности:**
- ✅ **Раздельные состояния** для каждой вкладки
- ✅ **Индивидуальные обработчики** форм
- ✅ **Отдельные кнопки сохранения** для каждой вкладки
- ✅ **Независимые сообщения об успехе** для каждой секции
- ✅ **Современный UI/UX** с табами

### **2. Дизайн и стили**

#### **Табы навигации:**
```javascript
const TabsContainer = styled.div`
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
  border-bottom: 2px solid #e9ecef;
  overflow-x: auto; // Адаптивность для мобильных
`;

const TabButton = styled.button`
  padding: 15px 25px;
  background: ${props => props.active ? '#27ae60' : 'transparent'};
  color: ${props => props.active ? 'white' : '#495057'};
  border: none;
  border-bottom: 3px solid ${props => props.active ? '#27ae60' : 'transparent'};
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 8px 8px 0 0;
`;
```

#### **Индивидуальные кнопки сохранения:**
```javascript
<SubmitButton type="submit" disabled={loading.basic}>
  {loading.basic ? '💾 Сохранение...' : '💾 Сохранить основную информацию'}
</SubmitButton>

<SubmitButton type="submit" disabled={loading.company}>
  {loading.company ? '💾 Сохранение...' : '💾 Сохранить информацию о компании'}
</SubmitButton>

<SubmitButton type="submit" disabled={loading.banking}>
  {loading.banking ? '💾 Сохранение...' : '💾 Сохранить банковские реквизиты'}
</SubmitButton>
```

### **3. Функциональность вкладок**

#### **👤 Основная информация (`basic`):**
```javascript
const renderBasicInfo = () => (
  <Form onSubmit={handleBasicSubmit}>
    <ProfileGrid>
      <FormGroup>
        <Label>Имя</Label>
        <Input name="first_name" value={basicForm.first_name} />
      </FormGroup>
      <FormGroup>
        <Label>Фамилия</Label>
        <Input name="last_name" value={basicForm.last_name} />
      </FormGroup>
      <FormGroup>
        <Label>Email (неизменяемый)</Label>
        <Input value={profile.email} disabled />
      </FormGroup>
      <FormGroup>
        <Label>Телефон</Label>
        <Input name="phone" value={basicForm.phone} />
      </FormGroup>
      <FormGroup>
        <Label>Название магазина</Label>
        <Input name="store_name" value={basicForm.store_name} />
      </FormGroup>
      <FormGroup>
        <Label>Город</Label>
        <Input name="city" value={basicForm.city} />
      </FormGroup>
    </ProfileGrid>
    
    <FormGroup>
      <Label>Адрес</Label>
      <Input name="address" value={basicForm.address} />
    </FormGroup>
    
    <FormGroup>
      <Label>О себе</Label>
      <TextArea name="bio" value={basicForm.bio} />
    </FormGroup>

    <SubmitButton type="submit">
      💾 Сохранить основную информацию
    </SubmitButton>
  </Form>
);
```

#### **🏢 Информация о компании (`company`):**
```javascript
const renderCompanyInfo = () => (
  <Form onSubmit={handleCompanySubmit}>
    <ProfileGrid>
      <FormGroup>
        <Label>ИНН</Label>
        <Input name="company_inn" maxLength={12} />
      </FormGroup>
      <FormGroup>
        <Label>Название компании</Label>
        <Input name="company_name" />
      </FormGroup>
      <FormGroup>
        <Label>Правовая форма</Label>
        <Input name="company_legal_form" placeholder="ООО, ИП, АО и т.д." />
      </FormGroup>
      <FormGroup>
        <Label>ОГРН</Label>
        <Input name="company_ogrn" maxLength={15} />
      </FormGroup>
      <FormGroup>
        <Label>КПП</Label>
        <Input name="company_kpp" maxLength={9} />
      </FormGroup>
      // ... другие поля компании
    </ProfileGrid>

    <SubmitButton type="submit">
      💾 Сохранить информацию о компании
    </SubmitButton>
  </Form>
);
```

#### **🏦 Банковские реквизиты (`banking`):**
```javascript
const renderBankingInfo = () => (
  <Form onSubmit={handleBankingSubmit}>
    <ProfileGrid>
      <FormGroup>
        <Label>Название банка</Label>
        <Input name="company_bank_name" />
      </FormGroup>
      <FormGroup>
        <Label>Расчетный счет</Label>
        <Input name="company_bank_account" maxLength={20} />
      </FormGroup>
      <FormGroup>
        <Label>БИК банка</Label>
        <Input name="company_bank_bik" maxLength={9} />
      </FormGroup>
      <FormGroup>
        <Label>Корреспондентский счет</Label>
        <Input name="company_bank_correspondent_account" maxLength={20} />
      </FormGroup>
    </ProfileGrid>

    <SubmitButton type="submit">
      💾 Сохранить банковские реквизиты
    </SubmitButton>
  </Form>
);
```

### **4. Интеграция в SellerDashboard**

#### **Импорт компонента:**
```javascript
import SellerProfile from '../components/SellerProfile';
```

#### **Замена функции renderProfile:**
```javascript
// Было (длинная форма):
const renderProfile = () => (
  <div>
    <ProfileHeader>...</ProfileHeader>
    <Form onSubmit={handleProfileSubmit}>
      {/* 200+ строк JSX */}
    </Form>
  </div>
);

// Стало (простая делегация):
const renderProfile = () => <SellerProfile />;
```

### **5. Логика обработки форм**

#### **Раздельные обработчики изменений:**
```javascript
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
```

#### **Раздельные обработчики отправки:**
```javascript
const handleBasicSubmit = async (e) => {
  e.preventDefault();
  setLoading(prev => ({ ...prev, basic: true }));
  
  try {
    const response = await sellerAPI.updateProfile(basicForm);
    if (response.data.success) {
      setSuccess(prev => ({ ...prev, basic: true }));
      setTimeout(() => setSuccess(prev => ({ ...prev, basic: false })), 3000);
    }
  } catch (error) {
    setError(apiUtils.handleError(error));
  } finally {
    setLoading(prev => ({ ...prev, basic: false }));
  }
};

// Аналогично для handleCompanySubmit и handleBankingSubmit
```

## 📊 Визуальная структура

### **Заголовок профиля:**
```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│                👤 Мой профиль                           │
│        Управляйте информацией о себе и своей компании    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### **Табы навигации:**
```
┌──────────────────┬──────────────────┬──────────────────┐
│ 👤 Основная      │ 🏢 Информация   │ 🏦 Банковские   │
│    информация    │    о компании    │    реквизиты     │
│    [АКТИВНО]     │                  │                  │
└──────────────────┴──────────────────┴──────────────────┘
```

### **Содержимое вкладки:**
```
┌─────────────────────────────────────────────────────────┐
│                  Форма вкладки                          │
│                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│  │    Поле 1   │  │    Поле 2   │  │    Поле 3   │      │
│  └─────────────┘  └─────────────┘  └─────────────┘      │
│                                                         │
│  ┌─────────────────────────────────────────────────┐    │
│  │               Длинное поле                      │    │
│  └─────────────────────────────────────────────────┘    │
│                                                         │
│  ┌─────────────────────────┐                           │
│  │ 💾 Сохранить данные     │                           │
│  └─────────────────────────┘                           │
└─────────────────────────────────────────────────────────┘
```

## 🎨 Применение дизайна из "⚙️ Редактор магазина"

### **Обновленный дизайн профиля:**

#### **Контейнер и табы:**
```javascript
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
  // ... стили из SellerSettingsContent
`;
```

#### **Формы и поля:**
```javascript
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
`;

const SubmitButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: #10b981;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  // ... стили из SellerSettingsContent
`;
```

#### **Сообщения:**
```javascript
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
```

### **Визуальное единство:**
```
┌─────────────────────────────────────────────────────────┐
│ 👤 Основная        🏢 Информация      🏦 Банковские    │  ⬅️ Серый фон
│    информация         о компании         реквизиты      │     как в настройках
│    [АКТИВНО]                                            │
├─────────────────────────────────────────────────────────┤
│                  Содержимое вкладки                     │  ⬅️ Белый фон
│                                                         │     с отступами
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│  │    Поле 1   │  │    Поле 2   │  │    Поле 3   │      │  ⬅️ Поля в стиле
│  └─────────────┘  └─────────────┘  └─────────────┘      │     настроек
│                                                         │
│  ┌─────────────────────────┐                           │
│  │ 💾 Сохранить данные     │                           │  ⬅️ Зеленая кнопка
│  └─────────────────────────┘                           │     как в настройках
└─────────────────────────────────────────────────────────┘
```

## 🎨 UX/UI Улучшения

### **1. Индивидуальные сообщения об успехе:**
```javascript
{success.basic && (
  <SuccessMessage>✅ Основная информация успешно сохранена!</SuccessMessage>
)}

{success.company && (
  <SuccessMessage>✅ Информация о компании успешно сохранена!</SuccessMessage>
)}

{success.banking && (
  <SuccessMessage>✅ Банковские реквизиты успешно сохранены!</SuccessMessage>
)}
```

### **2. Состояния загрузки для каждой вкладки:**
```javascript
const [loading, setLoading] = useState({
  basic: false,    // ⏳ Сохранение основной информации
  company: false,  // ⏳ Сохранение данных компании
  banking: false   // ⏳ Сохранение банковских реквизитов
});
```

### **3. Адаптивный дизайн:**
- ✅ **Responsive табы** с `overflow-x: auto` для мобильных устройств
- ✅ **Grid layout** для полей формы с `auto-fit, minmax(300px, 1fr)`
- ✅ **Современные переходы** и hover-эффекты

## 🔧 Технические детали

### **Состояние компонента:**
- `activeTab`: текущая активная вкладка ('basic', 'company', 'banking')
- `loading`: объект с состояниями загрузки для каждой вкладки
- `success`: объект с состояниями успеха для каждой вкладки
- `basicForm`, `companyForm`, `bankingForm`: отдельные формы для каждой вкладки

### **API взаимодействие:**
- Использует существующий `sellerAPI.updateProfile()` для сохранения
- Загружает данные через `sellerAPI.getProfile()`
- Автоматическая перезагрузка профиля после успешного сохранения

### **Валидация:**
- Максимальная длина для ИНН (12 символов)
- Максимальная длина для ОГРН (15 символов)
- Максимальная длина для КПП (9 символов)
- Максимальная длина для банковских счетов (20 символов)
- Email валидация для полей email

## ✅ Результат

### **Преимущества новой структуры:**
1. ✅ **Разделение ответственности** - каждая вкладка отвечает за свою область данных
2. ✅ **Улучшенный UX** - пользователь может сохранять данные поэтапно
3. ✅ **Независимые состояния** - ошибки в одной вкладке не влияют на другие
4. ✅ **Лучшая организация** - логическое группирование полей
5. ✅ **Быстрое сохранение** - не нужно заполнять все поля сразу
6. ✅ **Современный интерфейс** - табовая навигация как в современных приложениях

### **Пользовательский сценарий:**
1. 👤 Заполнение основной информации → **Сохранить основную информацию**
2. 🏢 Заполнение данных компании → **Сохранить информацию о компании**  
3. 🏦 Заполнение банковских реквизитов → **Сохранить банковские реквизиты**

Каждый этап независим и может быть выполнен в любое время! 🎉
