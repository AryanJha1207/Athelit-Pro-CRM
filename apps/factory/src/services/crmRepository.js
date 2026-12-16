import {
  DEFAULT_STAGES,
  GARMENT_SIZES,
  INITIAL_CUSTOMERS,
  INITIAL_STAFF,
  INITIAL_ORDERS,
  INITIAL_FACTORY_SETTINGS,
  INITIAL_CUTTING_TABLES,
} from '../data/demoData';
import { INITIAL_ARCHIVED_ORDERS } from '../data/orderHistoryData';
import { INITIAL_AUDIT_LOGS } from '../data/auditTrailData';

/**
 * Backend-ready CRM Repository.
 *
 * Currently backed by localStorage so the app works offline and persists across reloads.
 * When connecting to a real backend/database (REST API, PostgreSQL, Firebase, etc.),
 * replace the storage adapter methods below with HTTP/SDK calls while keeping the
 * exact same domain contract for all React components.
 */
const STORAGE_KEY = 'athelitpro_crm_state_v7';

export function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysFromTodayISO(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function getTimeGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

export function isCuttingStage(stage) {
  if (!stage) return false;
  return stage.id === 'stg-cutting' || String(stage.name || '').trim().toLowerCase() === 'cutting';
}

export function getCuttingStageId(stages = []) {
  const found = stages.find(isCuttingStage);
  return found ? found.id : 'stg-cutting';
}

export function matchesOrderSearch(order, query, customers = []) {
  if (!query || !query.trim()) return true;
  const q = query.trim().toLowerCase();
  const qDigits = q.replace(/\D/g, '');
  const customer = customers.find((c) => c.id === order.customerId);
  const phone = (customer?.phone || '').toLowerCase();
  const phoneDigits = phone.replace(/\D/g, '');

  return (
    (order.customerName || '').toLowerCase().includes(q) ||
    (order.id || '').toLowerCase().includes(q) ||
    (order.billNo || '').toLowerCase().includes(q) ||
    (order.title || '').toLowerCase().includes(q) ||
    (order.productType || '').toLowerCase().includes(q) ||
    (order.designer || '').toLowerCase().includes(q) ||
    (order.cuttingMaster || '').toLowerCase().includes(q) ||
    (phone && phone.includes(q)) ||
    (qDigits.length >= 3 && phoneDigits.includes(qDigits))
  );
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function createDefaultState() {
  return {
    stages: DEFAULT_STAGES,
    garmentSizes: GARMENT_SIZES,
    orders: INITIAL_ORDERS,
    customers: INITIAL_CUSTOMERS,
    staffList: INITIAL_STAFF,
    cuttingTables: INITIAL_CUTTING_TABLES,
    archivedOrders: INITIAL_ARCHIVED_ORDERS,
    auditLogs: INITIAL_AUDIT_LOGS,
    factorySettings: INITIAL_FACTORY_SETTINGS,
    activityLog: [
      {
        id: 'act-init-1',
        type: 'system',
        actor: 'System',
        message: 'CRM workspace initialized with live factory records.',
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

export const crmRepository = {
  loadState() {
    const fallback = createDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        stages: Array.isArray(parsed.stages) && parsed.stages.length ? parsed.stages : fallback.stages,
        garmentSizes:
          Array.isArray(parsed.garmentSizes) && parsed.garmentSizes.length
            ? parsed.garmentSizes
            : fallback.garmentSizes,
        orders: Array.isArray(parsed.orders) ? parsed.orders : fallback.orders,
        customers: Array.isArray(parsed.customers) ? parsed.customers : fallback.customers,
        staffList: Array.isArray(parsed.staffList) ? parsed.staffList : fallback.staffList,
        cuttingTables:
          Array.isArray(parsed.cuttingTables) && parsed.cuttingTables.length
            ? parsed.cuttingTables
            : fallback.cuttingTables,
        archivedOrders: Array.isArray(parsed.archivedOrders)
          ? parsed.archivedOrders
          : fallback.archivedOrders,
        auditLogs: Array.isArray(parsed.auditLogs)
          ? parsed.auditLogs
          : fallback.auditLogs,
        factorySettings: parsed.factorySettings || fallback.factorySettings,
        activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : fallback.activityLog,
      };
    } catch {
      return fallback;
    }
  },

  saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota exceeded errors
    }
  },

  resetState() {
    const fresh = createDefaultState();
    this.saveState(fresh);
    return fresh;
  },

  buildActivityEntry({ type, actor, message, entityId = null }) {
    return {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      actor: actor || 'Factory Admin',
      message,
      entityId,
      timestamp: new Date().toISOString(),
    };
  },

  resolveNextOrderId(orders) {
    const maxNum = orders.reduce((max, o) => {
      const n = parseInt(String(o.id || '').replace(/\D/g, ''), 10);
      return Number.isNaN(n) ? max : Math.max(max, n);
    }, 2400);
    return `ORD-${maxNum + 1}`;
  },

  exportArchivedOrdersCSV(records = [], filename = 'athelitpro-order-history.csv') {
    const escapeCell = (val) => {
      const str = String(val ?? '');
      if (/[",\n\r]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const headers = [
      'Order ID',
      'Order Number',
      'Bill Number',
      'Party Name',
      'Customer Phone',
      'Order Date',
      'Dispatch Date',
      'Dispatch Time',
      'Products',
      'Total Qty',
      'Status',
    ];

    const rows = records.map((o) => {
      const d = o.dispatchedAt ? new Date(o.dispatchedAt) : null;
      const dispatchDate = d && !Number.isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : '';
      const dispatchTime =
        d && !Number.isNaN(d.getTime())
          ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : '';
      const products =
        Array.isArray(o.items) && o.items.length > 0
          ? o.items.map((i) => `${i.name} (${i.qty})`).join('; ')
          : o.title || o.productType || '';

      return [
        o.orderId || o.id,
        o.orderNumber || o.id,
        o.billNumber || o.billNo || '',
        o.partyName || o.customerName || '',
        o.customerPhone || '',
        o.orderCreatedAt ? String(o.orderCreatedAt).slice(0, 10) : o.createdAt || '',
        dispatchDate,
        dispatchTime,
        products,
        o.totalQty ?? 0,
        'Dispatched',
      ];
    });

    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCell).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },

  exportArchivedOrdersPDF(records = [], reportTitle = 'AthleitPRO — Order History Report') {
    const win = window.open('', '_blank', 'width=960,height=720');
    if (!win) return false;

    const escapeHtml = (str) =>
      String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const totalQty = records.reduce((s, o) => s + (Number(o.totalQty) || 0), 0);

    const rowsHtml = records
      .map((o) => {
        const d = o.dispatchedAt ? new Date(o.dispatchedAt) : null;
        const dispatchStr =
          d && !Number.isNaN(d.getTime())
            ? d.toLocaleString([], {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })
            : '—';
        const products =
          Array.isArray(o.items) && o.items.length > 0
            ? o.items.map((i) => `${i.name} (${i.qty})`).join(', ')
            : o.title || o.productType || '—';

        return `
          <tr>
            <td><strong>${escapeHtml(o.partyName || o.customerName)}</strong><br/><span class="muted">Order No. ${escapeHtml(o.orderNumber || o.id)}</span></td>
            <td>${escapeHtml(o.customerPhone || '—')}</td>
            <td>${escapeHtml(products)}</td>
            <td>${escapeHtml(o.totalQty ?? 0)} pcs</td>
            <td>${escapeHtml(dispatchStr)}</td>
            <td>Dispatched</td>
          </tr>
        `;
      })
      .join('');

    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>${escapeHtml(reportTitle)}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0b162c; padding: 28px; }
            h1 { margin: 0 0 4px; font-size: 20px; }
            .meta { color: #64748b; font-size: 12.5px; margin-bottom: 18px; }
            table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
            th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
            th { background: #f8fafc; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: #475569; }
            .muted { color: #64748b; font-size: 11.5px; }
            @media print { body { padding: 0; } }
          </style>
        </head>
        <body>
          <h1>${escapeHtml(reportTitle)}</h1>
          <div class="meta">Generated ${escapeHtml(new Date().toLocaleString())} · ${records.length} orders · ${totalQty.toLocaleString()} total pcs</div>
          <table>
            <thead>
              <tr>
                <th>Party / Order No.</th>
                <th>Mobile</th>
                <th>Products</th>
                <th>Quantity</th>
                <th>Dispatched</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 250);
    return true;
  },
};
