export {
  firebaseConfig,
  isFirebaseConfigured,
  assertFirebaseConfigured,
} from './firebaseConfig';

/**
 * Shared Firestore collection names for both Factory CRM and Customer Portal.
 */
export const FIRESTORE_COLLECTIONS = {
  CUSTOMERS: 'customers',
  STAFF: 'staff',
  ORDERS: 'orders',
  ARCHIVED_ORDERS: 'archivedOrders',
  CUTTING_TABLES: 'cuttingTables',
  WORKFLOW_STAGES: 'workflowStages',
  AUDIT_LOGS: 'auditLogs',
  FACTORY_SETTINGS: 'factorySettings',
};
