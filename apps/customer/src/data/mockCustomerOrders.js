/**
 * Temporary mock data for the standalone Customer Portal.
 * Strictly contains customer-safe fields only (no internal factory notes,
 * no internal PDFs/images, no staff data, no other customers' sensitive records).
 * Will be replaced by Firestore queries scoped to authenticated customerId.
 */

export const CUSTOMER_STAGES = [
  { id: 'stg-order-placed', name: 'Order Placed', description: 'Order specs, sizing & artwork confirmed' },
  { id: 'stg-cutting', name: 'Cutting', description: 'Fabric layup and precision pattern cutting' },
  { id: 'stg-printing', name: 'Printing', description: 'Sublimation, DTF, or screen printing' },
  { id: 'stg-fusing', name: 'Fusing', description: 'Heat transfer & interlining fusing' },
  { id: 'stg-sewing', name: 'Sewing', description: 'Panel assembly & flatlock stitching' },
  { id: 'stg-finishing', name: 'Finishing', description: 'Thread trimming, labels & QC inspection' },
  { id: 'stg-pressing', name: 'Pressing', description: 'Steam pressing & wrinkle removal' },
  { id: 'stg-packaging', name: 'Packaging', description: 'Size sorting, polybagging & barcoding' },
  { id: 'stg-dispatch', name: 'Dispatch', description: 'Carton sealing & carrier handover' },
];

export const MOCK_CUSTOMERS = [
  {
    id: 'cust-1',
    name: 'Apex Athletics Club',
    contactPerson: 'Rohan Deshmukh',
    phone: '+91 98204 11290',
    email: 'customer@apexathletics.in',
  },
  {
    id: 'cust-2',
    name: 'Vanguard Corporate Solutions',
    contactPerson: 'Meera Nair',
    phone: '+91 98450 77412',
    email: 'procurement@vanguardcorp.in',
  },
  {
    id: 'cust-3',
    name: 'Zenith Marathon Trust',
    contactPerson: 'Kabir Malhotra',
    phone: '+91 98112 65034',
    email: 'events@zenithrun.org',
  },
  {
    id: 'cust-6',
    name: 'Rahul Enterprises',
    contactPerson: 'Rahul Verma',
    phone: '+91 98210 55432',
    email: 'orders@rahulenterprises.in',
  },
];

export const MOCK_CUSTOMER_ORDERS = [
  {
    id: 'ORD-2401',
    customerId: 'cust-1',
    customerName: 'Apex Athletics Club',
    title: 'Pro-Dry Matchday T-shirt',
    dueDate: '2026-12-06',
    stageId: 'stg-sewing',
    totalQty: 20,
    items: [{ sku: 'AP-TSH-01', name: 'T-shirt (Sublimated Matchday)', qty: 20 }],
    customerNote: 'Front & back sublimation completed. Currently in garment stitching.',
  },
  {
    id: 'ORD-2405',
    customerId: 'cust-1',
    customerName: 'Apex Athletics Club',
    title: 'Moisture-Wicking Match Shorts',
    dueDate: '2026-12-04',
    stageId: 'stg-packaging',
    totalQty: 120,
    items: [{ sku: 'AP-SHT-01', name: 'Shorts (Moisture-Wicking)', qty: 120 }],
    customerNote: 'Pressing complete. Being sorted by size and packed for dispatch.',
  },
  {
    id: 'ORD-2402',
    customerId: 'cust-2',
    customerName: 'Vanguard Corporate Solutions',
    title: 'Corporate Comfort Pique T-shirt',
    dueDate: '2026-12-09',
    stageId: 'stg-finishing',
    totalQty: 450,
    items: [{ sku: 'AP-TSH-02', name: 'T-shirt (Breathable Pique)', qty: 450 }],
    customerNote: 'Stitching complete. Undergoing quality inspection and finishing.',
  },
  {
    id: 'ORD-2403',
    customerId: 'cust-3',
    customerName: 'Zenith Marathon Trust',
    title: 'Jaldi-Dry 10K Runner T-shirt',
    dueDate: '2026-12-05',
    stageId: 'stg-printing',
    totalQty: 1200,
    items: [{ sku: 'AP-TSH-03', name: 'T-shirt (Ultralight Mesh)', qty: 1200 }],
    customerNote: 'Fabric cut and currently in high-definition sublimation printing.',
  },
  {
    id: 'ORD-2409',
    customerId: 'cust-6',
    customerName: 'Rahul Enterprises',
    title: 'Pro-Mesh Training Jersey',
    dueDate: '2026-12-22',
    stageId: 'stg-cutting',
    totalQty: 200,
    items: [{ sku: 'AP-TSH-05', name: 'T-shirt (Pro-Mesh Jersey)', qty: 200 }],
    customerNote: 'Order is in the cutting queue.',
  },
];
