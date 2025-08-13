import React from 'react';
import styled from 'styled-components';
import ForgotPasswordForm from '../components/auth/ForgotPasswordForm';

const PageContainer = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
`;

const ContentWrapper = styled.div`
  width: 100%;
  max-width: 500px;
`;

const ForgotPasswordPage = () => {
  return (
    <PageContainer>
      <ContentWrapper>
        <ForgotPasswordForm />
      </ContentWrapper>
    </PageContainer>
  );
};

export default ForgotPasswordPage; 