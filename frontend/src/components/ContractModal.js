import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaTimes, FaDownload, FaCheck, FaFileContract, FaFilePdf } from 'react-icons/fa';
import { generateContractPDF } from '../utils/pdfGenerator';

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
`;

const Modal = styled.div`
  background: white;
  border-radius: 12px;
  max-width: 90vw;
  max-height: 90vh;
  width: 800px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  animation: modalSlideIn 0.3s ease-out;
  display: flex;
  flex-direction: column;

  @keyframes modalSlideIn {
    from {
      opacity: 0;
      transform: translateY(-20px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 2rem;
  border-bottom: 2px solid #f3f4f6;
  background: #f8fafc;
  border-radius: 12px 12px 0 0;
`;

const ModalTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #6b7280;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  transition: all 0.2s ease;
  
  &:hover {
    background: #f3f4f6;
    color: #374151;
  }
`;

const ModalContent = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 2rem;
  max-height: 60vh;
`;

const ContractContent = styled.div`
  font-family: 'Segoe UI', Arial, sans-serif;
  line-height: 1.6;
  color: #333;
  background: #fff;
  border: 1px solid #e0e0e0;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  padding: 2rem;
  margin: 1rem 0;
  border-radius: 8px;
`;

const AgreementCheckbox = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 1rem 0;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
  border: 2px solid #e5e7eb;
  transition: all 0.3s ease;

  &.agreed {
    border-color: #10b981;
    background: #f0fdf4;
  }
`;

const Checkbox = styled.input`
  width: 20px;
  height: 20px;
  cursor: pointer;
`;

const AgreementText = styled.label`
  font-size: 0.875rem;
  color: #374151;
  cursor: pointer;
  font-weight: 500;
`;

const ModalFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 2rem;
  border-top: 2px solid #f3f4f6;
  background: #f8fafc;
  border-radius: 0 0 12px 12px;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 1rem;
`;

const Button = styled.button`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &.cancel {
    background: #f3f4f6;
    color: #6b7280;
    
    &:hover {
      background: #e5e7eb;
    }
  }

  &.confirm {
    background: #2563eb;
    color: white;
    
    &:hover {
      background: #1d4ed8;
    }
  }

  &.download {
    background: #10b981;
    color: white;
    
    &:hover {
      background: #059669;
    }
    
    &.pdf {
      background: #dc2626;
      
      &:hover {
        background: #b91c1c;
      }
    }
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const AgreementStatus = styled.div`
  margin-top: 20px;
  padding: 15px;
  background-color: #f0fdf4;
  border: 1px solid #10b981;
  border-radius: 8px;
  color: #065f46;
  font-weight: bold;

  h3 {
    margin-top: 0;
    margin-bottom: 10px;
    color: #065f46;
  }
`;

const StatusRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
`;

const StatusLabel = styled.span`
  font-weight: 500;
`;

const StatusValue = styled.span`
  font-weight: 600;
  color: #10b981;

  &.accepted {
    color: #10b981;
  }

  &.pending {
    color: #f59e0b;
  }
`;

const ContractModal = ({ 
  isOpen, 
  onClose, 
  booking, 
  user, 
  onAgree, 
  mode = 'client'
}) => {
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [existingContract, setExistingContract] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setAgreed(false);
      // Загружаем существующий договор для всех режимов
      if (booking) {
        console.log('🔄 Loading contract for mode:', mode);
        loadExistingContract();
      } else {
        console.log('🔄 No booking provided');
        setExistingContract(null);
      }
    }
  }, [isOpen, mode, booking]);

  // Функция для преобразования числа в слова (упрощенная версия)
  const numberToWords = (num) => {
    const ones = ['', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять'];
    const tens = ['', '', 'двадцать', 'тридцать', 'сорок', 'пятьдесят', 'шестьдесят', 'семьдесят', 'восемьдесят', 'девяносто'];
    const teens = ['десять', 'одиннадцать', 'двенадцать', 'тринадцать', 'четырнадцать', 'пятнадцать', 'шестнадцать', 'семнадцать', 'восемнадцать', 'девятнадцать'];
    
    if (num === 0) return 'ноль';
    if (num < 10) return ones[num];
    if (num < 20) return teens[num - 10];
    if (num < 100) {
      const ten = Math.floor(num / 10);
      const one = num % 10;
      return tens[ten] + (one > 0 ? ' ' + ones[one] : '');
    }
    if (num < 1000) {
      const hundred = Math.floor(num / 100);
      const remainder = num % 100;
      let result = '';
      if (hundred === 1) result = 'сто';
      else if (hundred === 2) result = 'двести';
      else if (hundred === 3) result = 'триста';
      else if (hundred === 4) result = 'четыреста';
      else if (hundred === 5) result = 'пятьсот';
      else if (hundred === 6) result = 'шестьсот';
      else if (hundred === 7) result = 'семьсот';
      else if (hundred === 8) result = 'восемьсот';
      else if (hundred === 9) result = 'девятьсот';
      
      if (remainder > 0) result += ' ' + numberToWords(remainder);
      return result;
    }
    return num.toString();
  };

  const loadExistingContract = async () => {
    try {
      const { getContract } = require('../utils/api');
      const response = await getContract(booking.id);
      
      if (response.data.success) {
        setExistingContract(response.data.contract);
        console.log('✅ Existing contract loaded:', response.data.contract);
      } else {
        console.error('❌ Error loading contract:', response.data.error);
        setExistingContract(null);
      }
    } catch (error) {
      console.error('❌ Error loading contract:', error);
      setExistingContract(null);
    }
  };

  if (!isOpen || !booking) return null;

  const contractNumber = `ДОГ-${booking.id.toString().padStart(6, '0')}`;
  const contractDate = new Date().toLocaleDateString('ru-RU');
  
  // Функция для формирования данных договора
  const getContractData = () => {
    const baseData = {
      Номер_договора: contractNumber,
      Дата_подписания_ДД_ММ_ГГГГ: contractDate,
      Город_подписания: 'Москва',
      ФИО_Арендодателя_или_НаименованиеЮЛ: `${booking.seller_first_name || 'Не указано'} ${booking.seller_last_name || ''}`.trim() || 'Не указано',
      ФИО_Арендатора: `${booking.client_first_name || 'Не указано'} ${booking.client_last_name || ''}`.trim() || 'Не указано',
      Название_декора: booking.product_title || 'Не указано',
      Количество: booking.quantity || 1,
      Количество_суток: booking.total_days || 0,
      Дата_начала_ДД_ММ_ГГГГ: new Date(booking.start_date).toLocaleDateString('ru-RU'),
      Дата_окончания_ДД_ММ_ГГГГ: new Date(booking.end_date).toLocaleDateString('ru-RU'),
      Сумма_аренды: booking.total_amount || 0,
      Сумма_аренды_прописью: `${numberToWords(booking.total_amount || 0)} рублей`,
      Сумма_залога: booking.deposit_amount || 0,
      Название_платформы: 'Arenda',
      Email_Арендодателя: booking.seller_email || 'Не указано',
      Email_Арендатора: booking.client_email || 'Не указано',
      // Используем существующие данные согласия, если они есть
      Согласие_клиента: existingContract?.clientAgreed ? 'СОГЛАСЕН' : (mode === 'client' && agreed ? 'СОГЛАСЕН' : 'НЕ СОГЛАСЕН'),
      Согласие_продавца: existingContract?.sellerAgreed ? 'СОГЛАСЕН' : (mode === 'seller' && agreed ? 'СОГЛАСЕН' : 'НЕ СОГЛАСЕН'),
      Дата_согласия_клиента: existingContract?.clientAgreedAt ? new Date(existingContract.clientAgreedAt).toLocaleString('ru-RU') : (mode === 'client' && agreed ? new Date().toLocaleString('ru-RU') : 'Не подписан'),
      Дата_согласия_продавца: existingContract?.sellerAgreedAt ? new Date(existingContract.sellerAgreedAt).toLocaleString('ru-RU') : (mode === 'seller' && agreed ? new Date().toLocaleString('ru-RU') : 'Не подписан'),
      // Дополнительные поля для полного договора
      ФИО_представителя_если_ЮЛ: `${booking.seller_first_name || 'Не указано'} ${booking.seller_last_name || ''}`.trim() || 'Не указано',
      Устав_Доверенность: 'действующий от своего имени',
      Серия_паспорта: '0000',
      Номер_паспорта: '000000',
      Кем_выдан_паспорт: 'УФМС России',
      Дата_выдачи_паспорта: '01.01.2020',
      Адрес_регистрации: 'г. Москва',
      Описание_состояния: 'Отличное',
      Артикул_или_ID: booking.id,
      Дата_передачи_ДД_ММ_ГГГГ: new Date(booking.start_date).toLocaleDateString('ru-RU'),
      Адрес_передачи: 'г. Москва',
      Способ_передачи: 'Лично',
      Дата_возврата_ДД_ММ_ГГГГ: new Date(booking.end_date).toLocaleDateString('ru-RU'),
      Адрес_возврата: 'г. Москва',
      Способ_возврата: 'Лично',
      Сумма_предоплаты: Math.round((booking.total_amount || 0) * 0.3),
      Штраф_за_сутки: Math.round((booking.total_amount || 0) / (booking.total_days || 1) * 0.5),
      ИНН_Арендодателя: '000000000000',
      Адрес_Арендодателя: 'г. Москва',
      Телефон_Арендодателя: booking.seller_phone || '+7 (000) 000-00-00',
      Телефон_Арендатора: booking.client_phone || '+7 (000) 000-00-00',
      ФИО_подписанта: `${booking.seller_first_name || 'Не указано'} ${booking.seller_last_name || ''}`.trim() || 'Не указано',
      Дата_подписания: contractDate,
      Дата_и_время_подписания_полностью: new Date().toLocaleString('ru-RU'),
      IP_пользователя: '127.0.0.1',
      ID_сессии: Math.random().toString(36).substr(2, 9)
    };
    
    return baseData;
  };

  const contractData = getContractData();

  // Debug logging
  console.log('📋 Contract data:', {
    mode,
    agreed,
    existingContract: existingContract ? {
      clientAgreed: existingContract.clientAgreed,
      sellerAgreed: existingContract.sellerAgreed,
      clientAgreedAt: existingContract.clientAgreedAt,
      sellerAgreedAt: existingContract.sellerAgreedAt
    } : null,
    agreementData: {
      clientAgreed: contractData.Согласие_клиента,
      sellerAgreed: contractData.Согласие_продавца,
      clientAgreedAt: contractData.Дата_согласия_клиента,
      sellerAgreedAt: contractData.Дата_согласия_продавца
    },
    bookingData: {
      sellerName: `${booking.seller_first_name} ${booking.seller_last_name}`,
      clientName: `${booking.client_first_name} ${booking.client_last_name}`,
      sellerEmail: booking.seller_email,
      clientEmail: booking.client_email
    }
  });

  const replacePlaceholders = (template) => {
    // Получаем актуальные данные договора
    const currentContractData = getContractData();
    console.log('🔄 Заменяю плейсхолдеры в шаблоне...');
    console.log('📋 Данные для замены:', currentContractData);
    
    let result = template;
    Object.keys(currentContractData).forEach(key => {
      const placeholder = `{${key}}`;
      const value = currentContractData[key] || '';
      result = result.replace(new RegExp(placeholder, 'g'), value);
      console.log(`🔍 Заменяю ${placeholder} на "${value}"`);
    });
    
    console.log('✅ Замена плейсхолдеров завершена');
    return result;
  };

  const handleAgree = async () => {
    if (!agreed) {
      alert('Необходимо согласиться с условиями договора');
      return;
    }

    setLoading(true);
    try {
      console.log('📋 Согласие с договором...');
      
      // Вызываем callback с данными договора
      await onAgree(contractData);
      
      console.log('✅ Согласие с договором успешно обработано');
      
    } catch (error) {
      console.error('❌ Ошибка при согласии с договором:', error);
      alert('Произошла ошибка при согласии с договором');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    // Обновляем данные договора перед генерацией
    const updatedContractData = getContractData();
    const filledTemplate = replacePlaceholders(contractTemplate);
    const blob = new Blob([filledTemplate], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${contractNumber}_${contractDate.replace(/\./g, '-')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPDF = async () => {
    try {
      console.log('📄 Генерирую PDF контракта...');
      
      // Получаем актуальные данные договора
      const currentContractData = getContractData();
      
      // Загружаем полный шаблон из файла
      const fullTemplate = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Договор аренды декора</title>
  <style>
    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 40px auto;
      padding: 20px;
      background: #fff;
      border: 1px solid #e0e0e0;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
      border-bottom: 2px solid #0056b3;
      padding-bottom: 15px;
    }
    .header h1 {
      font-size: 22px;
      color: #0056b3;
      margin: 0;
    }
    .section {
      margin-bottom: 25px;
    }
    .section h2 {
      font-size: 18px;
      color: #0056b3;
      border-bottom: 1px solid #ddd;
      padding-bottom: 5px;
      margin-bottom: 15px;
    }
    .table {
      width: 100%;
      border-collapse: collapse;
      margin: 15px 0;
    }
    .table th, .table td {
      border: 1px solid #ccc;
      padding: 10px;
      text-align: left;
      vertical-align: top;
    }
    .table th {
      background-color: #f5f8ff;
      width: 30%;
    }
    .signature-block {
      display: flex;
      justify-content: space-between;
      margin-top: 40px;
      gap: 20px;
    }
    .signature-col {
      flex: 1;
      border-top: 1px solid #000;
      padding-top: 5px;
      font-size: 14px;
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
    .agreement {
      background: #f0fdf4;
      border: 2px solid #10b981;
      padding: 10px;
      margin: 10px 0;
      border-radius: 5px;
      font-weight: bold;
      color: #065f46;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>ДОГОВОР АРЕНДЫ ДЕКОРА № {Номер_договора}</h1>
    <p>от «{Дата_подписания_ДД_ММ_ГГГГ}»</p>
    <p>г. {Город_подписания}</p>
  </div>

  <p>
    <strong>{ФИО_Арендодателя_или_НаименованиеЮЛ}</strong>, именуемое в дальнейшем <strong>«Арендодатель»</strong>,
    в лице {ФИО_представителя_если_ЮЛ}, действующего на основании {Устава/Доверенности},
    с одной стороны, и
  </p>

  <p>
    <strong>{ФИО_Арендатора}</strong>, паспорт: {Серия_паспорта} № {Номер_паспорта}, выдан {Кем_выдан_паспорт},
    {Дата_выдачи_паспорта}, зарегистрирован(а) по адресу: {Адрес_регистрации},
    именуемый(ая) в дальнейшем <strong>«Арендатор»</strong>, с другой стороны,
  </p>

  <p>вместе именуемые <strong>«Стороны»</strong>, заключили настоящий договор о нижеследующем:</p>

  <div class="section">
    <h2>1. Предмет договора</h2>
    <p><strong>1.1.</strong> Арендодатель предоставляет Арендатору во временное пользование следующее имущество (далее — <strong>«Декор»</strong>):</p>
    <table class="table">
      <tr>
        <th>Наименование</th>
        <td>{Название_декора}</td>
      </tr>
      <tr>
        <th>Количество</th>
        <td>{Количество}</td>
      </tr>
      <tr>
        <th>Состояние</th>
        <td>{Описание_состояния}</td>
      </tr>
      <tr>
        <th>Артикул / ID</th>
        <td>{Артикул_или_ID}</td>
      </tr>
    </table>
    <p><strong>1.2.</strong> Передача Декора осуществляется по <strong>Акту приёма-передачи</strong>, являющемуся неотъемлемой частью настоящего договора.</p>
  </div>

  <div class="section">
    <h2>2. Срок аренды</h2>
    <p><strong>2.1.</strong> Срок аренды составляет <strong>{Количество_суток} суток</strong> с «{Дата_начала_ДД_ММ_ГГГГ}» по «{Дата_окончания_ДД_ММ_ГГГГ}» включительно.</p>
    <p><strong>2.2.</strong> Передача Декора:</p>
    <ul>
      <li><strong>Дата:</strong> {Дата_передачи_ДД_ММ_ГГГГ}</li>
      <li><strong>Место:</strong> {Адрес_передачи}</li>
      <li><strong>Способ:</strong> {Способ_передачи}</li>
    </ul>
    <p><strong>2.3.</strong> Возврат Декора:</p>
    <ul>
      <li><strong>Срок:</strong> не позднее «{Дата_возврата_ДД_ММ_ГГГГ}»</li>
      <li><strong>Место:</strong> {Адрес_возврата}</li>
      <li><strong>Способ:</strong> {Способ_возврата}</li>
    </ul>
  </div>

  <div class="section">
    <h2>3. Стоимость аренды и порядок расчётов</h2>
    <p><strong>3.1.</strong> Стоимость аренды: <strong>{Сумма_аренды} ₽</strong> ({Сумма_аренды_прописью} рублей).</p>
    <p><strong>3.2.</strong> Оплата:</p>
    <ul>
      <li><strong>Предоплата:</strong> {Сумма_предоплаты} ₽ — при заключении договора.</li>
      <li><strong>Залог:</strong> {Сумма_залога} ₽ — блокируется на карте Арендатора.</li>
    </ul>
    <p><strong>3.3.</strong> Залог возвращается в течение 24 часов после возврата Декора. При повреждении — сумма может быть удержана.</p>
  </div>

  <div class="section">
    <h2>4. Права и обязанности сторон</h2>
    <p><strong>4.1. Арендодатель обязуется:</strong></p>
    <ul>
      <li>Передать Декор в надлежащем состоянии.</li>
      <li>Принять Декор обратно в установленный срок.</li>
    </ul>
    <p><strong>4.2. Арендатор обязуется:</strong></p>
    <ul>
      <li>Использовать Декор только по назначению.</li>
      <li>Не передавать третьим лицам.</li>
      <li>Вернуть вовремя и в чистом виде.</li>
    </ul>
    <p><strong>4.3. Запрещено:</strong> использовать в агрессивных условиях (дождь, огонь), если иное не согласовано.</p>
  </div>

  <div class="section">
    <h2>5. Акт приёма-передачи</h2>
    <p><strong>5.1.</strong> Факт передачи и возврата подтверждается <strong>фото- и видеофиксацией</strong> в личном кабинете на платформе <strong>{Название_платформы}</strong>.</p>
    <p><strong>5.2.</strong> Акт считается подписанным при подтверждении обеими сторонами состояния и комплектности.</p>
  </div>

  <div class="section">
    <h2>6. Ответственность сторон</h2>
    <p><strong>6.1.</strong> При повреждении/утрате — ущерб возмещается из залога.</p>
    <p><strong>6.2.</strong> За просрочку возврата — штраф: <strong>{Штраф_за_сутки} ₽ за день</strong>.</p>
    <p><strong>6.3.</strong> Платформа <strong>{Название_платформы}</strong> не является стороной договора.</p>
  </div>

  <div class="section">
    <h2>7. Разрешение споров</h2>
    <p><strong>7.1.</strong> Споры решаются переговорами.</p>
    <p><strong>7.2.</strong> При отсутствии согласия — спор передаётся в суд по месту нахождения Арендодателя (для юрлиц) или жительства Арендатора (для физлиц).</p>
  </div>

  <div class="section">
    <h2>8. Прочие условия</h2>
    <p><strong>8.1.</strong> Договор в двух экземплярах, одинаковой силы.</p>
    <p><strong>8.2.</strong> Считается заключённым с момента <strong>простой электронной подписи</strong> на платформе <strong>{Название_платформы}</strong>.</p>
    <p><strong>8.3.</strong> Подписание — нажатием кнопки «Принимаю».</p>
    <p><strong>8.4.</strong> Соответствует ст. 160 ГК РФ и ФЗ "Об электронной подписи".</p>
  </div>

  <div class="section">
    <h2>9. Реквизиты и подписи сторон</h2>
    <div class="signature-block">
      <div class="signature-col">
        <p><strong>Арендодатель</strong></p>
        <p>{ФИО_Арендодателя_или_НаименованиеЮЛ}</p>
        <p>ИНН: {ИНН_Арендодателя}</p>
        <p>Адрес: {Адрес_Арендодателя}</p>
        <p>Тел.: {Телефон_Арендодателя}</p>
        <p>Email: {Email_Арендодателя}</p>
        <br>
        <p>Подпись: ___________ /{ФИО_подписанта}/</p>
        <p>«{Дата_подписания}»</p>
        <div class="agreement">СОГЛАСЕН: {Согласие_продавца} {Дата_согласия_продавца}</div>
      </div>
      <div class="signature-col">
        <p><strong>Арендатор</strong></p>
        <p>{ФИО_Арендатора}</p>
        <p>Паспорт: {Серия_паспорта} № {Номер_паспорта}</p>
        <p>Выдан: {Кем_выдан_паспорт}, {Дата_выдачи_паспорта}</p>
        <p>Адрес: {Адрес_регистрации}</p>
        <p>Тел.: {Телефон_Арендатора}</p>
        <p>Email: {Email_Арендатора}</p>
        <br>
        <p>Подпись: ___________ /{ФИО_Арендатора}/</p>
        <p>«{Дата_подписания}»</p>
        <div class="agreement">СОГЛАСЕН: {Согласие_клиента} {Дата_согласия_клиента}</div>
      </div>
    </div>
  </div>

  <div class="note">
    <p><strong>Подтверждение электронной подписи:</strong></p>
    <p>Дата и время: {Дата_и_время_подписания_полностью}</p>
    <p>IP-адрес: {IP_пользователя}</p>
    <p>ID сессии: {ID_сессии}</p>
    <p>Подписано через платформу: <span class="highlight">{Название_платформы}</span></p>
  </div>
</body>
</html>`;
      
      // Заменяем плейсхолдеры в шаблоне на реальные данные
      const filledTemplate = replacePlaceholders(fullTemplate);
      console.log('📋 Заполненный HTML шаблон:', filledTemplate);
      
      // Генерируем PDF с помощью новой утилиты
      const fileName = `Договор_${currentContractData.Номер_договора}_${currentContractData.Дата_подписания_ДД_ММ_ГГГГ.replace(/\./g, '-')}`;
      await generateContractPDF(
        currentContractData,
        filledTemplate,
        fileName
      );
      
      console.log('✅ PDF контракта сгенерирован успешно!');
      
    } catch (error) {
      console.error('❌ Ошибка при создании PDF:', error);
      alert('Ошибка при создании PDF файла: ' + error.message);
    }
  };

  const contractTemplate = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Договор аренды декора</title>
  <style>
    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 40px auto;
      padding: 20px;
      background: #fff;
      border: 1px solid #e0e0e0;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
      border-bottom: 2px solid #0056b3;
      padding-bottom: 15px;
    }
    .header h1 {
      font-size: 22px;
      color: #0056b3;
      margin: 0;
    }
    .section {
      margin-bottom: 25px;
    }
    .section h2 {
      font-size: 18px;
      color: #0056b3;
      border-bottom: 1px solid #ddd;
      padding-bottom: 5px;
      margin-bottom: 15px;
    }
    .table {
      width: 100%;
      border-collapse: collapse;
      margin: 15px 0;
    }
    .table th, .table td {
      border: 1px solid #ccc;
      padding: 10px;
      text-align: left;
      vertical-align: top;
    }
    .table th {
      background-color: #f5f8ff;
      width: 30%;
    }
    .signature-block {
      display: flex;
      justify-content: space-between;
      margin-top: 40px;
      gap: 20px;
    }
    .signature-col {
      flex: 1;
      border-top: 1px solid #000;
      padding-top: 5px;
      font-size: 14px;
    }
    .agreement {
      background: #f0fdf4;
      border: 2px solid #10b981;
      padding: 10px;
      margin: 10px 0;
      border-radius: 5px;
      font-weight: bold;
      color: #065f46;
    }
  </style>
</head>
<body>

  <div class="header">
    <h1>ДОГОВОР АРЕНДЫ ДЕКОРА № {Номер_договора}</h1>
    <p>от «{Дата_подписания_ДД_ММ_ГГГГ}»</p>
    <p>г. {Город_подписания}</p>
  </div>

  <p>
    <strong>{ФИО_Арендодателя_или_НаименованиеЮЛ}</strong>, именуемое в дальнейшем <strong>«Арендодатель»</strong>,
    с одной стороны, и
  </p>

  <p>
    <strong>{ФИО_Арендатора}</strong>, именуемый(ая) в дальнейшем <strong>«Арендатор»</strong>, с другой стороны,
  </p>

  <p>вместе именуемые <strong>«Стороны»</strong>, заключили настоящий договор о нижеследующем:</p>

  <div class="section">
    <h2>1. Предмет договора</h2>
    <p><strong>1.1.</strong> Арендодатель предоставляет Арендатору во временное пользование следующее имущество (далее — <strong>«Декор»</strong>):</p>
    <table class="table">
      <tr>
        <th>Наименование</th>
        <td>{Название_декора}</td>
      </tr>
      <tr>
        <th>Количество дней</th>
        <td>{Количество_суток}</td>
      </tr>
      <tr>
        <th>Период аренды</th>
        <td>{Дата_начала_ДД_ММ_ГГГГ} - {Дата_окончания_ДД_ММ_ГГГГ}</td>
      </tr>
    </table>
  </div>

  <div class="section">
    <h2>2. Стоимость аренды</h2>
    <p><strong>2.1.</strong> Стоимость аренды: <strong>{Сумма_аренды} ₽</strong></p>
    <p><strong>2.2.</strong> Залог: <strong>{Сумма_залога} ₽</strong></p>
  </div>

  <div class="section">
    <h2>3. Подписи сторон</h2>
    <div class="signature-block">
      <div class="signature-col">
        <p><strong>Арендодатель</strong></p>
        <p>{ФИО_Арендодателя_или_НаименованиеЮЛ}</p>
        <p>Email: {Email_Арендодателя}</p>
        <p>Подпись: ___________ /{ФИО_Арендодателя_или_НаименованиеЮЛ}/</p>
        <p>«{Дата_подписания_ДД_ММ_ГГГГ}»</p>
        <div class="agreement">СОГЛАСЕН: {Согласие_продавца} {Дата_согласия_продавца}</div>
      </div>
      <div class="signature-col">
        <p><strong>Арендатор</strong></p>
        <p>{ФИО_Арендатора}</p>
        <p>Email: {Email_Арендатора}</p>
        <p>Подпись: ___________ /{ФИО_Арендатора}/</p>
        <p>«{Дата_подписания_ДД_ММ_ГГГГ}»</p>
        <div class="agreement">СОГЛАСЕН: {Согласие_клиента} {Дата_согласия_клиента}</div>
      </div>
    </div>
  </div>

</body>
</html>`;

  const filledTemplate = replacePlaceholders(contractTemplate);

  return (
    <ModalOverlay onClick={onClose}>
      <Modal onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>
            <FaFileContract />
            {mode === 'view' ? 'Просмотр договора' : 'Договор аренды'} №{contractNumber}
          </ModalTitle>
          <CloseButton onClick={onClose}>×</CloseButton>
        </ModalHeader>

        <ModalContent>
          <ContractContent 
            dangerouslySetInnerHTML={{ __html: replacePlaceholders(contractTemplate) }}
          />
          
          {/* Отображение статуса соглашений */}
          {existingContract && (
            <AgreementStatus>
              <h3>Статус подписания договора:</h3>
              <StatusRow>
                <StatusLabel>Клиент:</StatusLabel>
                <StatusValue className={existingContract.clientAgreed ? 'accepted' : 'pending'}>
                  {existingContract.clientAgreed ? '✅ Подписан' : '⏳ Ожидает подписи'}
                  {existingContract.clientAgreedAt && (
                    <small> ({new Date(existingContract.clientAgreedAt).toLocaleString('ru-RU')})</small>
                  )}
                </StatusValue>
              </StatusRow>
              <StatusRow>
                <StatusLabel>Продавец:</StatusLabel>
                <StatusValue className={existingContract.sellerAgreed ? 'accepted' : 'pending'}>
                  {existingContract.sellerAgreed ? '✅ Подписан' : '⏳ Ожидает подписи'}
                  {existingContract.sellerAgreedAt && (
                    <small> ({new Date(existingContract.sellerAgreedAt).toLocaleString('ru-RU')})</small>
                  )}
                </StatusValue>
              </StatusRow>
            </AgreementStatus>
          )}
        </ModalContent>

        <ModalFooter>
          {/* Показываем чекбокс только для режимов подписания */}
          {mode !== 'view' && (
            <AgreementCheckbox className={agreed ? 'agreed' : ''}>
              <Checkbox
                type="checkbox"
                id="agreement"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                disabled={existingContract && existingContract[mode === 'client' ? 'clientAgreed' : 'sellerAgreed']}
              />
              <AgreementText htmlFor="agreement">
                {existingContract && existingContract[mode === 'client' ? 'clientAgreed' : 'sellerAgreed'] 
                  ? 'Согласие уже дано' 
                  : 'Я согласен с условиями договора аренды'
                }
              </AgreementText>
            </AgreementCheckbox>
          )}

          <ActionButtons>
            <Button className="download" onClick={handleDownload}>
              <FaDownload />
              HTML
            </Button>
            <Button className="download pdf" onClick={handleDownloadPDF}>
              <FaFilePdf />
              PDF
            </Button>
            <Button className="cancel" onClick={onClose}>
              {mode === 'view' ? 'Закрыть' : 'Отмена'}
            </Button>
            
            {/* Показываем кнопку согласия только для режимов подписания */}
            {mode !== 'view' && (
              !existingContract || !existingContract[mode === 'client' ? 'clientAgreed' : 'sellerAgreed'] ? (
                <Button 
                  className="confirm" 
                  onClick={handleAgree}
                  disabled={!agreed || loading}
                >
                  <FaCheck />
                  {loading ? 'Обработка...' : 'Согласиться'}
                </Button>
              ) : (
                <Button className="confirm" disabled>
                  <FaCheck />
                  Уже согласовано
                </Button>
              )
            )}
          </ActionButtons>
        </ModalFooter>
      </Modal>
    </ModalOverlay>
  );
};

export default ContractModal; 