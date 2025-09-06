import React from 'react';
import styled from 'styled-components';
import RegistrationSelector from './RegistrationSelector';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 2rem;
`;

const RegisterForm = ({ onSuccess, onBack }) => {
  return (
    <Container>
      <RegistrationSelector 
        onSuccess={onSuccess}
        onBack={onBack}
      />
    </Container>
  );
};

export default RegisterForm; 