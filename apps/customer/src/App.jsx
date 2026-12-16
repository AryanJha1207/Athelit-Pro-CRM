import React, { useState } from 'react';
import {
  CUSTOMER_STAGES,
  MOCK_CUSTOMERS,
  MOCK_CUSTOMER_ORDERS,
} from './data/mockCustomerOrders';
import { CustomerLoginPage } from './pages/CustomerLoginPage';
import { CustomerPortalView } from './pages/CustomerPortalView';

export function App() {
  const [customerUser, setCustomerUser] = useState(null);

  if (!customerUser) {
    return (
      <CustomerLoginPage
        customers={MOCK_CUSTOMERS}
        onLogin={setCustomerUser}
      />
    );
  }

  return (
    <CustomerPortalView
      user={customerUser}
      orders={MOCK_CUSTOMER_ORDERS}
      stages={CUSTOMER_STAGES}
      onLogout={() => setCustomerUser(null)}
    />
  );
}

export default App;
