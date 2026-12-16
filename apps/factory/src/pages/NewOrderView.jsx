import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Flag,
  Users,
  Layers,
  User,
  Calendar,
  Truck,
  Box,
  Save,
  Upload,
  X,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { ProductTypeIcon } from '../components/ui/ProductTypeIcon';
import { PRODUCT_TYPES, GARMENT_SIZES, computeSizeTotals } from '../data/demoData';

function addDaysISO(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function NewOrderView({
  orders = [],
  customers,
  staffList,
  stages,
  garmentSizes = GARMENT_SIZES,
  onCreateOrder,
  onCancel,
}) {
  const nextOrdNum =
    orders.reduce((max, o) => {
      const n = parseInt(o.id.replace(/\D/g, ''), 10);
      return Number.isNaN(n) ? max : Math.max(max, n);
    }, 2400) + 1;

  const [orderNumber, setOrderNumber] = useState(`ORD-${nextOrdNum}`);
  const [billNo, setBillNo] = useState(`AP-${1080 + orders.length + 1}`);
  const [customerMode, setCustomerMode] = useState('existing');
  const [customerId, setCustomerId] = useState(customers[0]?.id || '');
  const [newCustomerName, setNewCustomerName] = useState('');

  const [orderPlacedBy, setOrderPlacedBy] = useState(customers[0]?.contactPerson || '');
  const [designer, setDesigner] = useState(staffList[1]?.name || 'Priya Sharma');
  const [cuttingMaster, setCuttingMaster] = useState(staffList[2]?.name || 'Imran Shaikh');

  const [partyBookingDate, setPartyBookingDate] = useState(addDaysISO(0));
  const [factoryBookingDate, setFactoryBookingDate] = useState(addDaysISO(0));
  const [dueDate, setDueDate] = useState(addDaysISO(7));
  const [markUrgent, setMarkUrgent] = useState(false);

  const [selectedTypes, setSelectedTypes] = useState(['T-shirt']);
  const [orderTitle, setOrderTitle] = useState('');
  const [sizeGridsByType, setSizeGridsByType] = useState({
    'T-shirt': { half: {}, full: {} },
    Tracks: { half: {}, full: {} },
    Shorts: { half: {}, full: {} },
    Jacket: { half: {}, full: {} },
  });
  const [designImage, setDesignImage] = useState('');
  const [designImageName, setDesignImageName] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [error, setError] = useState('');

  const selectedExisting = customers.find((c) => c.id === customerId);
  const resolvedPartyName =
    customerMode === 'existing' ? selectedExisting?.name || '' : newCustomerName.trim();

  const garmentBreakdowns = selectedTypes.map((type) => {
    const grid = sizeGridsByType[type] || { half: {}, full: {} };
    const totals = computeSizeTotals(grid, garmentSizes);
    return { productType: type, sizeGrid: grid, ...totals };
  });

  const grandTotal = garmentBreakdowns.reduce((sum, g) => sum + g.grandTotal, 0);

  const combinedSizeGrid = { half: {}, full: {} };
  garmentSizes.forEach((sz) => {
    combinedSizeGrid.half[sz] = garmentBreakdowns.reduce(
      (sum, g) => sum + (Number(g.sizeGrid.half?.[sz]) || 0),
      0
    );
    combinedSizeGrid.full[sz] = garmentBreakdowns.reduce(
      (sum, g) => sum + (Number(g.sizeGrid.full?.[sz]) || 0),
      0
    );
  });

  const toggleProductType = (type) => {
    setSelectedTypes((prev) => {
      if (prev.includes(type)) {
        if (prev.length === 1) return prev; // keep at least one selected
        return prev.filter((t) => t !== type);
      }
      return [...prev, type];
    });
  };

  let autoPriority = 'Normal';
  if (dueDate) {
    if (dueDate <= addDaysISO(1)) autoPriority = 'Urgent';
    else if (dueDate <= addDaysISO(3)) autoPriority = 'High';
  }
  const finalPriority = markUrgent ? 'Urgent' : autoPriority;

  const handleSelectCustomer = (id) => {
    setCustomerId(id);
    const found = customers.find((c) => c.id === id);
    if (found) {
      setOrderPlacedBy(found.contactPerson || '');
    }
  };

  const handleSizeChange = (type, rowKey, size, val) => {
    const num = val === '' ? '' : Math.max(0, parseInt(val, 10) || 0);
    setSizeGridsByType((prev) => ({
      ...prev,
      [type]: {
        ...(prev[type] || { half: {}, full: {} }),
        [rowKey]: {
          ...((prev[type] && prev[type][rowKey]) || {}),
          [size]: num,
        },
      },
    }));
  };

  const handleClear = () => {
    setOrderNumber(`ORD-${nextOrdNum}`);
    setBillNo(`AP-${1080 + orders.length + 1}`);
    setCustomerMode('existing');
    setCustomerId(customers[0]?.id || '');
    setNewCustomerName('');
    setOrderPlacedBy(customers[0]?.contactPerson || '');
    setPartyBookingDate(addDaysISO(0));
    setFactoryBookingDate(addDaysISO(0));
    setDueDate(addDaysISO(7));
    setMarkUrgent(false);
    setSelectedTypes(['T-shirt']);
    setOrderTitle('');
    setSizeGridsByType({
      'T-shirt': { half: {}, full: {} },
      Tracks: { half: {}, full: {} },
      Shorts: { half: {}, full: {} },
      Jacket: { half: {}, full: {} },
    });
    setDesignImage('');
    setDesignImageName('');
    setInternalNotes('');
    setError('');
  };

  const handleDesignUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDesignImage(reader.result);
        setDesignImageName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    const cleanOrdNo = orderNumber.trim().toUpperCase();
    if (!cleanOrdNo || !billNo.trim()) {
      setError('Order number and Bill no are required.');
      return;
    }
    if (orders.some((o) => o.id.toUpperCase() === cleanOrdNo)) {
      setError(`Order number ${cleanOrdNo} already exists. Please use a unique order number.`);
      return;
    }
    if (!resolvedPartyName) {
      setError('Please select or enter a Party name.');
      return;
    }
    if (!dueDate) {
      setError('Please choose a Delivery date.');
      return;
    }
    if (grandTotal <= 0) {
      setError('Enter at least 1 piece in the size breakdown table.');
      return;
    }

    const productSummaryLabel = selectedTypes.join(' + ');
    const cleanTitle = orderTitle.trim() || `${resolvedPartyName} ${productSummaryLabel}`;

    const items = garmentBreakdowns
      .filter((g) => g.grandTotal > 0)
      .map((g, i) => {
        const prefix =
          g.productType === 'T-shirt'
            ? 'AP-TSH'
            : g.productType === 'Tracks'
            ? 'AP-TRK'
            : g.productType === 'Shorts'
            ? 'AP-SHT'
            : 'AP-JKT';
        return {
          sku: `${prefix}-0${i + 1}`,
          name: g.productType,
          productType: g.productType,
          qty: g.grandTotal,
          sizeGrid: g.sizeGrid,
        };
      });

    setError('');
    onCreateOrder({
      id: orderNumber.trim().toUpperCase(),
      billNo: billNo.trim().toUpperCase(),
      title: cleanTitle,
      productType: productSummaryLabel,
      productTypes: selectedTypes,
      garmentItems: garmentBreakdowns.map((g) => ({
        productType: g.productType,
        sizeGrid: g.sizeGrid,
        qty: g.grandTotal,
      })),
      customerId: customerMode === 'existing' ? customerId : `cust-new-${Date.now()}`,
      customerName: resolvedPartyName,
      designer: designer.trim() || 'Priya Sharma',
      cuttingMaster: cuttingMaster.trim() || 'Imran Shaikh',
      orderPlacedBy: orderPlacedBy.trim() || resolvedPartyName,
      partyBookingDate,
      factoryBookingDate,
      dueDate,
      sizeGrid: combinedSizeGrid,
      items,
      totalQty: grandTotal,
      stageId: stages[0]?.id || 'stg-order-placed',
      priority: finalPriority,
      designImage,
      designImageName,
      internalNotes: internalNotes.trim(),
    });
  };

  const quickDates = [
    { label: 'Today', value: addDaysISO(0) },
    { label: 'Tomorrow', value: addDaysISO(1) },
    { label: 'In 3 days', value: addDaysISO(3) },
    { label: 'In a week', value: addDaysISO(7) },
  ];

  return (
    <div className="crm-stack">
      <div className="cmd-header">
        <div>
          <h1 className="cmd-title">New order</h1>
          <p className="cmd-subtitle">
            Book party, production dates, product type, and size breakdown.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button variant="ghost" size="sm" onClick={handleClear}>
            Clear form
          </Button>
          {onCancel && (
            <Button variant="secondary" size="sm" onClick={onCancel}>
              Back to Orders
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="ui-alert ui-alert--error" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="no-layout">
        <div className="no-main">
          {/* Card 1: Order & Party Booking */}
          <Card
            title="Order & Party Booking"
            actions={
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className={`no-pill-btn ${customerMode === 'existing' ? 'no-pill-btn--active' : ''}`}
                  onClick={() => setCustomerMode('existing')}
                >
                  Existing Party
                </button>
                <button
                  type="button"
                  className={`no-pill-btn ${customerMode === 'new' ? 'no-pill-btn--active' : ''}`}
                  onClick={() => setCustomerMode('new')}
                >
                  New Party
                </button>
              </div>
            }
          >
            <div className="crm-stack" style={{ gap: 14 }}>
              <Input
                id="no-order-title"
                label="Order Title"
                placeholder="e.g. Matchday Sublimated Kit (T-shirt, Shorts & Tracks)"
                value={orderTitle}
                onChange={(e) => setOrderTitle(e.target.value)}
              />

              <div className="form-grid-2">
                <Input
                  id="no-order-no"
                  label="Order Number"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                />
                <Input
                  id="no-bill-no"
                  label="Bill No"
                  value={billNo}
                  onChange={(e) => setBillNo(e.target.value)}
                />
              </div>

              <div className="form-grid-2">
                {customerMode === 'existing' ? (
                  <div className="ui-field">
                    <label className="ui-field__label" htmlFor="no-party-select">
                      Party Name
                    </label>
                    <select
                      id="no-party-select"
                      className="ui-input ui-select"
                      value={customerId}
                      onChange={(e) => handleSelectCustomer(e.target.value)}
                    >
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.city})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <Input
                    id="no-party-new"
                    label="Party Name"
                    placeholder="Enter party or brand name"
                    value={newCustomerName}
                    onChange={(e) => setNewCustomerName(e.target.value)}
                  />
                )}

                <Input
                  id="no-placed-by"
                  label="Order Placed By"
                  placeholder="Contact or coordinator name"
                  value={orderPlacedBy}
                  onChange={(e) => setOrderPlacedBy(e.target.value)}
                />
              </div>

              <div className="form-grid-2">
                <Input
                  id="no-designer"
                  label="Designer"
                  value={designer}
                  onChange={(e) => setDesigner(e.target.value)}
                />
                <Input
                  id="no-cutting-master"
                  label="Cutting Master"
                  value={cuttingMaster}
                  onChange={(e) => setCuttingMaster(e.target.value)}
                />
              </div>

              <div className="form-grid-2">
                <Input
                  id="no-party-booking-date"
                  type="date"
                  label="Party Booking Date"
                  value={partyBookingDate}
                  onChange={(e) => setPartyBookingDate(e.target.value)}
                />
                <Input
                  id="no-factory-booking-date"
                  type="date"
                  label="Factory Booking Date"
                  value={factoryBookingDate}
                  onChange={(e) => setFactoryBookingDate(e.target.value)}
                />
              </div>

              <div className="ui-field">
                <span className="ui-field__label">Delivery Date</span>
                <div className="no-quick-pills">
                  {quickDates.map((qd) => (
                    <button
                      key={qd.label}
                      type="button"
                      className={`no-pill-btn ${dueDate === qd.value ? 'no-pill-btn--active' : ''}`}
                      onClick={() => setDueDate(qd.value)}
                    >
                      {qd.label}
                    </button>
                  ))}
                  <input
                    id="no-due-date"
                    type="date"
                    className="ui-input ui-input--sm"
                    style={{ width: 165 }}
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    aria-label="Delivery date"
                  />
                </div>
              </div>

              <div className="no-priority-box">
                <div>
                  <div className="no-priority-box__label">
                    Auto Priority ·{' '}
                    <span style={{ color: 'var(--color-blue-primary)' }}>{finalPriority}</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--color-ink-secondary)', marginTop: 2 }}>
                    Calculated from delivery date.
                  </div>
                </div>
                <label
                  htmlFor="no-mark-urgent"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    id="no-mark-urgent"
                    type="checkbox"
                    checked={markUrgent}
                    onChange={(e) => setMarkUrgent(e.target.checked)}
                  />
                  <span>Mark urgent anyway</span>
                </label>
              </div>
            </div>
          </Card>

          {/* Card 2: Product Types & Size Breakdown */}
          <Card title="Product & Size Breakdown">
            <div className="crm-stack" style={{ gap: 16 }}>
              <div className="ui-field">
                <span className="ui-field__label">Product Types (select one or more)</span>
                <div className="no-type-grid-4">
                  {PRODUCT_TYPES.map((type) => {
                    const active = selectedTypes.includes(type);
                    return (
                      <button
                        key={type}
                        type="button"
                        className={`no-type-card ${active ? 'no-type-card--active' : ''}`}
                        style={{ alignItems: 'center', padding: '12px 14px' }}
                        onClick={() => toggleProductType(type)}
                      >
                        <span className="no-type-card__icon" style={{ width: 30, height: 30 }}>
                          <ProductTypeIcon type={type} size={16} />
                        </span>
                        <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--color-ink-primary)' }}>
                          {type}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dedicated Size Matrix (46 -> 18) for each selected garment type */}
              {garmentBreakdowns.map((garment) => (
                <div key={garment.productType} className="ui-field">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span className="ui-field__label" style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <ProductTypeIcon type={garment.productType} size={14} />
                      <span>{garment.productType} · Size Sheet</span>
                    </span>
                    <Badge tone={garment.grandTotal > 0 ? 'blue' : 'neutral'}>
                      {garment.grandTotal} pcs
                    </Badge>
                  </div>
                  <div className="size-matrix-wrap">
                    <table className="size-matrix">
                      <thead>
                        <tr>
                          <th className="size-matrix__row-label">Size</th>
                          {garmentSizes.map((sz) => (
                            <th key={sz}>{sz}</th>
                          ))}
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="size-matrix__row-label">HALF</td>
                          {garmentSizes.map((sz) => (
                            <td key={sz}>
                              <input
                                type="number"
                                min="0"
                                className="size-matrix__input"
                                value={garment.sizeGrid.half[sz] ?? ''}
                                onChange={(e) => handleSizeChange(garment.productType, 'half', sz, e.target.value)}
                                aria-label={`${garment.productType} half size ${sz}`}
                              />
                            </td>
                          ))}
                          <td style={{ fontWeight: 600 }}>
                            {garmentSizes.reduce((s, sz) => s + (Number(garment.sizeGrid.half[sz]) || 0), 0)}
                          </td>
                        </tr>
                        <tr>
                          <td className="size-matrix__row-label">FULL</td>
                          {garmentSizes.map((sz) => (
                            <td key={sz}>
                              <input
                                type="number"
                                min="0"
                                className="size-matrix__input"
                                value={garment.sizeGrid.full[sz] ?? ''}
                                onChange={(e) => handleSizeChange(garment.productType, 'full', sz, e.target.value)}
                                aria-label={`${garment.productType} full size ${sz}`}
                              />
                            </td>
                          ))}
                          <td style={{ fontWeight: 600 }}>
                            {garmentSizes.reduce((s, sz) => s + (Number(garment.sizeGrid.full[sz]) || 0), 0)}
                          </td>
                        </tr>
                        <tr className="size-matrix__total-row">
                          <td className="size-matrix__row-label">Total</td>
                          {garmentSizes.map((sz) => (
                            <td key={sz}>{garment.perSize[sz] || ''}</td>
                          ))}
                          <td className="size-matrix__grand">{garment.grandTotal}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}

              {/* Optional Design Image Upload */}
              <div className="ui-field">
                <span className="ui-field__label">Design Reference Image (optional)</span>
                {designImage ? (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: 10,
                      borderRadius: 12,
                      border: '1px solid var(--color-blue-border)',
                      backgroundColor: 'var(--color-blue-tint)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                      <img
                        src={designImage}
                        alt="Uploaded design preview"
                        style={{
                          width: 56,
                          height: 56,
                          borderRadius: 10,
                          objectFit: 'cover',
                          border: '1px solid var(--color-border)',
                          background: '#fff',
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-ink-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {designImageName || 'Design image'}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--color-ink-muted)' }}>
                          Attached to order
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="ui-icon-btn"
                      onClick={() => {
                        setDesignImage('');
                        setDesignImageName('');
                      }}
                      aria-label="Remove design image"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <label
                    htmlFor="no-design-upload"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 10,
                      padding: '16px 14px',
                      borderRadius: 12,
                      border: '1.5px dashed var(--color-border-strong)',
                      backgroundColor: 'var(--color-bg-muted)',
                      color: 'var(--color-ink-secondary)',
                      fontSize: 13,
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    <Upload size={16} color="var(--color-blue-primary)" />
                    <span>Click to upload design image (PNG, JPG, WebP)</span>
                    <input
                      id="no-design-upload"
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={handleDesignUpload}
                    />
                  </label>
                )}
              </div>

              <div className="ui-field">
                <label className="ui-field__label" htmlFor="no-notes">
                  Floor / Stitching Notes (optional)
                </label>
                <textarea
                  id="no-notes"
                  className="ui-input ui-textarea"
                  placeholder="Fabric, printing, or stitching instructions..."
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Right Sticky Order Summary */}
        <aside className="no-summary-card">
          <div className="os-header">
            <div>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: 'var(--color-ink-primary)' }}>
                Order Summary
              </h2>
              <div style={{ fontSize: 12, color: 'var(--color-ink-muted)', marginTop: 2 }}>
                Review order details before saving
              </div>
            </div>
            <Badge tone={grandTotal > 0 ? 'success' : 'blue'}>
              <CheckCircle2 size={12} />
              <span>{grandTotal > 0 ? 'Ready to Save' : 'Ready to Review'}</span>
            </Badge>
          </div>

          <div className="os-id-row">
            <div className="os-id-left">
              <span className="os-ord-num">{orderNumber || 'ORD-—'}</span>
              <span className="os-bill-sep" aria-hidden="true" />
              <span className="os-bill-text">
                Bill No.<strong>{billNo || '—'}</strong>
              </span>
            </div>
            <Badge
              tone={
                finalPriority === 'Urgent'
                  ? 'danger'
                  : finalPriority === 'High'
                  ? 'warning'
                  : 'blue'
              }
            >
              <Flag size={11} />
              <span>{finalPriority} Priority</span>
            </Badge>
          </div>

          {/* Customer & Product */}
          <div className="os-section">
            <div className="os-section__title">
              <Users size={15} color="var(--color-ink-secondary)" />
              <span>Customer & Product</span>
            </div>
            <div className="os-box os-cust-grid">
              <div className="os-cust-rows">
                <span>Party Name</span>
                <strong>{resolvedPartyName || 'Not entered'}</strong>
                <span>Products</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {garmentBreakdowns.map((g) => (
                    <Badge key={g.productType} tone="blue">
                      <ProductTypeIcon type={g.productType} size={12} />
                      <span>
                        {g.productType}
                        {g.grandTotal > 0 ? ` (${g.grandTotal})` : ''}
                      </span>
                    </Badge>
                  ))}
                </div>
                <span>Placed By</span>
                <strong>{orderPlacedBy || '—'}</strong>
              </div>
              <div className="os-product-tile" aria-hidden="true" style={{ overflow: 'hidden' }}>
                {designImage ? (
                  <img
                    src={designImage}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <ProductTypeIcon type={selectedTypes[0] || 'T-shirt'} size={26} />
                )}
              </div>
            </div>
          </div>

          {/* Production Assignments */}
          <div className="os-section">
            <div className="os-section__title">
              <Layers size={15} color="var(--color-ink-secondary)" />
              <span>Production Assignments</span>
            </div>
            <div className="os-assign-grid">
              <div className="os-assign-card">
                <span className="os-assign-avatar" aria-hidden="true">
                  <User size={14} />
                </span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {designer || '—'}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--color-ink-muted)' }}>Designer</div>
                </div>
              </div>
              <div className="os-assign-card">
                <span className="os-assign-avatar" aria-hidden="true">
                  <User size={14} />
                </span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {cuttingMaster || '—'}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--color-ink-muted)' }}>Cutting Master</div>
                </div>
              </div>
            </div>
          </div>

          {/* Important Dates */}
          <div className="os-section">
            <div className="os-section__title">
              <Calendar size={15} color="var(--color-ink-secondary)" />
              <span>Important Dates</span>
            </div>
            <div className="os-dates-grid">
              <div className="os-date-card">
                <span className="os-date-card__label">Party Booking</span>
                <span className="os-date-card__val">{partyBookingDate || '—'}</span>
              </div>
              <div className="os-date-card">
                <span className="os-date-card__label">Factory Booking</span>
                <span className="os-date-card__val">{factoryBookingDate || '—'}</span>
              </div>
              <div className="os-date-card os-date-card--highlight">
                <span className="os-date-card__label">
                  <Truck size={11} color="var(--color-blue-primary)" /> Delivery Date
                </span>
                <span className="os-date-card__val">{dueDate || 'No date'}</span>
              </div>
            </div>
          </div>

          {/* Order Quantity */}
          <div className="os-section">
            <div className="os-section__title">
              <Box size={15} color="var(--color-ink-secondary)" />
              <span>Order Quantity</span>
            </div>
            <div className={`os-qty-box ${grandTotal === 0 ? 'os-qty-box--empty' : ''}`}>
              <div className="os-qty-box__top">
                <span>Total Quantity</span>
                <span className="os-qty-box__num">{grandTotal.toLocaleString()}</span>
              </div>
              <div className="os-qty-box__sub">
                {grandTotal === 0 ? (
                  <>
                    <AlertCircle size={13} />
                    <span>No quantities added yet. Complete the size sheet before saving.</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={13} color="var(--color-blue-primary)" />
                    <span>Moves together as 1 order through {stages.length} stages.</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <Button
            type="submit"
            variant={grandTotal > 0 ? 'primary' : 'secondary'}
            size="lg"
            fullWidth
            style={{ borderRadius: '12px' }}
          >
            <Save size={16} />
            <span>Save order</span>
          </Button>
        </aside>
      </form>
    </div>
  );
}
