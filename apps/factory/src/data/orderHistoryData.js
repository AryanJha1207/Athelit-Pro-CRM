/**
 * Initial Dispatched Order Archive (5 records: Dec 16, 2026 through Feb 2027).
 *
 * Backend Integration Contract:
 * Each archived record uses distinct, normalized domain fields so a REST/SQL/Firestore
 * backend can persist and query order history directly without UI rewrites:
 * - orderId: string (unique primary key)
 * - orderNumber: string (display order number)
 * - billNumber: string | null
 * - customerId: string (foreign key to customer/party)
 * - partyName: string (display party name)
 * - customerPhone: string
 * - orderCreatedAt: ISO-8601 string
 * - dispatchedAt: ISO-8601 string (sole grouping key for Year / Month / Day archive)
 * - isDispatched: boolean
 * - totalQty: number
 * - items: Array<{ sku, name, category, sizes, qty, specs }>
 * - images: Array<{ imageId, label, mimeType, url, uploadedAt }>
 * - documents: Array<{ documentId, fileName, fileSize, mimeType, dataUrl, uploadedAt }>
 * - stageHistory: Array<{ stageId, stageName, status, completedAt }>
 */

export const ARCHIVE_START_YEAR = 2026;
export const ARCHIVE_SUPPORTED_YEARS = [2026, 2027];

export const INITIAL_ARCHIVED_ORDERS = [
  {
    orderId: 'ORD-2400',
    id: 'ORD-2400',
    orderNumber: 'ORD-2400',
    billNumber: 'AP-1080',
    billNo: 'AP-1080',
    customerId: 'cust-6',
    partyName: 'Rahul Enterprises',
    customerName: 'Rahul Enterprises',
    customerPhone: '+91 98210 55432',
    productType: 'T-shirt',
    title: 'Pro-Mesh Training Jersey',
    orderCreatedAt: '2026-12-08T09:30:00.000Z',
    createdAt: '2026-12-08',
    dispatchedAt: '2026-12-16T16:15:00.000Z',
    isDispatched: true,
    totalQty: 240,
    items: [
      {
        sku: 'AP-TSH-05',
        name: 'Pro-Mesh Training Jersey',
        category: 'T-shirt',
        sizes: '36 (50), 38 (80), 40 (70), 42 (40)',
        qty: 240,
        specs: '160 GSM micro-mesh, full sublimation print',
      },
    ],
    images: [],
    documents: [],
    stageHistory: [
      { stageId: 'stg-order-placed', stageName: 'Order Placed', status: 'Completed', completedAt: '2026-12-08T09:30:00.000Z' },
      { stageId: 'stg-cutting', stageName: 'Cutting', status: 'Completed', completedAt: '2026-12-10T11:00:00.000Z' },
      { stageId: 'stg-printing', stageName: 'Printing', status: 'Completed', completedAt: '2026-12-12T14:20:00.000Z' },
      { stageId: 'stg-sewing', stageName: 'Sewing', status: 'Completed', completedAt: '2026-12-14T16:45:00.000Z' },
      { stageId: 'stg-finishing', stageName: 'Finishing', status: 'Completed', completedAt: '2026-12-15T15:10:00.000Z' },
      { stageId: 'stg-dispatch', stageName: 'Dispatch', status: 'Completed', completedAt: '2026-12-16T16:15:00.000Z' },
    ],
  },
  {
    orderId: 'ORD-2412',
    id: 'ORD-2412',
    orderNumber: 'ORD-2412',
    billNumber: 'AP-1091',
    billNo: 'AP-1091',
    customerId: 'cust-1',
    partyName: 'Apex Athletics Club',
    customerName: 'Apex Athletics Club',
    customerPhone: '+91 98204 11290',
    productType: 'Tracks',
    title: 'Squad Travel Tracksuit',
    orderCreatedAt: '2026-12-14T10:00:00.000Z',
    createdAt: '2026-12-14',
    dispatchedAt: '2026-12-22T15:30:00.000Z',
    isDispatched: true,
    totalQty: 150,
    items: [
      {
        sku: 'AP-TRK-03',
        name: 'Squad Stretch Tracks',
        category: 'Tracks',
        sizes: '36 (30), 38 (50), 40 (50), 42 (20)',
        qty: 150,
        specs: '220 GSM interlock poly-spandex, zippered pockets',
      },
    ],
    images: [],
    documents: [],
    stageHistory: [
      { stageId: 'stg-order-placed', stageName: 'Order Placed', status: 'Completed', completedAt: '2026-12-14T10:00:00.000Z' },
      { stageId: 'stg-cutting', stageName: 'Cutting', status: 'Completed', completedAt: '2026-12-16T12:15:00.000Z' },
      { stageId: 'stg-sewing', stageName: 'Sewing', status: 'Completed', completedAt: '2026-12-19T17:00:00.000Z' },
      { stageId: 'stg-dispatch', stageName: 'Dispatch', status: 'Completed', completedAt: '2026-12-22T15:30:00.000Z' },
    ],
  },
  {
    orderId: 'ORD-2415',
    id: 'ORD-2415',
    orderNumber: 'ORD-2415',
    billNumber: 'AP-1095',
    billNo: 'AP-1095',
    customerId: 'cust-3',
    partyName: 'Zenith Marathon Trust',
    customerName: 'Zenith Marathon Trust',
    customerPhone: '+91 98112 65034',
    productType: 'T-shirt',
    title: 'Republic Day 10K Runner Tee',
    orderCreatedAt: '2027-01-03T09:15:00.000Z',
    createdAt: '2027-01-03',
    dispatchedAt: '2027-01-14T17:45:00.000Z',
    isDispatched: true,
    totalQty: 600,
    items: [
      {
        sku: 'AP-TSH-08',
        name: 'Ultralight Runner T-shirt',
        category: 'T-shirt',
        sizes: '34 (100), 36 (180), 38 (180), 40 (100), 42 (40)',
        qty: 600,
        specs: '135 GSM dry-fit mesh, sublimation front & back',
      },
    ],
    images: [],
    documents: [],
    stageHistory: [
      { stageId: 'stg-order-placed', stageName: 'Order Placed', status: 'Completed', completedAt: '2027-01-03T09:15:00.000Z' },
      { stageId: 'stg-cutting', stageName: 'Cutting', status: 'Completed', completedAt: '2027-01-06T10:30:00.000Z' },
      { stageId: 'stg-printing', stageName: 'Printing', status: 'Completed', completedAt: '2027-01-09T15:40:00.000Z' },
      { stageId: 'stg-dispatch', stageName: 'Dispatch', status: 'Completed', completedAt: '2027-01-14T17:45:00.000Z' },
    ],
  },
  {
    orderId: 'ORD-2418',
    id: 'ORD-2418',
    orderNumber: 'ORD-2418',
    billNumber: 'AP-1099',
    billNo: 'AP-1099',
    customerId: 'cust-6',
    partyName: 'Rahul Enterprises',
    customerName: 'Rahul Enterprises',
    customerPhone: '+91 98210 55432',
    productType: 'Shorts',
    title: 'Academy Training Shorts',
    orderCreatedAt: '2027-01-16T11:00:00.000Z',
    createdAt: '2027-01-16',
    dispatchedAt: '2027-01-27T14:20:00.000Z',
    isDispatched: true,
    totalQty: 180,
    items: [
      {
        sku: 'AP-SHT-02',
        name: 'Academy Training Shorts',
        category: 'Shorts',
        sizes: '36 (40), 38 (60), 40 (50), 42 (30)',
        qty: 180,
        specs: '4-way stretch dry-fit, drawcord waist',
      },
    ],
    images: [],
    documents: [],
    stageHistory: [
      { stageId: 'stg-order-placed', stageName: 'Order Placed', status: 'Completed', completedAt: '2027-01-16T11:00:00.000Z' },
      { stageId: 'stg-cutting', stageName: 'Cutting', status: 'Completed', completedAt: '2027-01-19T12:00:00.000Z' },
      { stageId: 'stg-sewing', stageName: 'Sewing', status: 'Completed', completedAt: '2027-01-23T16:30:00.000Z' },
      { stageId: 'stg-dispatch', stageName: 'Dispatch', status: 'Completed', completedAt: '2027-01-27T14:20:00.000Z' },
    ],
  },
  {
    orderId: 'ORD-2421',
    id: 'ORD-2421',
    orderNumber: 'ORD-2421',
    billNumber: 'AP-1104',
    billNo: 'AP-1104',
    customerId: 'cust-2',
    partyName: 'Vanguard Corporate Solutions',
    customerName: 'Vanguard Corporate Solutions',
    customerPhone: '+91 98450 77412',
    productType: 'Jacket',
    title: 'Executive Windcheater Jacket',
    orderCreatedAt: '2027-02-02T09:45:00.000Z',
    createdAt: '2027-02-02',
    dispatchedAt: '2027-02-12T16:00:00.000Z',
    isDispatched: true,
    totalQty: 120,
    items: [
      {
        sku: 'AP-JKT-02',
        name: 'Executive Windcheater Jacket',
        category: 'Jacket',
        sizes: '38 (30), 40 (50), 42 (40)',
        qty: 120,
        specs: 'Water-repellent taslan shell, chest logo embroidery',
      },
    ],
    images: [],
    documents: [],
    stageHistory: [
      { stageId: 'stg-order-placed', stageName: 'Order Placed', status: 'Completed', completedAt: '2027-02-02T09:45:00.000Z' },
      { stageId: 'stg-cutting', stageName: 'Cutting', status: 'Completed', completedAt: '2027-02-05T11:20:00.000Z' },
      { stageId: 'stg-sewing', stageName: 'Sewing', status: 'Completed', completedAt: '2027-02-09T17:10:00.000Z' },
      { stageId: 'stg-dispatch', stageName: 'Dispatch', status: 'Completed', completedAt: '2027-02-12T16:00:00.000Z' },
    ],
  },
];
