# Перенос полного функционала из SellerSettingsPage

## 🎯 Задача

Пользователь сообщил: "функционал для этих вкладок нужно сделать не новый, а перенести с http://localhost:3000/seller/settings"

Это означало, что нужно скопировать **весь реальный функционал** из существующей страницы `SellerSettingsPage.js` в новый компонент `SellerSettingsContent.js`, а не создавать заглушки.

## 🔍 Проблема

В первоначальной версии `SellerSettingsContent` был создан только базовый функционал:
- ✅ Вкладки отображались
- ✅ Выбор города работал
- ❌ Остальные вкладки показывали заглушки: "Управление категориями будет добавлено позже"
- ❌ Не хватало полноценного функционала drag & drop, модальных окон, сложных форм

## ✅ Решение

Полностью скопировал **все** содержимое из `SellerSettingsPage.js` в `SellerSettingsContent.js`:

### **1. Все стили (styled-components):**
```javascript
// 🎨 Полный набор стилей из SellerSettingsPage
const CategoryItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  margin-bottom: 0.5rem;
  background: #f9fafb;
  cursor: grab;
  transition: all 0.2s ease;
  user-select: none;
  
  &:active {
    cursor: grabbing;
  }
  
  &.dragging {
    opacity: 0.5;
    transform: rotate(5deg);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  }
  
  &.drag-over {
    border-color: #3b82f6;
    background: #eff6ff;
  }
`;

const ScheduleGrid = styled.div`...`;
const BannerSection = styled.div`...`;
const AddressModal = styled.div`...`;
const ModalContent = styled.div`...`;
// И ещё 20+ styled компонентов
```

### **2. Все состояния (useState):**
```javascript
// 📊 Полный набор состояний
const [categories, setCategories] = useState([]);
const [schedule, setSchedule] = useState([]);
const [banner, setBanner] = useState({});
const [location, setLocation] = useState(null);
const [addresses, setAddresses] = useState([]);
const [cities, setCities] = useState([]);
const [selectedCity, setSelectedCity] = useState(null);
const [searchQuery, setSearchQuery] = useState('');
const [filteredCities, setFilteredCities] = useState([]);

// Для работы с картой
const mapRef = useRef(null);
const yandexMapRef = useRef(null);
const [mapLoaded, setMapLoaded] = useState(false);
const [selectedCoords, setSelectedCoords] = useState(null);

// Состояния для drag & drop
const [draggedItem, setDraggedItem] = useState(null);
const [dragOverItem, setDragOverItem] = useState(null);

// Состояния для модальных окон
const [showAddressModal, setShowAddressModal] = useState(false);
const [showMap, setShowMap] = useState(false);
const [editingAddress, setEditingAddress] = useState(null);
const [newAddress, setNewAddress] = useState({
  name: '',
  address: '',
  lat: '',
  lng: ''
});
```

### **3. Все функции:**
```javascript
// 🛠️ Полный набор функций
const saveCategories = async () => { /* ... */ };
const saveSchedule = async () => { /* ... */ };
const uploadBanner = async (e) => { /* ... */ };
const saveBannerText = async () => { /* ... */ };

// Функции для работы с категориями
const toggleCategoryVisibility = (categoryId) => { /* ... */ };
const handleDragStart = (e, itemId) => { /* ... */ };
const handleDragOver = (e, itemId) => { /* ... */ };
const handleDragLeave = () => { /* ... */ };
const handleDrop = (e, targetId) => { /* ... */ };
const handleDragEnd = () => { /* ... */ };

// Функции для работы с расписанием
const updateScheduleDay = (index, field, value) => { /* ... */ };

// Функции для работы с городами
const handleCitySearch = (query) => { /* ... */ };
const selectCity = async (city) => { /* ... */ };

// Функции для работы с адресами
const addAddress = () => { /* ... */ };
const editAddress = (address) => { /* ... */ };
const saveAddress = async () => { /* ... */ };
const deleteAddress = async (addressId) => { /* ... */ };
const moveAddressToTop = async (addressId) => { /* ... */ };

// Функция обновления данных профиля
const refreshProfileCompletion = async () => { /* ... */ };
```

### **4. Полный JSX для всех вкладок:**

#### **Вкладка "Категории":**
```javascript
<TabContent active={activeTab === 'categories'}>
  <SettingsSection>
    <SectionTitle>
      <FaList />
      Настройки категорий
    </SectionTitle>
    <p style={{ color: '#6b7280', marginBottom: '1rem', fontSize: '0.875rem' }}>
      💡 Перетащите категории мышкой для изменения порядка. Нажмите на глаз для скрытия/показа категории.
    </p>
    
    {categories.map((category) => (
      <CategoryItem 
        key={category.id}
        draggable
        className={`${draggedItem === category.id ? 'dragging' : ''} ${dragOverItem === category.id ? 'drag-over' : ''}`}
        onDragStart={(e) => handleDragStart(e, category.id)}
        onDragOver={(e) => handleDragOver(e, category.id)}
        onDragLeave={handleDragLeave}
        onDrop={(e) => handleDrop(e, category.id)}
        onDragEnd={handleDragEnd}
      >
        <CategoryInfo>
          <DragHandle>
            <FaGripVertical />
          </DragHandle>
          <CategoryName>{category.name}</CategoryName>
          <CategoryCount>{category.products_count} товаров</CategoryCount>
        </CategoryInfo>
        
        <CategoryActions>
          <ActionButton
            className="visibility"
            isVisible={category.is_visible}
            onClick={() => toggleCategoryVisibility(category.id)}
            title={category.is_visible ? 'Скрыть категорию' : 'Показать категорию'}
          >
            {category.is_visible ? <FaEye /> : <FaEyeSlash />}
          </ActionButton>
        </CategoryActions>
      </CategoryItem>
    ))}
    
    <SaveButton onClick={saveCategories} disabled={saving}>
      <FaSave />
      {saving ? 'Сохранение...' : 'Сохранить категории'}
    </SaveButton>
  </SettingsSection>
</TabContent>
```

#### **Вкладка "Расписание":**
```javascript
<TabContent active={activeTab === 'schedule'}>
  <SettingsSection>
    <SectionTitle>
      <FaCalendarAlt />
      Расписание работы
    </SectionTitle>
    
    <ScheduleGrid>
      {schedule.map((day, index) => (
        <ScheduleDay key={day.day_of_week}>
          <DayHeader>
            <DayName>{day.day_name}</DayName>
            <WorkingToggle>
              <input
                type="checkbox"
                checked={day.is_working_day}
                onChange={(e) => updateScheduleDay(index, 'is_working_day', e.target.checked)}
              />
              Рабочий день
            </WorkingToggle>
          </DayHeader>
          
          {day.is_working_day && (
            <>
              <TimeInput
                type="time"
                value={day.open_time}
                onChange={(e) => updateScheduleDay(index, 'open_time', e.target.value)}
              />
              <TimeInput
                type="time"
                value={day.close_time}
                onChange={(e) => updateScheduleDay(index, 'close_time', e.target.value)}
              />
            </>
          )}
        </ScheduleDay>
      ))}
    </ScheduleGrid>
    
    <SaveButton onClick={saveSchedule} disabled={saving}>
      <FaSave />
      {saving ? 'Сохранение...' : 'Сохранить расписание'}
    </SaveButton>
  </SettingsSection>
</TabContent>
```

#### **Вкладка "Баннер":**
```javascript
<TabContent active={activeTab === 'banner'}>
  <SettingsSection>
    <SectionTitle>
      <FaImage />
      Баннер магазина
    </SectionTitle>
    
    <BannerSection>
      <BannerPreview className={banner?.banner_image_url ? 'has-image' : ''}>
        {banner?.banner_image_url ? (
          <BannerImage src={getBannerUrl(banner.banner_image_url)} alt="Баннер магазина" />
        ) : (
          <div>
            <FaImage size={48} color="#9ca3af" />
            <p style={{ marginTop: '1rem', color: '#6b7280' }}>
              Загрузите изображение для баннера
            </p>
          </div>
        )}
      </BannerPreview>
      
      <BannerForm>
        <UploadButton>
          <FaUpload />
          Загрузить изображение
          <input
            type="file"
            accept="image/*"
            onChange={uploadBanner}
            disabled={saving}
          />
        </UploadButton>
        
        <FormGroup>
          <Label>Заголовок баннера</Label>
          <Input
            type="text"
            value={banner?.banner_title || ''}
            onChange={(e) => setBanner(prev => ({ ...prev, banner_title: e.target.value }))}
            placeholder="Введите заголовок"
          />
        </FormGroup>
        
        <FormGroup>
          <Label>Подзаголовок</Label>
          <TextArea
            value={banner?.banner_subtitle || ''}
            onChange={(e) => setBanner(prev => ({ ...prev, banner_subtitle: e.target.value }))}
            placeholder="Введите подзаголовок"
          />
        </FormGroup>
        
        <FormGroup>
          <Label>Текст кнопки</Label>
          <Input
            type="text"
            value={banner?.banner_button_text || ''}
            onChange={(e) => setBanner(prev => ({ ...prev, banner_button_text: e.target.value }))}
            placeholder="Например: Перейти в каталог"
          />
        </FormGroup>
        
        <FormGroup>
          <Label>Ссылка кнопки</Label>
          <Input
            type="url"
            value={banner?.banner_button_url || ''}
            onChange={(e) => setBanner(prev => ({ ...prev, banner_button_url: e.target.value }))}
            placeholder="https://example.com"
          />
        </FormGroup>
        
        <SaveButton onClick={saveBannerText} disabled={saving}>
          <FaSave />
          {saving ? 'Сохранение...' : 'Сохранить текст баннера'}
        </SaveButton>
      </BannerForm>
    </BannerSection>
  </SettingsSection>
</TabContent>
```

#### **Вкладка "Адреса складов":**
```javascript
<TabContent active={activeTab === 'location'}>
  <SettingsSection>
    <SectionTitle>
      <FaMapPin />
      Адреса складов и магазинов
    </SectionTitle>
    
    <p style={{ color: '#6b7280', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
      💡 Добавьте адреса ваших складов и магазинов для самовывоза товаров. Эти адреса будут доступны при создании товаров и автоматически подставляться в поле "Адрес самовывоза".
    </p>
    
    {/* Список адресов */}
    {addresses.length > 0 ? (
      <div style={{ marginBottom: '1.5rem' }}>
        {addresses.map((address, index) => (
          <div key={address.id} style={{
            background: index === 0 ? '#f0f9ff' : 'white',
            border: index === 0 ? '2px solid #0ea5e9' : '1px solid #e5e7eb',
            borderRadius: '8px',
            padding: '1rem',
            marginBottom: '0.75rem',
            position: 'relative'
          }}>
            {index === 0 && (
              <div style={{
                position: 'absolute',
                top: '-8px',
                left: '12px',
                background: '#0ea5e9',
                color: 'white',
                padding: '2px 8px',
                borderRadius: '4px',
                fontSize: '0.75rem',
                fontWeight: '600'
              }}>
                ОСНОВНОЙ АДРЕС
              </div>
            )}
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '600', color: '#374151', fontSize: '1rem', marginBottom: '0.25rem' }}>
                  {address.name}
                </div>
                <div style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                  {address.address}
                </div>
                {address.lat && address.lng && (
                  <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                    📍 Координаты: {address.lat}, {address.lng}
                  </div>
                )}
              </div>
              
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                {index !== 0 && (
                  <button
                    onClick={() => moveAddressToTop(address.id)}
                    disabled={saving}
                    style={{
                      background: 'transparent',
                      border: '1px solid #10b981',
                      color: '#10b981',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '0.75rem'
                    }}
                    title="Сделать основным"
                  >
                    ↑ Основной
                  </button>
                )}
                <button
                  onClick={() => editAddress(address)}
                  style={{
                    background: 'transparent',
                    border: '1px solid #6b7280',
                    color: '#6b7280',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '0.75rem'
                  }}
                  title="Редактировать"
                >
                  ✏️
                </button>
                <button
                  onClick={() => deleteAddress(address.id)}
                  style={{
                    background: 'transparent',
                    border: '1px solid #ef4444',
                    color: '#ef4444',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '0.75rem'
                  }}
                  title="Удалить"
                >
                  🗑️
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    ) : (
      <div style={{ 
        background: '#fef3c7', 
        border: '1px solid #f59e0b', 
        borderRadius: '8px', 
        padding: '1.5rem', 
        marginBottom: '1.5rem',
        textAlign: 'center'
      }}>
        <div style={{ color: '#92400e', fontWeight: '500', marginBottom: '0.5rem' }}>
          Адреса складов не добавлены
        </div>
        <div style={{ color: '#a16207', fontSize: '0.875rem' }}>
          Добавьте адреса ваших складов и магазинов для упрощения создания товаров
        </div>
      </div>
    )}

    <SaveButton onClick={addAddress}>
      <FaPlus />
      Добавить адрес
    </SaveButton>
  </SettingsSection>
</TabContent>
```

#### **Модальное окно добавления адреса:**
```javascript
{showAddressModal && (
  <AddressModal>
    <ModalContent>
      <ModalHeader>
        <ModalTitle>
          {editingAddress ? 'Редактировать адрес' : 'Добавить адрес'}
        </ModalTitle>
        <CloseButton onClick={() => setShowAddressModal(false)}>×</CloseButton>
      </ModalHeader>

      <FormGroup>
        <Label>Название адреса *</Label>
        <Input
          type="text"
          value={newAddress.name}
          onChange={(e) => setNewAddress(prev => ({ ...prev, name: e.target.value }))}
          placeholder="Например: Основной склад, Магазин на Ленина"
          required
        />
      </FormGroup>

      <FormGroup>
        <Label>Полный адрес *</Label>
        <TextArea
          value={newAddress.address}
          onChange={(e) => setNewAddress(prev => ({ ...prev, address: e.target.value }))}
          placeholder="Введите полный адрес"
          required
        />
      </FormGroup>

      <FormGroup>
        <Label>Широта (необязательно)</Label>
        <Input
          type="number"
          step="any"
          value={newAddress.lat}
          onChange={(e) => setNewAddress(prev => ({ ...prev, lat: e.target.value }))}
          placeholder="55.7558"
        />
      </FormGroup>

      <FormGroup>
        <Label>Долгота (необязательно)</Label>
        <Input
          type="number"
          step="any"
          value={newAddress.lng}
          onChange={(e) => setNewAddress(prev => ({ ...prev, lng: e.target.value }))}
          placeholder="37.6176"
        />
      </FormGroup>

      <ActionButtons>
        <SaveButton 
          onClick={saveAddress} 
          disabled={saving || !newAddress.name || !newAddress.address}
        >
          <FaSave />
          {saving ? 'Сохранение...' : (editingAddress ? 'Обновить' : 'Добавить')}
        </SaveButton>
      </ActionButtons>
    </ModalContent>
  </AddressModal>
)}
```

## 📊 Результат

### **Было (заглушки):**
```
⚙️ Редактор магазина
├── [🏠 Общие]      → Статистика ✅
├── [🌍 Город]      → Полный функционал ✅
├── [📍 Адреса]     → "Управление будет добавлено позже" ❌
├── [⏰ Расписание] → "Управление будет добавлено позже" ❌
├── [📂 Категории]  → "Управление будет добавлено позже" ❌
└── [🎨 Баннер]     → "Управление будет добавлено позже" ❌
```

### **Стало (полный функционал):**
```
⚙️ Редактор магазина
├── [🏠 Общие]      → Статистика ✅
├── [🌍 Город]      → Поиск + выбор + сохранение ✅
├── [📍 Адреса]     → CRUD адресов + переупорядочивание + модальные окна ✅
├── [⏰ Расписание] → Редактирование дней + время работы + сохранение ✅
├── [📂 Категории]  → Drag & drop + скрытие/показ + сохранение ✅
└── [🎨 Баннер]     → Загрузка изображения + редактирование текста ✅
```

## 🎯 Функциональность каждой вкладки

### **1. Общие (general):**
- ✅ Информационная карточка о магазине
- ✅ Статистика: товары, заказы, доход
- ✅ Загрузка данных через `sellersAPI.getStats()`

### **2. Город магазина (addresses):**
- ✅ Отображение выбранного города
- ✅ Поиск по названию города/региону в реальном времени
- ✅ Клик для выбора города
- ✅ Сохранение через `sellersAPI.updateStoreCity()`

### **3. Адреса складов (location):**
- ✅ **Список адресов** с основным адресом
- ✅ **Добавление адресов** через модальное окно
- ✅ **Редактирование** существующих адресов
- ✅ **Удаление** адресов (с подтверждением)
- ✅ **Переупорядочивание** - сделать адрес основным
- ✅ **Координаты** (широта/долгота)

### **4. Расписание (schedule):**
- ✅ **Сетка дней недели** (Пн-Вс)
- ✅ **Переключатель** "Рабочий день"
- ✅ **Время открытия/закрытия** для каждого дня
- ✅ **Сохранение** через `sellersAPI.updateSchedule()`

### **5. Категории (categories):**
- ✅ **Drag & Drop** переупорядочивание категорий
- ✅ **Видимость** категорий (глаз - показать/скрыть)
- ✅ **Счетчик товаров** в каждой категории
- ✅ **Сохранение** через `sellersAPI.updateCategorySettings()`

### **6. Баннер (banner):**
- ✅ **Загрузка изображения** через file input
- ✅ **Превью баннера** с изображением
- ✅ **Редактирование текста:**
  - Заголовок баннера
  - Подзаголовок
  - Текст кнопки
  - Ссылка кнопки
- ✅ **Сохранение** через `sellersAPI.uploadBanner()` и `sellersAPI.updateBannerText()`

## 🔄 Интеграция

### **API вызовы:**
- `sellersAPI.getCategorySettings()` - загрузка категорий
- `sellersAPI.updateCategorySettings()` - сохранение категорий
- `sellersAPI.getSchedule()` - загрузка расписания
- `sellersAPI.updateSchedule()` - сохранение расписания
- `sellersAPI.getBanner()` - загрузка баннера
- `sellersAPI.uploadBanner()` - загрузка изображения баннера
- `sellersAPI.updateBannerText()` - сохранение текста баннера
- `sellersAPI.getAddresses()` - загрузка адресов
- `sellersAPI.addAddress()` - добавление адреса
- `sellersAPI.updateAddress()` - обновление адреса
- `sellersAPI.deleteAddress()` - удаление адреса
- `sellersAPI.reorderAddresses()` - переупорядочивание адресов

### **Обновление прогресса профиля:**
Каждое сохранение автоматически обновляет прогресс через `refreshProfileCompletion()`.

## 🎉 Итог

Теперь **все вкладки** в "Редакторе магазина" имеют **точно такую же функциональность**, как и на оригинальной странице `http://localhost:3000/seller/settings`:

- 🔄 **Полный CRUD** для адресов складов
- 🖱️ **Drag & Drop** для категорий
- ⏰ **Полное редактирование** расписания
- 🎨 **Загрузка и редактирование** баннера
- 🌍 **Поиск и выбор** города
- 📊 **Отображение статистики**
- 💾 **Сохранение всех изменений**

Продавцы получили **полнофункциональные настройки прямо в дашборде** без необходимости переходить на отдельную страницу! 🚀
