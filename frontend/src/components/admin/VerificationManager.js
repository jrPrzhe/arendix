import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { 
  FaCheckCircle, 
  FaTimes, 
  FaExclamationTriangle, 
  FaSearch, 
  FaFilter, 
  FaCog,
  FaChartBar,
  FaCheck,
  FaBan,
  FaUsers
} from 'react-icons/fa';
import VerificationBadge from '../VerificationBadge';

const Container = styled.div`
  padding: 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f3f4f6;
`;

const Title = styled.h2`
  font-size: 1.8rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
`;

const StatCard = styled.div`
  background: ${props => props.theme === 'verified' ? '#f0fdf4' : 
                        props.theme === 'unverified' ? '#fef2f2' : 
                        props.theme === 'pending' ? '#fffbeb' : '#f3f4f6'};
  border: 1px solid ${props => props.theme === 'verified' ? '#bbf7d0' : 
                              props.theme === 'unverified' ? '#fecaca' : 
                              props.theme === 'pending' ? '#fed7aa' : '#e5e7eb'};
  border-radius: 8px;
  padding: 1.5rem;
  text-align: center;
`;

const StatNumber = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: ${props => props.theme === 'verified' ? '#16a34a' : 
                   props.theme === 'unverified' ? '#dc2626' : 
                   props.theme === 'pending' ? '#d97706' : '#6b7280'};
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  color: #6b7280;
  font-size: 0.9rem;
  font-weight: 500;
`;

const Controls = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
`;

const SearchInput = styled.div`
  position: relative;
  flex: 1;
  min-width: 300px;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.9rem;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const SearchIcon = styled.div`
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
`;

const FilterSelect = styled.select`
  padding: 0.75rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: white;
  font-size: 0.9rem;
  cursor: pointer;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
  }
`;

const ActionButton = styled.button`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  ${props => {
    switch (props.variant) {
      case 'success':
        return `
          background: #10b981;
          color: white;
          &:hover { background: #059669; }
        `;
      case 'danger':
        return `
          background: #ef4444;
          color: white;
          &:hover { background: #dc2626; }
        `;
      case 'warning':
        return `
          background: #f59e0b;
          color: white;
          &:hover { background: #d97706; }
        `;
      default:
        return `
          background: #6b7280;
          color: white;
          &:hover { background: #4b5563; }
        `;
    }
  }}
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const SellersTable = styled.div`
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
`;

const TableHeader = styled.div`
  display: grid;
  grid-template-columns: 50px 2fr 1fr 1fr 1fr 1fr 1fr 120px;
  background: #f9fafb;
  padding: 1rem;
  font-weight: 600;
  color: #374151;
  font-size: 0.9rem;
  border-bottom: 1px solid #e5e7eb;
  
  @media (max-width: 1200px) {
    grid-template-columns: 50px 2fr 1fr 1fr 1fr 120px;
  }
`;

const TableRow = styled.div`
  display: grid;
  grid-template-columns: 50px 2fr 1fr 1fr 1fr 1fr 1fr 120px;
  padding: 1rem;
  border-bottom: 1px solid #f3f4f6;
  align-items: center;
  
  @media (max-width: 1200px) {
    grid-template-columns: 50px 2fr 1fr 1fr 1fr 120px;
  }
  
  &:hover {
    background: #f9fafb;
  }
  
  &:last-child {
    border-bottom: none;
  }
`;

const Checkbox = styled.input`
  width: 16px;
  height: 16px;
  cursor: pointer;
`;

const SellerInfo = styled.div`
  .store-name {
    font-weight: 600;
    color: #1f2937;
    margin-bottom: 0.25rem;
  }
  
  .seller-details {
    font-size: 0.8rem;
    color: #6b7280;
  }
`;

const StatusCell = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ActionsCell = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const Pagination = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  margin-top: 2rem;
`;

const PageButton = styled.button`
  padding: 0.5rem 1rem;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  
  &:hover {
    background: #f9fafb;
  }
  
  &.active {
    background: #3b82f6;
    color: white;
    border-color: #3b82f6;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const BulkActions = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
`;

const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
`;

const ModalTitle = styled.h3`
  margin: 0 0 1rem 0;
  color: #1f2937;
`;

const ModalTextarea = styled.textarea`
  width: 100%;
  min-height: 100px;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  margin-bottom: 1rem;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
  }
`;

const ModalActions = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
`;

const VerificationManager = () => {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({});
  const [pagination, setPagination] = useState({});
  const [selectedSellers, setSelectedSellers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalAction, setModalAction] = useState(null);
  const [modalNotes, setModalNotes] = useState('');

  // Загрузка данных
  const loadSellers = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page,
        limit: 20,
        ...(statusFilter && { status: statusFilter }),
        ...(searchTerm && { search: searchTerm })
      });

      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3001/api'}/admin/verification/sellers?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSellers(data.sellers);
        setPagination(data.pagination);
        setStats(data.stats);
      } else {
        throw new Error('Ошибка загрузки данных');
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSellers();
  }, [statusFilter, searchTerm]);

  // Обработка выбора продавцов
  const handleSelectSeller = (sellerId) => {
    setSelectedSellers(prev => 
      prev.includes(sellerId) 
        ? prev.filter(id => id !== sellerId)
        : [...prev, sellerId]
    );
  };

  const handleSelectAll = () => {
    if (selectedSellers.length === sellers.length) {
      setSelectedSellers([]);
    } else {
      setSelectedSellers(sellers.map(s => s.id));
    }
  };

  // Верификация отдельного продавца
  const handleVerifySeller = async (sellerId, verified) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3001/api'}/admin/verification/verify/${sellerId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ verified, notes: modalNotes })
      });

      if (response.ok) {
        // Обновляем список
        loadSellers(pagination.page);
        setShowModal(false);
        setModalNotes('');
      } else {
        throw new Error('Ошибка верификации');
      }
    } catch (error) {
      setError(error.message);
    }
  };

  // Массовая верификация
  const handleBulkVerify = async (verified) => {
    if (selectedSellers.length === 0) return;

    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3001/api'}/admin/verification/bulk-verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ 
          sellerIds: selectedSellers, 
          verified, 
          notes: modalNotes 
        })
      });

      if (response.ok) {
        // Обновляем список
        loadSellers(pagination.page);
        setSelectedSellers([]);
        setShowModal(false);
        setModalNotes('');
      } else {
        throw new Error('Ошибка массовой верификации');
      }
    } catch (error) {
      setError(error.message);
    }
  };

  // Открытие модального окна
  const openModal = (action, sellerId = null) => {
    setModalAction({ type: action, sellerId });
    setShowModal(true);
  };

  // Подтверждение действия
  const confirmAction = () => {
    if (modalAction.type === 'verify') {
      handleVerifySeller(modalAction.sellerId, true);
    } else if (modalAction.type === 'unverify') {
      handleVerifySeller(modalAction.sellerId, false);
    } else if (modalAction.type === 'bulk-verify') {
      handleBulkVerify(true);
    } else if (modalAction.type === 'bulk-unverify') {
      handleBulkVerify(false);
    }
  };

  if (loading) {
    return <Container>Загрузка...</Container>;
  }

  if (error) {
    return <Container>Ошибка: {error}</Container>;
  }

  return (
    <Container>
      <Header>
        <Title>
          <FaCheckCircle />
          Управление верификацией магазинов
        </Title>
      </Header>

      {/* Статистика */}
      <StatsGrid>
        <StatCard theme="verified">
          <StatNumber theme="verified">{stats.verified_count || 0}</StatNumber>
          <StatLabel>Верифицированы</StatLabel>
        </StatCard>
        <StatCard theme="unverified">
          <StatNumber theme="unverified">{stats.unverified_count || 0}</StatNumber>
          <StatLabel>Не верифицированы</StatLabel>
        </StatCard>
        <StatCard theme="pending">
          <StatNumber theme="pending">{stats.pending_count || 0}</StatNumber>
          <StatLabel>Ожидают проверки</StatLabel>
        </StatCard>
        <StatCard>
          <StatNumber>{stats.total_sellers || 0}</StatNumber>
          <StatLabel>Всего продавцов</StatLabel>
        </StatCard>
      </StatsGrid>

      {/* Элементы управления */}
      <Controls>
        <SearchInput>
          <SearchIcon>
            <FaSearch />
          </SearchIcon>
          <Input
            placeholder="Поиск по названию магазина, ФИО или email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </SearchInput>

        <FilterSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">Все статусы</option>
          <option value="verified">Верифицированы</option>
          <option value="unverified">Не верифицированы</option>
          <option value="pending">Ожидают проверки</option>
        </FilterSelect>

        <ActionButton variant="warning" onClick={() => openModal('bulk-verify')}>
                          <FaUsers />
          Массовая верификация
        </ActionButton>
      </Controls>

      {/* Массовые действия */}
      {selectedSellers.length > 0 && (
        <BulkActions>
          <span>Выбрано: {selectedSellers.length}</span>
          <ActionButton 
            variant="success" 
            onClick={() => openModal('bulk-verify')}
            disabled={selectedSellers.length === 0}
          >
            <FaCheck />
            Верифицировать выбранных
          </ActionButton>
          <ActionButton 
            variant="danger" 
            onClick={() => openModal('bulk-unverify')}
            disabled={selectedSellers.length === 0}
          >
            <FaBan />
            Отменить верификацию
          </ActionButton>
        </BulkActions>
      )}

      {/* Таблица продавцов */}
      <SellersTable>
        <TableHeader>
          <div>
            <Checkbox
              type="checkbox"
              checked={selectedSellers.length === sellers.length}
              onChange={handleSelectAll}
            />
          </div>
          <div>Продавец</div>
          <div>Статус</div>
          <div>Товары</div>
          <div>Заказы</div>
          <div>Рейтинг</div>
          <div>Действия</div>
        </TableHeader>

        {sellers.map((seller) => (
          <TableRow key={seller.id}>
            <div>
              <Checkbox
                type="checkbox"
                checked={selectedSellers.includes(seller.id)}
                onChange={() => handleSelectSeller(seller.id)}
              />
            </div>
            
            <SellerInfo>
              <div className="store-name">
                {seller.store_name || `${seller.first_name} ${seller.last_name}`}
              </div>
              <div className="seller-details">
                {seller.email}
              </div>
            </SellerInfo>

            <StatusCell>
              <VerificationBadge 
                status={seller.store_verified ? 'verified' : 'unverified'} 
                showText={false}
              />
              <span style={{ fontSize: '0.8rem' }}>
                {seller.store_verified ? 'Верифицирован' : 'Не верифицирован'}
              </span>
            </StatusCell>

            <div>{seller.products_count || 0}</div>
            <div>{seller.completed_orders || 0}</div>
            <div>{seller.rating ? `${seller.rating}/5` : 'Нет'}</div>

            <ActionsCell>
              {seller.store_verified ? (
                <ActionButton 
                  variant="danger" 
                  size="small"
                  onClick={() => openModal('unverify', seller.id)}
                >
                  <FaBan />
                </ActionButton>
              ) : (
                <ActionButton 
                  variant="success" 
                  size="small"
                  onClick={() => openModal('verify', seller.id)}
                >
                  <FaCheck />
                </ActionButton>
              )}
            </ActionsCell>
          </TableRow>
        ))}
      </SellersTable>

      {/* Пагинация */}
      {pagination.pages > 1 && (
        <Pagination>
          <PageButton
            disabled={pagination.page === 1}
            onClick={() => loadSellers(pagination.page - 1)}
          >
            Назад
          </PageButton>
          
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(page => (
            <PageButton
              key={page}
              className={page === pagination.page ? 'active' : ''}
              onClick={() => loadSellers(page)}
            >
              {page}
            </PageButton>
          ))}
          
          <PageButton
            disabled={pagination.page === pagination.pages}
            onClick={() => loadSellers(pagination.page + 1)}
          >
            Вперед
          </PageButton>
        </Pagination>
      )}

      {/* Модальное окно подтверждения */}
      {showModal && (
        <Modal onClick={() => setShowModal(false)}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalTitle>
              {modalAction.type === 'verify' && 'Верифицировать магазин'}
              {modalAction.type === 'unverify' && 'Отменить верификацию'}
              {modalAction.type === 'bulk-verify' && 'Массовая верификация'}
              {modalAction.type === 'bulk-unverify' && 'Массовая отмена верификации'}
            </ModalTitle>
            
            <p>
              {modalAction.type === 'verify' && 'Вы уверены, что хотите верифицировать этот магазин?'}
              {modalAction.type === 'unverify' && 'Вы уверены, что хотите отменить верификацию этого магазина?'}
              {modalAction.type === 'bulk-verify' && `Вы уверены, что хотите верифицировать ${selectedSellers.length} магазинов?`}
              {modalAction.type === 'bulk-unverify' && `Вы уверены, что хотите отменить верификацию ${selectedSellers.length} магазинов?`}
            </p>

            <ModalTextarea
              placeholder="Дополнительные заметки (необязательно)..."
              value={modalNotes}
              onChange={(e) => setModalNotes(e.target.value)}
            />

            <ModalActions>
              <ActionButton onClick={() => setShowModal(false)}>
                Отмена
              </ActionButton>
              <ActionButton 
                variant={modalAction.type.includes('verify') ? 'success' : 'danger'}
                onClick={confirmAction}
              >
                Подтвердить
              </ActionButton>
            </ModalActions>
          </ModalContent>
        </Modal>
      )}
    </Container>
  );
};

export default VerificationManager;
