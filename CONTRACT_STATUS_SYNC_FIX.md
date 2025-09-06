# Исправление синхронизации статуса подписи договора

## Проблема

У покупателя на странице `http://localhost:3000/client?tab=bookings` после подписания договора в колонке "Договор" отображалась сноска "✅ Клиент подписал", но в модальном окне "Детали бронирования" → "Договор аренды" → статус "Клиент" показывал "Ожидает подписи".

## Причина

Логика определения статуса подписи была разной в разных компонентах:

1. **В таблице бронирований** (ClientDashboard.js, SellerDashboard.js) - проверялись все источники данных:
   ```javascript
   const clientSigned = booking.client_agreement_accepted === true || 
                        booking.client_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН' ||
                        booking.seller_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН';
   ```

2. **В модальном окне "Детали бронирования"** (BookingDetailsModal.js) - проверялся только один источник:
   ```javascript
   {booking.client_agreement_accepted === true ? 'Подписан' : 'Ожидает подписи'}
   ```

## Исправления

### 1. BookingDetailsModal.js
- Синхронизирована логика определения статуса подписи клиента и продавца
- Обновлено условие для кнопки скачивания PDF

### 2. SellerDashboard.js
- Синхронизировано условие для кнопки скачивания PDF

### 3. BookingsPage.js
- Синхронизировано условие для кнопки скачивания PDF

## Результат

Теперь во всех компонентах используется одинаковая логика определения статуса подписи:

```javascript
// Для клиента
const clientSigned = booking.client_agreement_accepted === true || 
                     booking.client_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН' ||
                     booking.seller_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН';

// Для продавца
const sellerSigned = booking.seller_agreement_accepted === true || 
                     booking.seller_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН' ||
                     booking.client_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН';
```

## Проверка

После исправления:
- ✅ Статус в таблице бронирований: "✅ Клиент подписал"
- ✅ Статус в модальном окне: "✅ Подписан"
- ✅ Кнопка скачивания PDF появляется только когда оба подписали
- ✅ Логика работает одинаково во всех компонентах

## Файлы изменены

- `frontend/src/components/BookingDetailsModal.js`
- `frontend/src/pages/SellerDashboard.js`
- `frontend/src/pages/BookingsPage.js`



