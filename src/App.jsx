import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  Factory,
  Users,
  UserCheck,
  BarChart3,
  Settings,
  PackageCheck,
  GitBranch,
} from 'lucide-react';
import {
  DEFAULT_STAGES,
} from './data/demoData';
import { crmRepository, getTodayISO } from './services/crmRepository';
import { LoginPage } from './pages/LoginPage';
import { AppShell } from './components/layout/AppShell';
import { OverviewView } from './pages/OverviewView';
import { OrdersView } from './pages/OrdersView';
import { ProductionView } from './pages/ProductionView';
import { CustomersView } from './pages/CustomersView';
import { StaffView } from './pages/StaffView';
import { ReportsView } from './pages/ReportsView';
import { SettingsView } from './pages/SettingsView';
import { WorkflowStagesView } from './pages/WorkflowStagesView';
import { CustomerPortalView } from './pages/CustomerPortalView';
import { NewOrderView } from './pages/NewOrderView';
import { OrderDetailModal } from './components/orders/OrderDetailModal';

export function App() {
  const [initialState] = useState(() => crmRepository.loadState());

  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const [stages, setStages] = useState(() => initialState.stages);
  const [orders, setOrders] = useState(() => initialState.orders);
  const [customers, setCustomers] = useState(() => initialState.customers);
  const [staffList, setStaffList] = useState(() => initialState.staffList);
  const [factorySettings, setFactorySettings] = useState(() => initialState.factorySettings);
  const [activityLog, setActivityLog] = useState(() => initialState.activityLog);

  useEffect(() => {
    crmRepository.saveState({
      stages,
      orders,
      customers,
      staffList,
      factorySettings,
      activityLog,
    });
  }, [stages, orders, customers, staffList, factorySettings, activityLog]);

  const recordActivity = (type, message, entityId = null) => {
    const entry = crmRepository.buildActivityEntry({
      type,
      actor: user?.name || 'Factory Admin',
      message,
      entityId,
    });
    setActivityLog((prev) => [entry, ...prev].slice(0, 50));
  };

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setSearchQuery('');
    setSelectedOrderId(null);
    setActivePage(loggedInUser.role === 'customer' ? 'portal-orders' : 'overview');
  };

  const handleLogout = () => {
    setUser(null);
    setSearchQuery('');
    setSelectedOrderId(null);
  };

  // Order mutations
  const handleUpdateOrder = (orderId, patch) => {
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, ...patch, updatedAt: now } : o))
    );
    recordActivity('order_updated', `Updated order ${orderId}`, orderId);
  };

  const handleMoveOrderStage = (orderId, nextStageId) => {
    const nextStage = stages.find((s) => s.id === nextStageId);
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              stageId: nextStageId,
              updatedAt: now,
              customerNote: nextStage
                ? `Order moved to ${nextStage.name} stage.`
                : o.customerNote,
            }
          : o
      )
    );
    if (nextStage) {
      recordActivity('stage_moved', `Moved ${orderId} to ${nextStage.name}`, orderId);
    }
  };

  const handleCreateOrder = (newOrderData) => {
    const nextId = newOrderData.id || crmRepository.resolveNextOrderId(orders);
    const today = getTodayISO();
    const now = new Date().toISOString();

    // Dynamically link or auto-register customer party
    const partyName = (newOrderData.customerName || '').trim();
    let resolvedCustomerId = newOrderData.customerId;
    const existingCust = customers.find(
      (c) =>
        c.id === resolvedCustomerId ||
        (partyName && c.name.trim().toLowerCase() === partyName.toLowerCase())
    );

    if (existingCust) {
      resolvedCustomerId = existingCust.id;
    } else if (partyName) {
      resolvedCustomerId = `cust-${Date.now()}`;
      setCustomers((prev) => [
        ...prev,
        {
          id: resolvedCustomerId,
          name: partyName,
          contactPerson: newOrderData.orderPlacedBy || 'Primary Contact',
          email: `${partyName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@client.in`,
          phone: '+91 98000 00000',
          city: 'India',
          segment: 'Apparel Partner',
          portalEnabled: true,
        },
      ]);
      recordActivity('customer_added', `Auto-registered party ${partyName}`, resolvedCustomerId);
    }

    // Dynamically match cutting master to staff member if applicable
    let resolvedStaffId = newOrderData.assignedStaffId;
    if (!resolvedStaffId && newOrderData.cuttingMaster) {
      const matchedStaff = staffList.find(
        (s) => s.name.trim().toLowerCase() === newOrderData.cuttingMaster.trim().toLowerCase()
      );
      if (matchedStaff) resolvedStaffId = matchedStaff.id;
    }

    setOrders((prev) => [
      {
        createdAt: today,
        updatedAt: now,
        attentionFlag: false,
        attentionReason: '',
        internalNotes: '',
        customerNote: 'Order received and queued for production.',
        ...newOrderData,
        id: nextId,
        customerId: resolvedCustomerId,
        assignedStaffId: resolvedStaffId || staffList[0]?.id || '',
      },
      ...prev,
    ]);
    recordActivity(
      'order_created',
      `Booked ${nextId} (${newOrderData.productType || 'Garment'} · ${newOrderData.totalQty || 0} pcs) for ${partyName || 'Customer'}`,
      nextId
    );
  };

  const handleDeleteOrder = (orderId) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    recordActivity('order_deleted', `Deleted order ${orderId}`, orderId);
  };

  // Customer & Staff mutations
  const handleAddCustomer = (cust) => {
    const id = `cust-${Date.now()}`;
    setCustomers((prev) => [...prev, { id, ...cust }]);
    recordActivity('customer_added', `Added customer ${cust.name}`, id);
  };

  const handleUpdateCustomer = (customerId, patch) => {
    setCustomers((prev) => prev.map((c) => (c.id === customerId ? { ...c, ...patch } : c)));
    recordActivity('customer_updated', `Updated customer record`, customerId);
  };

  const handleAddStaff = (member) => {
    const id = `stf-${Date.now()}`;
    setStaffList((prev) => [...prev, { id, ...member }]);
    recordActivity('staff_added', `Added staff member ${member.name}`, id);
  };

  const handleUpdateStaff = (staffId, patch) => {
    setStaffList((prev) => prev.map((s) => (s.id === staffId ? { ...s, ...patch } : s)));
    recordActivity('staff_updated', `Updated staff member status`, staffId);
  };

  // Stage workflow mutations (Admin only)
  const handleAddStage = (name, description) => {
    const id = `stg-${Date.now()}`;
    setStages((prev) => [...prev, { id, name, description }]);
  };

  const handleRenameStage = (id, name, description) => {
    setStages((prev) => prev.map((s) => (s.id === id ? { ...s, name, description } : s)));
  };

  const handleMoveStageOrder = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= stages.length) return;
    const copy = [...stages];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setStages(copy);
  };

  const handleDeleteStage = (stageId) => {
    const idx = stages.findIndex((s) => s.id === stageId);
    const remaining = stages.filter((s) => s.id !== stageId);
    const fallbackStage = remaining[Math.max(0, idx - 1)] || remaining[0];
    setStages(remaining);
    if (fallbackStage) {
      setOrders((prev) =>
        prev.map((o) => (o.stageId === stageId ? { ...o, stageId: fallbackStage.id } : o))
      );
    }
  };

  const handleResetStages = () => {
    const validIds = new Set(DEFAULT_STAGES.map((s) => s.id));
    setStages(DEFAULT_STAGES);
    setOrders((prev) =>
      prev.map((o) =>
        validIds.has(o.stageId) ? o : { ...o, stageId: DEFAULT_STAGES[0].id }
      )
    );
  };

  const handleResetDemo = () => {
    const fresh = crmRepository.resetState();
    setStages(fresh.stages);
    setOrders(fresh.orders);
    setCustomers(fresh.customers);
    setStaffList(fresh.staffList);
    setFactorySettings(fresh.factorySettings);
    setActivityLog(fresh.activityLog);
    setSearchQuery('');
    setSelectedOrderId(null);
  };

  const handleTriggerNewOrder = () => {
    setActivePage('new-order');
  };

  if (!user) {
    return <LoginPage onLogin={handleLogin} customers={customers} />;
  }

  if (user.role === 'customer') {
    return (
      <CustomerPortalView
        user={user}
        orders={orders}
        stages={stages}
        onLogout={handleLogout}
      />
    );
  }

  const attentionCount = orders.filter((o) => o.attentionFlag).length;

  // Build role-scoped navigation with sections
  let navItems = [];
  if (user.role === 'admin') {
    navItems = [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard, section: 'WORKSPACE', badge: attentionCount },
      { id: 'orders', label: 'Orders', icon: ClipboardList, section: 'PRODUCTION' },
      { id: 'production', label: 'Production', icon: Factory, section: 'PRODUCTION' },
      { id: 'stages', label: 'Workflow Stages', icon: GitBranch, section: 'PRODUCTION' },
      { id: 'customers', label: 'Customers', icon: Users, section: 'PEOPLE' },
      { id: 'staff', label: 'Staff', icon: UserCheck, section: 'PEOPLE' },
      { id: 'reports', label: 'Reports', icon: BarChart3, section: 'INSIGHTS' },
      { id: 'settings', label: 'Settings', icon: Settings, section: 'INSIGHTS' },
    ];
  } else if (user.role === 'staff') {
    navItems = [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard, section: 'WORKSPACE', badge: attentionCount },
      { id: 'orders', label: 'Orders', icon: ClipboardList, section: 'PRODUCTION' },
      { id: 'production', label: 'Production', icon: Factory, section: 'PRODUCTION' },
      { id: 'settings', label: 'Settings', icon: Settings, section: 'ACCOUNT' },
    ];
  } else {
    navItems = [{ id: 'portal-orders', label: 'My Orders', icon: PackageCheck, section: 'PORTAL' }];
  }

  const currentNav =
    activePage === 'new-order' && user.role === 'admin'
      ? { id: 'new-order', label: 'New order' }
      : navItems.find((n) => n.id === activePage) || navItems[0];
  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || null;

  return (
    <AppShell
      user={user}
      navItems={navItems}
      activePage={currentNav.id}
      onNavigate={setActivePage}
      pageTitle={currentNav.label}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      showSearch={
        currentNav.id !== 'settings' &&
        currentNav.id !== 'reports' &&
        currentNav.id !== 'new-order' &&
        currentNav.id !== 'stages'
      }
      onLogout={handleLogout}
      onNewOrder={handleTriggerNewOrder}
      onResetDemo={handleResetDemo}
    >
      {user.role === 'customer' ? (
        <CustomerPortalView
          user={user}
          orders={orders}
          stages={stages}
          searchQuery={searchQuery}
        />
      ) : (
        <div key={currentNav.id} className="page-transition">
          {currentNav.id === 'new-order' && user.role === 'admin' && (
            <NewOrderView
              orders={orders}
              customers={customers}
              staffList={staffList}
              stages={stages}
              onCreateOrder={(data) => {
                handleCreateOrder(data);
                setActivePage('orders');
              }}
              onCancel={() => setActivePage('orders')}
            />
          )}

          {currentNav.id === 'overview' && (
            <OverviewView
              user={user}
              orders={orders}
              stages={stages}
              customers={customers}
              staffList={staffList}
              factorySettings={factorySettings}
              activityLog={activityLog}
              searchQuery={searchQuery}
              onSelectOrder={(o) => setSelectedOrderId(o.id)}
              onNavigate={setActivePage}
              onNewOrder={handleTriggerNewOrder}
            />
          )}

          {currentNav.id === 'orders' && (
            <OrdersView
              user={user}
              orders={orders}
              stages={stages}
              customers={customers}
              staffList={staffList}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSelectOrder={(o) => setSelectedOrderId(o.id)}
              onCreateOrder={handleCreateOrder}
              onNewOrderPage={handleTriggerNewOrder}
            />
          )}

          {currentNav.id === 'production' && (
            <ProductionView
              orders={orders}
              stages={stages}
              searchQuery={searchQuery}
              onSelectOrder={(o) => setSelectedOrderId(o.id)}
              onMoveStage={handleMoveOrderStage}
            />
          )}

          {currentNav.id === 'customers' && user.role === 'admin' && (
            <CustomersView
              customers={customers}
              orders={orders}
              stages={stages}
              searchQuery={searchQuery}
              onAddCustomer={handleAddCustomer}
              onUpdateCustomer={handleUpdateCustomer}
              onSelectOrder={(o) => setSelectedOrderId(o.id)}
              onNewOrder={handleTriggerNewOrder}
            />
          )}

          {currentNav.id === 'staff' && user.role === 'admin' && (
            <StaffView
              staffList={staffList}
              orders={orders}
              stages={stages}
              searchQuery={searchQuery}
              onAddStaff={handleAddStaff}
              onUpdateStaff={handleUpdateStaff}
              onSelectOrder={(o) => setSelectedOrderId(o.id)}
            />
          )}

          {currentNav.id === 'reports' && user.role === 'admin' && (
            <ReportsView
              orders={orders}
              stages={stages}
              customers={customers}
              staffList={staffList}
            />
          )}

          {currentNav.id === 'stages' && user.role === 'admin' && (
            <WorkflowStagesView
              stages={stages}
              orders={orders}
              onAddStage={handleAddStage}
              onRenameStage={handleRenameStage}
              onDeleteStage={handleDeleteStage}
              onMoveStageOrder={handleMoveStageOrder}
              onResetStages={handleResetStages}
            />
          )}

          {currentNav.id === 'settings' && (
            <SettingsView
              user={user}
              factorySettings={factorySettings}
              onUpdateFactorySettings={setFactorySettings}
              onResetDemo={handleResetDemo}
            />
          )}

          <OrderDetailModal
            order={selectedOrder}
            stages={stages}
            staffList={staffList}
            userRole={user.role}
            onClose={() => setSelectedOrderId(null)}
            onUpdateOrder={handleUpdateOrder}
            onDeleteOrder={handleDeleteOrder}
          />
        </div>
      )}
    </AppShell>
  );
}

export default App;
