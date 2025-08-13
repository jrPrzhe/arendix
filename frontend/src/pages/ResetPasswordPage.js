import React from 'react';
import styled from 'styled-components';
import ResetPasswordForm from '../components/auth/ResetPasswordForm';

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

const ResetPasswordPage = () => {
  return (
    <PageContainer>
      <ContentWrapper>
        <ResetPasswordForm />
      </ContentWrapper>
    </PageContainer>
  );
};

export default ResetPasswordPage; 