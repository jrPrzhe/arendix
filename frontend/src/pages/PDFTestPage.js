import React from 'react';
import styled from 'styled-components';
import ContractPDFGenerator from '../components/ContractPDFGenerator';

const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
`;

const Header = styled.div`
  text-align: center;
  color: white;
  margin-bottom: 30px;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  margin-bottom: 10px;
`;

const Subtitle = styled.p`
  font-size: 1.2rem;
  opacity: 0.9;
`;

const PDFTestPage = () => {
  return (
    <Container>
      <Header>
        <Title>🔧 Тестирование генерации PDF</Title>
        <Subtitle>Проверка работы jsPDF + html2canvas для создания контрактов</Subtitle>
      </Header>
      
      <ContractPDFGenerator />
    </Container>
  );
};

export default PDFTestPage;