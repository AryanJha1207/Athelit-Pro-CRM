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
  Scissors,
  Layers,
  History,
  ShieldCheck,
} from 'lucide-react';
import {
  DEFAULT_STAGES,
  GARMENT_SIZES,
  CUTTING_TABLE_STATUSES,
  CUTTING_PROGRESS_STATUSES,
} from './data/demoData';
import { crmRepository, getTodayISO, getCuttingStageId } from './services/crmRepository';
import { LoginPage } from './pages/LoginPage';
import { AppShell } from './components/layout/AppShell';
import { OverviewView } from './pages/OverviewView';
import { OrdersView } from './pages/OrdersView';
import { ProductionView } from './pages/ProductionView';
import { CollectionLineView } from './pages/CollectionLineView';
import { CuttingTablesView } from './pages/CuttingTablesView';
import { OrderHistoryView } from './pages/OrderHistoryView';
import { AuditTrailView } from './pages/AuditTrailView';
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
  const [garmentSizes, setGarmentSizes] = useState(() => initialState.garmentSizes || GARMENT_SIZES);
  const [orders, setOrders] = useState(() => initialState.orders);
  const [customers, setCustomers] = useState(() => initialState.customers);
  const [staffList, setStaffList] = useState(() => initialState.staffList);
  const [cuttingTables, setCuttingTables] = useState(() => initialState.cuttingTables || []);
  const [archivedOrders, setArchivedOrders] = useState(() => initialState.archivedOrders || []);
  const [auditLogs, setAuditLogs] = useState(() => initialState.auditLogs || []);
  const [factorySettings, setFactorySettings] = useState(() => initialState.factorySettings);
  const [activityLog, setActivityLog] = useState(() => initialState.activityLog);

  useEffect(() => {
    crmRepository.saveState({
      stages,
      garmentSizes,
      orders,
      customers,
      staffList,
      cuttingTables,
      archivedOrders,
      auditLogs,
      factorySettings,
      activityLog,
    });
  }, [
    stages,
    garmentSizes,
    orders,
    customers,
    staffList,
    cuttingTables,
    archivedOrders,
    auditLogs,
    factorySettings,
    activityLog,
  ]);

  const recordActivity = (type, message, entityId = null) => {
    const entry = crmRepository.buildActivityEntry({
      type,
      actor: user?.name || 'Factory Admin',
      message,
      entityId,
    });
    setActivityLog((prev) => [entry, ...prev].slice(0, 50));
  };

  const recordAuditLog = ({
    category,
    actionType,
    actionLabel,
    crmSection,
    partyName = null,
    orderNumber = null,
    affectedRecord,
    previousValue = null,
    newValue = null,
    description,
  }) => {
    const entry = {
      auditId: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actorStaffId: user?.staffId || 'stf-5',
      actorName: user?.name || 'Arjun Menon',
      actorRole: user?.title || (user?.role === 'admin' ? 'Factory Operations Admin' : 'Factory Staff'),
      category,
      actionType,
      actionLabel,
      crmSection,
      partyName,
      orderNumber,
      affectedRecord: affectedRecord || (partyName ? `${partyName}${orderNumber ? ` (Order No. ${orderNumber})` : ''}` : crmSection),
      previousValue,
      newValue,
      description,
      timestamp: new Date().toISOString(),
    };
    setAuditLogs((prev) => [entry, ...prev].slice(0, 200));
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

  const releaseTableForOrder = (orderId) => {
    setCuttingTables((prev) =>
      prev.map((t) =>
        t.assignedOrderId === orderId
          ? {
              ...t,
              status:
                t.status === CUTTING_TABLE_STATUSES.MAINTENANCE
                  ? CUTTING_TABLE_STATUSES.MAINTENANCE
                  : CUTTING_TABLE_STATUSES.AVAILABLE,
              assignedOrderId: null,
              assignedAt: null,
              startedAt: null,
            }
          : t
      )
    );
  };

  const appendStageCompletion = (order, completedStageId, completedAt) => {
    const stg = stages.find((s) => s.id === completedStageId);
    if (!stg) return order.stageHistory || [];
    const prevHistory = Array.isArray(order.stageHistory) ? order.stageHistory : [];
    return [
      ...prevHistory,
      {
        stageId: stg.id,
        stageName: stg.name,
        status: 'Completed',
        completedAt,
      },
    ];
  };

  // Order mutations
  const handleUpdateOrder = (orderId, patch) => {
    const now = new Date().toISOString();
    const cuttingStageId = getCuttingStageId(stages);
    const existing = orders.find((o) => o.id === orderId);
    const stageChanged = patch.stageId && existing && patch.stageId !== existing.stageId;

    if (stageChanged && existing.stageId === cuttingStageId && existing.cuttingTableId) {
      releaseTableForOrder(orderId);
    }

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const extra = {};
        if (stageChanged) {
          extra.stageHistory = appendStageCompletion(o, o.stageId, now);
        }
        if (stageChanged && patch.stageId === cuttingStageId) {
          extra.cuttingTableId = null;
          extra.cuttingStatus = CUTTING_PROGRESS_STATUSES.PENDING;
          extra.cuttingQueuedAt = now;
        } else if (stageChanged && o.stageId === cuttingStageId) {
          extra.cuttingTableId = null;
        }
        return { ...o, ...patch, ...extra, updatedAt: now };
      })
    );
    recordActivity('order_updated', `Updated order ${orderId}`, orderId);
    if (existing) {
      if (patch.totalQty !== undefined && patch.totalQty !== existing.totalQty) {
        recordAuditLog({
          category: 'Orders',
          actionType: 'quantity_updated',
          actionLabel: 'Order quantity updated',
          crmSection: 'Orders',
          partyName: existing.customerName,
          orderNumber: existing.id,
          previousValue: `${existing.totalQty} pcs`,
          newValue: `${patch.totalQty} pcs`,
          description: `Updated total quantity for ${existing.customerName} (${existing.id}).`,
        });
      } else if (stageChanged) {
        const prevStg = stages.find((s) => s.id === existing.stageId)?.name || existing.stageId;
        const nextStg = stages.find((s) => s.id === patch.stageId)?.name || patch.stageId;
        recordAuditLog({
          category: 'Production',
          actionType: 'stage_updated',
          actionLabel: 'Production stage updated',
          crmSection: 'Production Board',
          partyName: existing.customerName,
          orderNumber: existing.id,
          previousValue: prevStg,
          newValue: nextStg,
          description: `Moved ${existing.customerName} (${existing.id}) from ${prevStg} to ${nextStg}.`,
        });
      } else {
        recordAuditLog({
          category: 'Orders',
          actionType: 'order_modified',
          actionLabel: 'Updated order details',
          crmSection: 'Orders',
          partyName: existing.customerName,
          orderNumber: existing.id,
          description: `Saved updates to ${existing.customerName} (${existing.id}).`,
        });
      }
    }
  };

  const handleMoveOrderStage = (orderId, nextStageId) => {
    const nextStage = stages.find((s) => s.id === nextStageId);
    const cuttingStageId = getCuttingStageId(stages);
    const existing = orders.find((o) => o.id === orderId);
    const now = new Date().toISOString();

    if (existing && existing.stageId === cuttingStageId && nextStageId !== cuttingStageId && existing.cuttingTableId) {
      releaseTableForOrder(orderId);
    }

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const cuttingPatch =
          nextStageId === cuttingStageId
            ? {
                cuttingTableId: null,
                cuttingStatus: CUTTING_PROGRESS_STATUSES.PENDING,
                cuttingQueuedAt: now,
              }
            : o.stageId === cuttingStageId
            ? { cuttingTableId: null }
            : {};
        return {
          ...o,
          ...cuttingPatch,
          stageHistory: appendStageCompletion(o, o.stageId, now),
          stageId: nextStageId,
          updatedAt: now,
          customerNote: nextStage
            ? `Order moved to ${nextStage.name} stage.`
            : o.customerNote,
        };
      })
    );
    if (nextStage) {
      recordActivity('stage_moved', `Moved ${orderId} to ${nextStage.name}`, orderId);
      if (existing) {
        const prevStg = stages.find((s) => s.id === existing.stageId)?.name || existing.stageId;
        recordAuditLog({
          category: 'Production',
          actionType: 'stage_updated',
          actionLabel: 'Production stage updated',
          crmSection: 'Production Board',
          partyName: existing.customerName,
          orderNumber: existing.id,
          previousValue: prevStg,
          newValue: nextStage.name,
          description: `Moved ${existing.customerName} (${existing.id}) to ${nextStage.name}.`,
        });
      }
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
    recordAuditLog({
      category: 'Orders',
      actionType: 'order_created',
      actionLabel: 'Created new order',
      crmSection: 'New Order',
      partyName: partyName || 'Customer',
      orderNumber: nextId,
      previousValue: null,
      newValue: `${newOrderData.totalQty || 0} pcs · ${newOrderData.title || newOrderData.productType || 'Garment'}`,
      description: `Created order ${nextId} for ${partyName || 'Customer'}.`,
    });
  };

  const handleDeleteOrder = (orderId) => {
    releaseTableForOrder(orderId);
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    recordActivity('order_deleted', `Deleted order ${orderId}`, orderId);
  };

  const handleMarkDispatched = (orderId, pendingMedia = {}) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    const now = new Date().toISOString();
    const customer = customers.find((c) => c.id === order.customerId);
    const currentStage = stages.find((s) => s.id === order.stageId);
    const existingHistory = Array.isArray(order.stageHistory) ? order.stageHistory : [];
    const dispatchEntry = {
      stageId: currentStage?.id || 'stg-dispatch',
      stageName: currentStage?.name || 'Dispatch',
      status: 'Completed',
      completedAt: now,
    };

    const resolvedImages =
      Array.isArray(pendingMedia.images) && pendingMedia.images.length > 0
        ? pendingMedia.images
        : Array.isArray(order.images) && order.images.length > 0
        ? order.images
        : order.designImage
        ? [
            {
              imageId: `img-${order.id}`,
              label: order.designImageName || 'Order Design',
              mimeType: 'image/*',
              url: order.designImage,
              uploadedAt: now,
            },
          ]
        : [];

    const resolvedDocuments =
      Array.isArray(pendingMedia.documents)
        ? pendingMedia.documents
        : Array.isArray(order.documents)
        ? order.documents
        : [];

    const archivedRecord = {
      ...order,
      ...pendingMedia,
      orderId: order.orderId || order.id,
      orderNumber: order.orderNumber || order.id,
      billNumber: order.billNumber || order.billNo || null,
      partyName: order.partyName || order.customerName,
      customerPhone: order.customerPhone || customer?.phone || '',
      orderCreatedAt: order.orderCreatedAt || order.createdAt,
      dispatchedAt: now,
      isDispatched: true,
      items:
        Array.isArray(order.items) && order.items.length > 0
          ? order.items.map((item) => ({
              ...item,
              category: item.category || order.productType || 'Garment',
              specs: item.specs || order.title,
            }))
          : [
              {
                name: order.title || order.productType || 'Garment Order',
                category: order.productType || 'Garment',
                qty: order.totalQty,
                specs: order.title,
              },
            ],
      images: resolvedImages,
      documents: resolvedDocuments,
      stageHistory: [...existingHistory, dispatchEntry],
    };

    releaseTableForOrder(orderId);
    setArchivedOrders((prev) => [archivedRecord, ...prev.filter((a) => a.id !== orderId)]);
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    recordActivity(
      'order_dispatched',
      `Dispatched ${order.customerName} (${order.id}) to Order History`,
      orderId
    );
    recordAuditLog({
      category: 'Orders',
      actionType: 'order_dispatched',
      actionLabel: 'Order marked as Dispatched',
      crmSection: 'Order History',
      partyName: order.customerName,
      orderNumber: order.id,
      previousValue: currentStage?.name || 'Dispatch',
      newValue: 'Dispatched · Archived',
      description: `Marked ${order.customerName} (${order.id}) as Dispatched and archived to Order History.`,
    });
  };

  // Cutting Table Assignment & Progress Controls
  const handleAssignCuttingTable = (orderId, tableId) => {
    const targetTable = cuttingTables.find((t) => t.id === tableId);
    const order = orders.find((o) => o.id === orderId);
    if (
      !targetTable ||
      !order ||
      !targetTable.isActive ||
      targetTable.status !== CUTTING_TABLE_STATUSES.AVAILABLE ||
      targetTable.assignedOrderId ||
      order.cuttingTableId
    ) {
      return;
    }

    const now = new Date().toISOString();
    setCuttingTables((prev) =>
      prev.map((t) =>
        t.id === tableId
          ? {
              ...t,
              status: CUTTING_TABLE_STATUSES.OCCUPIED,
              assignedOrderId: orderId,
              assignedAt: now,
              startedAt: null,
            }
          : t
      )
    );
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              cuttingTableId: tableId,
              cuttingStatus: CUTTING_PROGRESS_STATUSES.PENDING,
              cuttingAssignedAt: now,
              cuttingStartedAt: null,
              updatedAt: now,
            }
          : o
      )
    );
    recordActivity(
      'cutting_assigned',
      `Assigned ${order.customerName} (${order.id}) to ${targetTable.name}`,
      orderId
    );
    recordAuditLog({
      category: 'Cutting Tables',
      actionType: 'cutting_table_assigned',
      actionLabel: 'Assigned cutting table',
      crmSection: 'Collection Line',
      partyName: order.customerName,
      orderNumber: order.id,
      previousValue: 'Unassigned (Collection Line)',
      newValue: `${targetTable.name} (Occupied)`,
      description: `Assigned ${order.customerName} (${order.id}) to ${targetTable.name}.`,
    });
  };

  const handleReassignCuttingTable = (orderId, newTableId) => {
    const newTable = cuttingTables.find((t) => t.id === newTableId);
    const order = orders.find((o) => o.id === orderId);
    if (
      !newTable ||
      !order ||
      !newTable.isActive ||
      newTable.status !== CUTTING_TABLE_STATUSES.AVAILABLE ||
      newTable.assignedOrderId
    ) {
      return;
    }

    const oldTable = cuttingTables.find(
      (t) => t.assignedOrderId === orderId || t.id === order.cuttingTableId
    );
    const now = new Date().toISOString();
    const isPaused = order.cuttingStatus === CUTTING_PROGRESS_STATUSES.PAUSED;
    const nextTableStatus = isPaused
      ? CUTTING_TABLE_STATUSES.PAUSED
      : CUTTING_TABLE_STATUSES.OCCUPIED;
    const preservedStart = order.cuttingStartedAt || oldTable?.startedAt || null;

    setCuttingTables((prev) =>
      prev.map((t) => {
        if (oldTable && t.id === oldTable.id) {
          return {
            ...t,
            status: CUTTING_TABLE_STATUSES.AVAILABLE,
            assignedOrderId: null,
            assignedAt: null,
            startedAt: null,
          };
        }
        if (t.id === newTableId) {
          return {
            ...t,
            status: nextTableStatus,
            assignedOrderId: orderId,
            assignedAt: now,
            startedAt: preservedStart,
          };
        }
        return t;
      })
    );
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              cuttingTableId: newTableId,
              cuttingAssignedAt: now,
              updatedAt: now,
            }
          : o
      )
    );
    recordActivity(
      'cutting_reassigned',
      `Reassigned ${order.customerName} (${order.id}) from ${oldTable?.name || 'previous table'} to ${newTable.name}`,
      orderId
    );
    recordAuditLog({
      category: 'Cutting Tables',
      actionType: 'cutting_table_reassigned',
      actionLabel: 'Reassigned cutting table',
      crmSection: 'Cutting Tables',
      partyName: order.customerName,
      orderNumber: order.id,
      previousValue: oldTable?.name || 'Previous Table',
      newValue: newTable.name,
      description: `Reassigned ${order.customerName} (${order.id}) from ${oldTable?.name || 'previous table'} to ${newTable.name}.`,
    });
  };

  const handleStartCutting = (orderId) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              cuttingStatus: CUTTING_PROGRESS_STATUSES.IN_PROGRESS,
              cuttingStartedAt: now,
              updatedAt: now,
            }
          : o
      )
    );
    setCuttingTables((prev) =>
      prev.map((t) =>
        t.assignedOrderId === orderId
          ? { ...t, status: CUTTING_TABLE_STATUSES.OCCUPIED, startedAt: now }
          : t
      )
    );
    recordActivity('cutting_started', `Started cutting for ${order.customerName} (${order.id})`, orderId);
  };

  const handlePauseCutting = (orderId) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, cuttingStatus: CUTTING_PROGRESS_STATUSES.PAUSED, updatedAt: now }
          : o
      )
    );
    setCuttingTables((prev) =>
      prev.map((t) =>
        t.assignedOrderId === orderId ? { ...t, status: CUTTING_TABLE_STATUSES.PAUSED } : t
      )
    );
    recordActivity('cutting_paused', `Paused cutting for ${order.customerName} (${order.id})`, orderId);
  };

  const handleResumeCutting = (orderId) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, cuttingStatus: CUTTING_PROGRESS_STATUSES.IN_PROGRESS, updatedAt: now }
          : o
      )
    );
    setCuttingTables((prev) =>
      prev.map((t) =>
        t.assignedOrderId === orderId ? { ...t, status: CUTTING_TABLE_STATUSES.OCCUPIED } : t
      )
    );
    recordActivity('cutting_resumed', `Resumed cutting for ${order.customerName} (${order.id})`, orderId);
  };

  const handleCompleteCutting = (orderId) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    const now = new Date().toISOString();
    const currentIdx = stages.findIndex((s) => s.id === order.stageId);
    const nextStage = currentIdx >= 0 ? stages[currentIdx + 1] : null;
    const assignedTable = cuttingTables.find((t) => t.assignedOrderId === orderId);

    releaseTableForOrder(orderId);
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              cuttingStatus: CUTTING_PROGRESS_STATUSES.COMPLETED,
              cuttingTableId: null,
              cuttingCompletedAt: now,
              stageHistory: appendStageCompletion(o, o.stageId, now),
              stageId: nextStage ? nextStage.id : o.stageId,
              customerNote: nextStage
                ? `Cutting completed. Order moved to ${nextStage.name} stage.`
                : o.customerNote,
              updatedAt: now,
            }
          : o
      )
    );
    recordActivity(
      'cutting_completed',
      `Completed cutting for ${order.customerName} (${order.id})${assignedTable ? ` on ${assignedTable.name}` : ''}${nextStage ? ` → ${nextStage.name}` : ''}`,
      orderId
    );
    recordAuditLog({
      category: 'Cutting Tables',
      actionType: 'cutting_completed',
      actionLabel: 'Completed cutting & released table',
      crmSection: 'Cutting Tables',
      partyName: order.customerName,
      orderNumber: order.id,
      previousValue: `${assignedTable?.name || 'Table'} · In Progress`,
      newValue: `Completed${nextStage ? ` → ${nextStage.name}` : ''}`,
      description: `Completed cutting for ${order.customerName} (${order.id}) and released ${assignedTable?.name || 'table'}.`,
    });
  };

  // Cutting Table Settings (Admin)
  const handleAddCuttingTable = (name) => {
    const trimmed = (name || '').trim();
    if (!trimmed) return;
    const nextNum = cuttingTables.reduce((max, t) => Math.max(max, t.tableNumber || 0), 0) + 1;
    const id = `tbl-${Date.now()}`;
    setCuttingTables((prev) => [
      ...prev,
      {
        id,
        name: trimmed,
        tableNumber: nextNum,
        isActive: true,
        status: CUTTING_TABLE_STATUSES.AVAILABLE,
        assignedOrderId: null,
        assignedAt: null,
        startedAt: null,
      },
    ]);
    recordActivity('table_added', `Added cutting table ${trimmed}`, id);
  };

  const handleRenameCuttingTable = (tableId, name) => {
    const trimmed = (name || '').trim();
    if (!trimmed) return;
    setCuttingTables((prev) =>
      prev.map((t) => (t.id === tableId ? { ...t, name: trimmed } : t))
    );
    recordActivity('table_renamed', `Renamed cutting table to ${trimmed}`, tableId);
  };

  const handleToggleCuttingTableActive = (tableId) => {
    const target = cuttingTables.find((t) => t.id === tableId);
    if (!target || target.assignedOrderId) return;
    setCuttingTables((prev) =>
      prev.map((t) =>
        t.id === tableId
          ? {
              ...t,
              isActive: !t.isActive,
              status: !t.isActive ? CUTTING_TABLE_STATUSES.AVAILABLE : t.status,
            }
          : t
      )
    );
    recordActivity(
      'table_updated',
      `${target.isActive ? 'Deactivated' : 'Activated'} ${target.name}`,
      tableId
    );
  };

  const handleSetCuttingTableStatus = (tableId, nextStatus) => {
    const target = cuttingTables.find((t) => t.id === tableId);
    if (!target || target.assignedOrderId) return;
    if (
      nextStatus !== CUTTING_TABLE_STATUSES.AVAILABLE &&
      nextStatus !== CUTTING_TABLE_STATUSES.MAINTENANCE
    ) {
      return;
    }
    setCuttingTables((prev) =>
      prev.map((t) => (t.id === tableId ? { ...t, status: nextStatus } : t))
    );
    recordActivity('table_status', `Set ${target.name} status to ${nextStatus}`, tableId);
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
    setGarmentSizes(fresh.garmentSizes || GARMENT_SIZES);
    setOrders(fresh.orders);
    setCustomers(fresh.customers);
    setStaffList(fresh.staffList);
    setCuttingTables(fresh.cuttingTables || []);
    setArchivedOrders(fresh.archivedOrders || []);
    setAuditLogs(fresh.auditLogs || []);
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
  const cuttingStageId = getCuttingStageId(stages);
  const collectionLineCount = orders.filter(
    (o) => o.stageId === cuttingStageId && !o.cuttingTableId
  ).length;

  // Build role-scoped navigation with sections
  let navItems = [];
  if (user.role === 'admin') {
    navItems = [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard, section: 'WORKSPACE', badge: attentionCount },
      { id: 'orders', label: 'Orders', icon: ClipboardList, section: 'PRODUCTION' },
      { id: 'collection-line', label: 'Collection Line', icon: Layers, section: 'PRODUCTION', badge: collectionLineCount },
      { id: 'cutting-tables', label: 'Cutting Tables', icon: Scissors, section: 'PRODUCTION' },
      { id: 'production', label: 'Production', icon: Factory, section: 'PRODUCTION' },
      { id: 'stages', label: 'Workflow Stages', icon: GitBranch, section: 'PRODUCTION' },
      { id: 'order-history', label: 'Order History', icon: History, section: 'RECORDS' },
      { id: 'customers', label: 'Customers', icon: Users, section: 'PEOPLE' },
      { id: 'staff', label: 'Staff', icon: UserCheck, section: 'PEOPLE' },
      { id: 'reports', label: 'Reports', icon: BarChart3, section: 'INSIGHTS' },
      { id: 'audit-trail', label: 'Audit Trail', icon: ShieldCheck, section: 'INSIGHTS' },
      { id: 'settings', label: 'Settings', icon: Settings, section: 'INSIGHTS' },
    ];
  } else if (user.role === 'staff') {
    navItems = [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard, section: 'WORKSPACE', badge: attentionCount },
      { id: 'orders', label: 'Orders', icon: ClipboardList, section: 'PRODUCTION' },
      { id: 'collection-line', label: 'Collection Line', icon: Layers, section: 'PRODUCTION', badge: collectionLineCount },
      { id: 'cutting-tables', label: 'Cutting Tables', icon: Scissors, section: 'PRODUCTION' },
      { id: 'production', label: 'Production', icon: Factory, section: 'PRODUCTION' },
      { id: 'order-history', label: 'Order History', icon: History, section: 'RECORDS' },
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
              garmentSizes={garmentSizes}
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

          {currentNav.id === 'collection-line' && (
            <CollectionLineView
              orders={orders}
              stages={stages}
              customers={customers}
              cuttingTables={cuttingTables}
              searchQuery={searchQuery}
              onSelectOrder={(o) => setSelectedOrderId(o.id)}
              onAssignTable={handleAssignCuttingTable}
              onNavigate={setActivePage}
            />
          )}

          {currentNav.id === 'cutting-tables' && (
            <CuttingTablesView
              cuttingTables={cuttingTables}
              orders={orders}
              stages={stages}
              customers={customers}
              searchQuery={searchQuery}
              onSelectOrder={(o) => setSelectedOrderId(o.id)}
              onStartCutting={handleStartCutting}
              onPauseCutting={handlePauseCutting}
              onResumeCutting={handleResumeCutting}
              onCompleteCutting={handleCompleteCutting}
              onReassignTable={handleReassignCuttingTable}
              onNavigate={setActivePage}
            />
          )}

          {currentNav.id === 'production' && (
            <ProductionView
              user={user}
              orders={orders}
              stages={stages}
              customers={customers}
              staffList={staffList}
              cuttingTables={cuttingTables}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSelectOrder={(o) => setSelectedOrderId(o.id)}
              onNewOrderPage={handleTriggerNewOrder}
            />
          )}

          {currentNav.id === 'order-history' && (
            <OrderHistoryView
              archivedOrders={archivedOrders}
              customers={customers}
              globalSearchQuery={searchQuery}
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

          {currentNav.id === 'audit-trail' && user.role === 'admin' && (
            <AuditTrailView
              auditLogs={auditLogs}
              staffList={staffList}
              currentUser={user}
              globalSearchQuery={searchQuery}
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
              garmentSizes={garmentSizes}
              cuttingTables={cuttingTables}
              onUpdateFactorySettings={setFactorySettings}
              onUpdateSizes={(nextSizes) => {
                setGarmentSizes(nextSizes);
                recordActivity('sizes_updated', `Updated garment sizes (${nextSizes.length} sizes)`);
              }}
              onResetSizes={() => {
                setGarmentSizes(GARMENT_SIZES);
                recordActivity('sizes_updated', 'Reset garment sizes to defaults');
              }}
              onAddCuttingTable={handleAddCuttingTable}
              onRenameCuttingTable={handleRenameCuttingTable}
              onToggleCuttingTableActive={handleToggleCuttingTableActive}
              onSetCuttingTableStatus={handleSetCuttingTableStatus}
              onResetDemo={handleResetDemo}
            />
          )}

          <OrderDetailModal
            order={selectedOrder}
            stages={stages}
            staffList={staffList}
            garmentSizes={garmentSizes}
            cuttingTables={cuttingTables}
            orders={orders}
            userRole={user.role}
            onClose={() => setSelectedOrderId(null)}
            onUpdateOrder={handleUpdateOrder}
            onDeleteOrder={handleDeleteOrder}
            onAssignCuttingTable={handleAssignCuttingTable}
            onReassignCuttingTable={handleReassignCuttingTable}
            onStartCutting={handleStartCutting}
            onPauseCutting={handlePauseCutting}
            onResumeCutting={handleResumeCutting}
            onCompleteCutting={handleCompleteCutting}
            onMarkDispatched={handleMarkDispatched}
          />
        </div>
      )}
    </AppShell>
  );
}

export default App;
