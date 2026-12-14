import {
  DEFAULT_STAGES,
  INITIAL_CUSTOMERS,
  INITIAL_STAFF,
  INITIAL_ORDERS,
  INITIAL_FACTORY_SETTINGS,
} from '../data/demoData';

/**
 * Backend-ready CRM Repository.
 *
 * Currently backed by localStorage so the app works offline and persists across reloads.
 * When connecting to a real backend/database (REST API, PostgreSQL, Firebase, etc.),
 * replace the storage adapter methods below with HTTP/SDK calls while keeping the
 * exact same domain contract for all React components.
 */
const STORAGE_KEY = 'athelitpro_crm_state_v3';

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

function createDefaultState() {
  return {
    stages: DEFAULT_STAGES,
    orders: INITIAL_ORDERS,
    customers: INITIAL_CUSTOMERS,
    staffList: INITIAL_STAFF,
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
        orders: Array.isArray(parsed.orders) ? parsed.orders : fallback.orders,
        customers: Array.isArray(parsed.customers) ? parsed.customers : fallback.customers,
        staffList: Array.isArray(parsed.staffList) ? parsed.staffList : fallback.staffList,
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
};
