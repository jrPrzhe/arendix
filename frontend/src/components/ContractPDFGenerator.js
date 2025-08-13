import React, { useState, useRef } from 'react';
import styled from 'styled-components';
import { generateContractPDF, generatePDFPreview } from '../utils/pdfGenerator';

const Container = styled.div`
  max-width: 800px;
  margin: 20px auto;
  padding: 20px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
`;

const Title = styled.h2`
  color: #2c3e50;
  margin-bottom: 20px;
  text-align: center;
`;

const Section = styled.div`
  margin-bottom: 20px;
  padding: 15px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
`;

const SectionTitle = styled.h3`
  color: #34495e;
  margin-bottom: 15px;
  font-size: 16px;
`;

const FormGroup = styled.div`
  margin-bottom: 15px;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 5px;
  font-weight: 600;
  color: #555;
`;

const Input = styled.input`
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  
  &:focus {
    outline: none;
    border-color: #3498db;
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  min-height: 60px;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: #3498db;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 10px;
  justify-content: center;
  margin: 20px 0;
`;

const Button = styled.button`
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &.primary {
    background: #3498db;
    color: white;
    
    &:hover:not(:disabled) {
      background: #2980b9;
    }
  }
  
  &.success {
    background: #27ae60;
    color: white;
    
    &:hover:not(:disabled) {
      background: #229954;
    }
  }
  
  &.warning {
    background: #f39c12;
    color: white;
    
    &:hover:not(:disabled) {
      background: #e67e22;
    }
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const PreviewContainer = styled.div`
  margin-top: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
`;

const PreviewTitle = styled.h4`
  background: #f8f9fa;
  margin: 0;
  padding: 10px 15px;
  border-bottom: 1px solid #ddd;
  color: #495057;
`;

const PreviewContent = styled.div`
  padding: 20px;
  max-height: 500px;
  overflow-y: auto;
  
  img {
    max-width: 100%;
    height: auto;
    border: 1px solid #ddd;
    border-radius: 4px;
  }
`;

const ContractTemplate = styled.div`
  font-family: 'Segoe UI', Arial, sans-serif;
  line-height: 1.6;
  color: #333;
  background: #fff;
  padding: 20px;
  max-width: 700px;
  margin: 0 auto;
  
  .header {
    text-align: center;
    margin-bottom: 30px;
    border-bottom: 2px solid #0056b3;
    padding-bottom: 15px;
    
    h1 {
      font-size: 22px;
      color: #0056b3;
      margin: 0;
    }
  }
  
  .section {
    margin-bottom: 25px;
    
    h2 {
      font-size: 18px;
      color: #0056b3;
      border-bottom: 1px solid #ddd;
      padding-bottom: 5px;
      margin-bottom: 15px;
    }
  }
  
  .table {
    width: 100%;
    border-collapse: collapse;
    margin: 15px 0;
    
    th, td {
      border: 1px solid #ccc;
      padding: 10px;
      text-align: left;
      vertical-align: top;
    }
    
    th {
      background-color: #f5f8ff;
      width: 30%;
    }
  }
  
  .signature-block {
    display: flex;
    justify-content: space-between;
    margin-top: 40px;
    gap: 20px;
    
    .signature-col {
      flex: 1;
      border-top: 1px solid #000;
      padding-top: 5px;
      font-size: 14px;
    }
  }
  
  .note {
    font-size: 13px;
    color: #555;
    font-style: italic;
    margin-top: 30px;
    padding: 10px;
    background: #f9f9f9;
    border-left: 4px solid #ddd;
  }
  
  .highlight {
    background-color: #fffacd;
    padding: 2px 4px;
    border-radius: 3px;
  }
`;

const ContractPDFGenerator = ({ initialData = {} }) => {
  const [contractData, setContractData] = useState({
    // Основные данные
    Номер_договора: 'РД-2024-001',
    Дата_подписания_ДД_ММ_ГГГГ: new Date().toLocaleDateString('ru-RU'),
    Город_подписания: 'Москва',
    
    // Арендодатель
    ФИО_Арендодателя_или_НаименованиеЮЛ: 'ИП Иванов Иван Иванович',
    ФИО_представителя_если_ЮЛ: '',
    'Устава/Доверенности': 'паспорта',
    ИНН_Арендодателя: '123456789012',
    Адрес_Арендодателя: 'г. Москва, ул. Примерная, д. 1',
    Телефон_Арендодателя: '+7 (999) 123-45-67',
    Email_Арендодателя: 'seller@example.com',
    
    // Арендатор
    ФИО_Арендатора: 'Петров Петр Петрович',
    Серия_паспорта: '1234',
    Номер_паспорта: '567890',
    Кем_выдан_паспорт: 'УМВД России по г. Москве',
    Дата_выдачи_паспорта: '01.01.2010',
    Адрес_регистрации: 'г. Москва, ул. Клиентская, д. 2',
    Телефон_Арендатора: '+7 (999) 987-65-43',
    Email_Арендатора: 'client@example.com',
    
    // Товар
    Название_декора: 'Свадебная арка с цветами',
    Количество: '1 шт.',
    Описание_состояния: 'Отличное состояние, новый',
    Артикул_или_ID: 'SW-ARCH-001',
    
    // Сроки
    Количество_суток: '3',
    Дата_начала_ДД_ММ_ГГГГ: '15.08.2024',
    Дата_окончания_ДД_ММ_ГГГГ: '17.08.2024',
    Дата_передачи_ДД_ММ_ГГГГ: '15.08.2024',
    Адрес_передачи: 'г. Москва, ул. Примерная, д. 1',
    Способ_передачи: 'Самовывоз',
    Дата_возврата_ДД_ММ_ГГГГ: '17.08.2024',
    Адрес_возврата: 'г. Москва, ул. Примерная, д. 1',
    Способ_возврата: 'Самовывоз',
    
    // Финансы
    Сумма_аренды: '15000',
    Сумма_аренды_прописью: 'пятнадцать тысяч',
    Сумма_предоплаты: '7500',
    Сумма_залога: '5000',
    Штраф_за_сутки: '1000',
    
    // Система
    Название_платформы: 'АрендаДекор',
    Дата_и_время_подписания_полностью: new Date().toLocaleString('ru-RU'),
    IP_пользователя: '192.168.1.1',
    ID_сессии: 'sess_' + Date.now(),
    ФИО_подписанта: 'Иванов И.И.',
    
    ...initialData
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [preview, setPreview] = useState(null);
  const contractRef = useRef();

  const handleInputChange = (field, value) => {
    setContractData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleGeneratePDF = async () => {
    try {
      setIsGenerating(true);
      
      // Загружаем шаблон
      const templateResponse = await fetch('/api/Шаблон.html');
      const templateHTML = await templateResponse.text();
      
      // Генерируем PDF
      await generateContractPDF(
        contractData, 
        templateHTML, 
        `Договор_аренды_${contractData.Номер_договора}_${Date.now()}`
      );
      
    } catch (error) {
      console.error('Ошибка генерации PDF:', error);
      alert('Ошибка генерации PDF: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGeneratePreview = async () => {
    try {
      setIsGenerating(true);
      
      if (contractRef.current) {
        const previewImage = await generatePDFPreview(contractRef.current);
        setPreview(previewImage);
      }
      
    } catch (error) {
      console.error('Ошибка генерации превью:', error);
      alert('Ошибка генерации превью: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const renderContractHTML = () => {
    return (
      <ContractTemplate ref={contractRef}>
        <div className="header">
          <h1>ДОГОВОР АРЕНДЫ ДЕКОРА № {contractData.Номер_договора}</h1>
          <p>от «{contractData.Дата_подписания_ДД_ММ_ГГГГ}»</p>
          <p>г. {contractData.Город_подписания}</p>
        </div>

        <p>
          <strong>{contractData.ФИО_Арендодателя_или_НаименованиеЮЛ}</strong>, именуемое в дальнейшем <strong>«Арендодатель»</strong>,
          в лице {contractData.ФИО_представителя_если_ЮЛ || 'директора'}, действующего на основании {contractData['Устава/Доверенности']},
          с одной стороны, и
        </p>

        <p>
          <strong>{contractData.ФИО_Арендатора}</strong>, паспорт: {contractData.Серия_паспорта} № {contractData.Номер_паспорта}, выдан {contractData.Кем_выдан_паспорт},
          {contractData.Дата_выдачи_паспорта}, зарегистрирован(а) по адресу: {contractData.Адрес_регистрации},
          именуемый(ая) в дальнейшем <strong>«Арендатор»</strong>, с другой стороны,
        </p>

        <p>вместе именуемые <strong>«Стороны»</strong>, заключили настоящий договор о нижеследующем:</p>

        <div className="section">
          <h2>1. Предмет договора</h2>
          <p><strong>1.1.</strong> Арендодатель предоставляет Арендатору во временное пользование следующее имущество (далее — <strong>«Декор»</strong>):</p>
          <table className="table">
            <tr>
              <th>Наименование</th>
              <td>{contractData.Название_декора}</td>
            </tr>
            <tr>
              <th>Количество</th>
              <td>{contractData.Количество}</td>
            </tr>
            <tr>
              <th>Состояние</th>
              <td>{contractData.Описание_состояния}</td>
            </tr>
            <tr>
              <th>Артикул / ID</th>
              <td>{contractData.Артикул_или_ID}</td>
            </tr>
          </table>
        </div>

        <div className="section">
          <h2>2. Срок аренды</h2>
          <p><strong>2.1.</strong> Срок аренды составляет <strong>{contractData.Количество_суток} суток</strong> с «{contractData.Дата_начала_ДД_ММ_ГГГГ}» по «{contractData.Дата_окончания_ДД_ММ_ГГГГ}» включительно.</p>
        </div>

        <div className="section">
          <h2>3. Стоимость аренды и порядок расчётов</h2>
          <p><strong>3.1.</strong> Стоимость аренды: <strong>{contractData.Сумма_аренды} ₽</strong> ({contractData.Сумма_аренды_прописью} рублей).</p>
          <ul>
            <li><strong>Предоплата:</strong> {contractData.Сумма_предоплаты} ₽</li>
            <li><strong>Залог:</strong> {contractData.Сумма_залога} ₽</li>
          </ul>
        </div>

        <div className="signature-block">
          <div className="signature-col">
            <p><strong>Арендодатель</strong></p>
            <p>{contractData.ФИО_Арендодателя_или_НаименованиеЮЛ}</p>
            <p>Подпись: ___________ /{contractData.ФИО_подписанта}/</p>
          </div>
          <div className="signature-col">
            <p><strong>Арендатор</strong></p>
            <p>{contractData.ФИО_Арендатора}</p>
            <p>Подпись: ___________ /{contractData.ФИО_Арендатора}/</p>
          </div>
        </div>

        <div className="note">
          <p><strong>Подтверждение электронной подписи:</strong></p>
          <p>Дата и время: {contractData.Дата_и_время_подписания_полностью}</p>
          <p>Подписано через платформу: <span className="highlight">{contractData.Название_платформы}</span></p>
        </div>
      </ContractTemplate>
    );
  };

  return (
    <Container>
      <Title>🔧 Генератор PDF Контрактов</Title>
      
      <Section>
        <SectionTitle>📋 Основные данные</SectionTitle>
        <FormGroup>
          <Label>Номер договора:</Label>
          <Input
            value={contractData.Номер_договора}
            onChange={(e) => handleInputChange('Номер_договора', e.target.value)}
          />
        </FormGroup>
        <FormGroup>
          <Label>Город подписания:</Label>
          <Input
            value={contractData.Город_подписания}
            onChange={(e) => handleInputChange('Город_подписания', e.target.value)}
          />
        </FormGroup>
      </Section>

      <Section>
        <SectionTitle>🏪 Арендодатель</SectionTitle>
        <FormGroup>
          <Label>ФИО / Наименование:</Label>
          <Input
            value={contractData.ФИО_Арендодателя_или_НаименованиеЮЛ}
            onChange={(e) => handleInputChange('ФИО_Арендодателя_или_НаименованиеЮЛ', e.target.value)}
          />
        </FormGroup>
        <FormGroup>
          <Label>Телефон:</Label>
          <Input
            value={contractData.Телефон_Арендодателя}
            onChange={(e) => handleInputChange('Телефон_Арендодателя', e.target.value)}
          />
        </FormGroup>
      </Section>

      <Section>
        <SectionTitle>👤 Арендатор</SectionTitle>
        <FormGroup>
          <Label>ФИО:</Label>
          <Input
            value={contractData.ФИО_Арендатора}
            onChange={(e) => handleInputChange('ФИО_Арендатора', e.target.value)}
          />
        </FormGroup>
        <FormGroup>
          <Label>Серия паспорта:</Label>
          <Input
            value={contractData.Серия_паспорта}
            onChange={(e) => handleInputChange('Серия_паспорта', e.target.value)}
          />
        </FormGroup>
        <FormGroup>
          <Label>Номер паспорта:</Label>
          <Input
            value={contractData.Номер_паспорта}
            onChange={(e) => handleInputChange('Номер_паспорта', e.target.value)}
          />
        </FormGroup>
      </Section>

      <Section>
        <SectionTitle>🎭 Товар</SectionTitle>
        <FormGroup>
          <Label>Название декора:</Label>
          <Input
            value={contractData.Название_декора}
            onChange={(e) => handleInputChange('Название_декора', e.target.value)}
          />
        </FormGroup>
        <FormGroup>
          <Label>Количество:</Label>
          <Input
            value={contractData.Количество}
            onChange={(e) => handleInputChange('Количество', e.target.value)}
          />
        </FormGroup>
      </Section>

      <Section>
        <SectionTitle>💰 Финансы</SectionTitle>
        <FormGroup>
          <Label>Сумма аренды (₽):</Label>
          <Input
            type="number"
            value={contractData.Сумма_аренды}
            onChange={(e) => handleInputChange('Сумма_аренды', e.target.value)}
          />
        </FormGroup>
        <FormGroup>
          <Label>Залог (₽):</Label>
          <Input
            type="number"
            value={contractData.Сумма_залога}
            onChange={(e) => handleInputChange('Сумма_залога', e.target.value)}
          />
        </FormGroup>
      </Section>

      <ButtonGroup>
        <Button 
          className="warning" 
          onClick={handleGeneratePreview}
          disabled={isGenerating}
        >
          {isGenerating ? '⏳ Генерирую...' : '👁️ Показать превью'}
        </Button>
        <Button 
          className="primary" 
          onClick={handleGeneratePDF}
          disabled={isGenerating}
        >
          {isGenerating ? '⏳ Генерирую...' : '📄 Скачать PDF'}
        </Button>
      </ButtonGroup>

      {preview && (
        <PreviewContainer>
          <PreviewTitle>📋 Превью контракта</PreviewTitle>
          <PreviewContent>
            <img src={preview} alt="Превью контракта" />
          </PreviewContent>
        </PreviewContainer>
      )}

      <div style={{ display: 'none' }}>
        {renderContractHTML()}
      </div>
    </Container>
  );
};

export default ContractPDFGenerator;