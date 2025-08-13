import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaTimes, FaCheck, FaFileContract, FaDownload, FaUser, FaStore } from 'react-icons/fa';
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

const AgreementSection = styled.div`
  margin-bottom: 2rem;
  padding: 1.5rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #f9fafb;
`;

const AgreementHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #e5e7eb;
`;

const AgreementTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
`;

const AgreementStatus = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 500;
  font-size: 0.875rem;
  
  ${props => props.accepted ? `
    background: #d1fae5;
    color: #065f46;
    border: 1px solid #a7f3d0;
  ` : `
    background: #fef3c7;
    color: #92400e;
    border: 1px solid #fde68a;
  `}
`;

const AgreementCheckbox = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 1rem 0;
  padding: 1rem;
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 6px;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #3b82f6;
  }
  
  ${props => props.checked && `
    border-color: #10b981;
    background: #f0fdf4;
  `}
`;

const Checkbox = styled.input`
  width: 1.25rem;
  height: 1.25rem;
  accent-color: #10b981;
  cursor: pointer;
`;

const CheckboxLabel = styled.label`
  font-size: 1rem;
  font-weight: 500;
  color: #374151;
  cursor: pointer;
  flex: 1;
`;

const AgreementText = styled.div`
  font-size: 0.875rem;
  color: #6b7280;
  line-height: 1.5;
  margin-top: 0.5rem;
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
  
  ${props => props.primary ? `
    background: #3b82f6;
    color: white;
    
    &:hover {
      background: #2563eb;
    }
    
    &:disabled {
      background: #9ca3af;
      cursor: not-allowed;
    }
  ` : `
    background: #f3f4f6;
    color: #374151;
    
    &:hover {
      background: #e5e7eb;
    }
  `}
`;

const PDFSection = styled.div`
  margin-top: 2rem;
  padding: 1.5rem;
  background: #f0f9ff;
  border: 1px solid #0ea5e9;
  border-radius: 8px;
  text-align: center;
`;

const PDFTitle = styled.h4`
  font-size: 1.125rem;
  font-weight: 600;
  color: #0c4a6e;
  margin: 0 0 1rem 0;
`;

const PDFDescription = styled.p`
  color: #0369a1;
  margin: 0 0 1.5rem 0;
  line-height: 1.5;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
`;

const AgreementModal = ({ 
  isOpen, 
  onClose, 
  booking, 
  user, 
  onAgreementUpdate 
}) => {
  const [clientAgreed, setClientAgreed] = useState(false);
  const [sellerAgreed, setSellerAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [agreementStatus, setAgreementStatus] = useState(null);

  useEffect(() => {
    if (isOpen && booking) {
      setClientAgreed(booking.client_agreement_accepted || false);
      setSellerAgreed(booking.seller_agreement_accepted || false);
      loadAgreementStatus();
    }
  }, [isOpen, booking]);

  const loadAgreementStatus = async () => {
    try {
      const response = await fetch(`/api/agreements/${booking.id}/status`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setAgreementStatus(data.agreementStatus);
      }
    } catch (error) {
      console.error('Ошибка загрузки статуса соглашений:', error);
    }
  };

  const handleClientAgreement = async () => {
    if (!user || user.role !== 'client') return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/agreements/${booking.id}/client/accept`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setClientAgreed(true);
        setAgreementStatus(prev => ({
          ...prev,
          clientAccepted: true,
          clientAcceptedAt: new Date().toISOString(),
          isReady: data.agreementReady
        }));
        
        if (onAgreementUpdate) {
          onAgreementUpdate();
        }
      }
    } catch (error) {
      console.error('Ошибка принятия соглашения:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSellerAgreement = async () => {
    if (!user || user.role !== 'seller') return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/agreements/${booking.id}/seller/accept`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSellerAgreed(true);
        setAgreementStatus(prev => ({
          ...prev,
          sellerAccepted: true,
          sellerAcceptedAt: new Date().toISOString(),
          isReady: data.agreementReady
        }));
        
        if (onAgreementUpdate) {
          onAgreementUpdate();
        }
      }
    } catch (error) {
      console.error('Ошибка принятия соглашения:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePDF = async () => {
    try {
      const response = await fetch(`/api/agreements/${booking.id}/pdf`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        
        // Генерируем PDF с данными договора
        const contractHTML = generateContractHTML(data.contractData);
        await generateContractPDF(data.contractData, contractHTML, `Договор_${data.contractData.contractNumber}`);
      }
    } catch (error) {
      console.error('Ошибка генерации PDF:', error);
    }
  };

  const generateContractHTML = (contractData) => {
    return `
      <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto;">
        <h1 style="text-align: center; color: #1f2937; border-bottom: 2px solid #3b82f6; padding-bottom: 10px;">
          ДОГОВОР АРЕНДЫ №${contractData.contractNumber}
        </h1>
        
        <p style="text-align: center; color: #6b7280; margin-bottom: 30px;">
          Дата: ${contractData.contractDate}
        </p>
        
        <div style="margin-bottom: 30px;">
          <h3 style="color: #1f2937; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px;">
            СТОРОНЫ ДОГОВОРА
          </h3>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 15px;">
            <div>
              <h4 style="color: #374151; margin: 0 0 10px 0;">АРЕНДАТОР (КЛИЕНТ):</h4>
              <p style="margin: 5px 0;"><strong>ФИО:</strong> ${contractData.clientInfo.name}</p>
              <p style="margin: 5px 0;"><strong>Email:</strong> ${contractData.clientInfo.email}</p>
              <p style="margin: 5px 0;"><strong>Телефон:</strong> ${contractData.clientInfo.phone}</p>
              <p style="margin: 5px 0;"><strong>Адрес:</strong> ${contractData.clientInfo.address}</p>
            </div>
            
            <div>
              <h4 style="color: #374151; margin: 0 0 10px 0;">АРЕНДОДАТЕЛЬ (ПРОДАВЕЦ):</h4>
              <p style="margin: 5px 0;"><strong>ФИО:</strong> ${contractData.sellerInfo.name}</p>
              <p style="margin: 5px 0;"><strong>Email:</strong> ${contractData.sellerInfo.email}</p>
              <p style="margin: 5px 0;"><strong>Телефон:</strong> ${contractData.sellerInfo.phone}</p>
              <p style="margin: 5px 0;"><strong>Адрес:</strong> ${contractData.sellerInfo.address}</p>
            </div>
          </div>
        </div>
        
        <div style="margin-bottom: 30px;">
          <h3 style="color: #1f2937; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px;">
            ПРЕДМЕТ ДОГОВОРА
          </h3>
          
          <div style="margin-top: 15px;">
            <p style="margin: 10px 0;"><strong>Наименование:</strong> ${contractData.productInfo.title}</p>
            <p style="margin: 10px 0;"><strong>Описание:</strong> ${contractData.productInfo.description}</p>
            <p style="margin: 10px 0;"><strong>Категория:</strong> ${contractData.productInfo.category}</p>
            <p style="margin: 10px 0;"><strong>Стоимость за день:</strong> ${contractData.productInfo.dailyRate} ₽</p>
            <p style="margin: 10px 0;"><strong>Общая стоимость:</strong> ${contractData.productInfo.totalAmount} ₽</p>
            <p style="margin: 10px 0;"><strong>Депозит:</strong> ${contractData.productInfo.depositAmount} ₽</p>
          </div>
        </div>
        
        <div style="margin-bottom: 30px;">
          <h3 style="color: #1f2937; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px;">
            УСЛОВИЯ АРЕНДЫ
          </h3>
          
          <div style="margin-top: 15px;">
            <p style="margin: 10px 0;"><strong>Дата начала:</strong> ${contractData.rentalInfo.startDate}</p>
            <p style="margin: 10px 0;"><strong>Дата окончания:</strong> ${contractData.rentalInfo.endDate}</p>
            <p style="margin: 10px 0;"><strong>Количество дней:</strong> ${contractData.rentalInfo.totalDays}</p>
            <p style="margin: 10px 0;"><strong>Количество единиц:</strong> ${contractData.rentalInfo.quantity}</p>
          </div>
        </div>
        
        <div style="margin-bottom: 30px;">
          <h3 style="color: #1f2937; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px;">
            СОГЛАСИЯ СТОРОН
          </h3>
          
          <div style="margin-top: 15px;">
            <p style="margin: 10px 0;"><strong>Версия соглашения:</strong> ${contractData.agreements.version}</p>
            <p style="margin: 10px 0;"><strong>Клиент принял:</strong> ${contractData.agreements.clientAccepted ? 'Да' : 'Нет'}</p>
            ${contractData.agreements.clientAcceptedAt ? `<p style="margin: 10px 0;"><strong>Дата принятия клиентом:</strong> ${contractData.agreements.clientAcceptedAt}</p>` : ''}
            <p style="margin: 10px 0;"><strong>Продавец принял:</strong> ${contractData.agreements.sellerAccepted ? 'Да' : 'Нет'}</p>
            ${contractData.agreements.sellerAcceptedAt ? `<p style="margin: 10px 0;"><strong>Дата принятия продавцом:</strong> ${contractData.agreements.sellerAcceptedAt}</p>` : ''}
          </div>
        </div>
        
        <div style="margin-top: 50px; display: grid; grid-template-columns: 1fr 1fr; gap: 40px;">
          <div style="text-align: center;">
            <div style="border-top: 1px solid #000; padding-top: 10px; margin-top: 30px;">
              <p style="margin: 5px 0;"><strong>Подпись арендатора</strong></p>
              <p style="margin: 5px 0; color: #6b7280;">${contractData.clientInfo.name}</p>
            </div>
          </div>
          
          <div style="text-align: center;">
            <div style="border-top: 1px solid #000; padding-top: 10px; margin-top: 30px;">
              <p style="margin: 5px 0;"><strong>Подпись арендодателя</strong></p>
              <p style="margin: 5px 0; color: #6b7280;">${contractData.sellerInfo.name}</p>
            </div>
          </div>
        </div>
      </div>
    `;
  };

  if (!isOpen || !booking) return null;

  const isClient = user?.role === 'client';
  const isSeller = user?.role === 'seller';
  const canAcceptClient = isClient && !clientAgreed && booking.status === 'confirmed';
  const canAcceptSeller = isSeller && !sellerAgreed && booking.status === 'confirmed';
  const bothAgreed = clientAgreed && sellerAgreed;

  return (
    <ModalOverlay onClick={onClose}>
      <Modal onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>
            <FaFileContract />
            Соглашения по заказу
          </ModalTitle>
          <CloseButton onClick={onClose}>
            <FaTimes />
          </CloseButton>
        </ModalHeader>

        <ModalContent>
          {/* Информация о заказе */}
          <div style={{ marginBottom: '2rem', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#1f2937' }}>Заказ: {booking.product_title}</h4>
            <p style={{ margin: '0.25rem 0', color: '#6b7280' }}>
              Статус: <strong>{booking.status}</strong>
            </p>
            <p style={{ margin: '0.25rem 0', color: '#6b7280' }}>
              Период: {new Date(booking.start_date).toLocaleDateString('ru-RU')} - {new Date(booking.end_date).toLocaleDateString('ru-RU')}
            </p>
          </div>

          {/* Соглашение клиента */}
          <AgreementSection>
            <AgreementHeader>
              <FaUser style={{ color: '#3b82f6' }} />
              <AgreementTitle>Соглашение клиента</AgreementTitle>
              <AgreementStatus accepted={clientAgreed}>
                {clientAgreed ? 'Принято' : 'Ожидает принятия'}
              </AgreementStatus>
            </AgreementHeader>
            
            {clientAgreed && agreementStatus?.clientAcceptedAt && (
              <p style={{ color: '#059669', margin: '0.5rem 0' }}>
                Принято: {new Date(agreementStatus.clientAcceptedAt).toLocaleString('ru-RU')}
              </p>
            )}
            
            {canAcceptClient && (
              <AgreementCheckbox>
                <Checkbox
                  type="checkbox"
                  id="client-agreement"
                  checked={clientAgreed}
                  onChange={handleClientAgreement}
                  disabled={loading}
                />
                <CheckboxLabel htmlFor="client-agreement">
                  Я принимаю условия договора аренды
                </CheckboxLabel>
              </AgreementCheckbox>
            )}
            
            <AgreementText>
              Принимая данное соглашение, клиент подтверждает, что ознакомлен с условиями аренды, 
              правилами использования товара и обязуется соблюдать все пункты договора.
            </AgreementText>
          </AgreementSection>

          {/* Соглашение продавца */}
          <AgreementSection>
            <AgreementHeader>
              <FaStore style={{ color: '#10b981' }} />
              <AgreementTitle>Соглашение продавца</AgreementTitle>
              <AgreementStatus accepted={sellerAgreed}>
                {sellerAgreed ? 'Принято' : 'Ожидает принятия'}
              </AgreementStatus>
            </AgreementHeader>
            
            {sellerAgreed && agreementStatus?.sellerAcceptedAt && (
              <p style={{ color: '#059669', margin: '0.5rem 0' }}>
                Принято: {new Date(agreementStatus.sellerAcceptedAt).toLocaleString('ru-RU')}
              </p>
            )}
            
            {canAcceptSeller && (
              <AgreementCheckbox>
                <Checkbox
                  type="checkbox"
                  id="seller-agreement"
                  checked={sellerAgreed}
                  onChange={handleSellerAgreement}
                  disabled={loading}
                />
                <CheckboxLabel htmlFor="seller-agreement">
                  Я принимаю условия договора аренды
                </CheckboxLabel>
              </AgreementCheckbox>
            )}
            
            <AgreementText>
              Принимая данное соглашение, продавец подтверждает, что товар соответствует описанию, 
              находится в исправном состоянии и обязуется выполнить все обязательства по договору.
            </AgreementText>
          </AgreementSection>

          {/* Генерация PDF */}
          {bothAgreed && (
            <PDFSection>
              <PDFTitle>🎉 Соглашения приняты обеими сторонами!</PDFTitle>
              <PDFDescription>
                Теперь вы можете сгенерировать PDF документ с полным договором аренды, 
                включающим все условия и согласия сторон.
              </PDFDescription>
              <ButtonGroup>
                <ActionButton primary onClick={handleGeneratePDF}>
                  <FaDownload />
                  Скачать PDF договор
                </ActionButton>
              </ButtonGroup>
            </PDFSection>
          )}

          {/* Кнопки действий */}
          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <ActionButton onClick={onClose}>
              Закрыть
            </ActionButton>
          </div>
        </ModalContent>
      </Modal>
    </ModalOverlay>
  );
};

export default AgreementModal;
