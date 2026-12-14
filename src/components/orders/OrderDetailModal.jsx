import React, { useState, useEffect } from 'react';
import { Check, AlertTriangle, CircleDot, Upload, X, Pencil, Plus } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { GARMENT_SIZES, computeSizeTotals } from '../../data/demoData';

export function OrderDetailModal({
  order,
  stages,
  staffList,
  userRole,
  onClose,
  onUpdateOrder,
  onDeleteOrder,
}) {
  const [stageId, setStageId] = useState(order?.stageId || '');
  const [assignedStaffId, setAssignedStaffId] = useState(order?.assignedStaffId || '');
  const [internalNotes, setInternalNotes] = useState(order?.internalNotes || '');
  const [customerNote, setCustomerNote] = useState(order?.customerNote || '');
  const [attentionFlag, setAttentionFlag] = useState(Boolean(order?.attentionFlag));
  const [attentionReason, setAttentionReason] = useState(order?.attentionReason || '');
  const [designImage, setDesignImage] = useState(order?.designImage || '');
  const [designImageName, setDesignImageName] = useState(order?.designImageName || '');
  const [sizeGrid, setSizeGrid] = useState(() => order?.sizeGrid || { half: {}, full: {} });
  const [editingQty, setEditingQty] = useState(false);

  useEffect(() => {
    if (order) {
      setStageId(order.stageId);
      setAssignedStaffId(order.assignedStaffId || '');
      setInternalNotes(order.internalNotes || '');
      setCustomerNote(order.customerNote || '');
      setAttentionFlag(Boolean(order.attentionFlag));
      setAttentionReason(order.attentionReason || '');
      setDesignImage(order.designImage || '');
      setDesignImageName(order.designImageName || '');
      setSizeGrid(order.sizeGrid || { half: {}, full: {} });
      setEditingQty(false);
    }
  }, [order]);

  if (!order) return null;

  const currentIdx = Math.max(
    0,
    stages.findIndex((s) => s.id === stageId)
  );
  const currentStage = stages[currentIdx];
  const nextStage = stages[currentIdx + 1];
  const assignedStaff = staffList.find((s) => s.id === assignedStaffId);
  const isAdmin = userRole === 'admin';

  const initials = order.customerName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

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

  const { perSize, grandTotal } = computeSizeTotals(sizeGrid);
  const resolvedTotalQty = grandTotal > 0 ? grandTotal : order.totalQty;

  const updateSizeCell = (sleeve, size, value) => {
    const num = Math.max(0, parseInt(value, 10) || 0);
    setSizeGrid((prev) => ({
      ...prev,
      [sleeve]: {
        ...(prev[sleeve] || {}),
        [size]: num,
      },
    }));
  };

  const handleSave = () => {
    onUpdateOrder(order.id, {
      stageId,
      assignedStaffId: isAdmin ? assignedStaffId : order.assignedStaffId,
      internalNotes,
      customerNote,
      attentionFlag,
      attentionReason: attentionFlag ? attentionReason : '',
      designImage,
      designImageName,
      sizeGrid,
      totalQty: resolvedTotalQty,
    });
    onClose();
  };

  return (
    <Modal
      open={Boolean(order)}
      onClose={onClose}
      title={order.id}
      size="lg"
      footer={
        <>
          {isAdmin && (
            <Button
              variant="danger"
              onClick={() => {
                onDeleteOrder(order.id);
                onClose();
              }}
              style={{ marginRight: 'auto' }}
            >
              Delete Order
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Save Progress
          </Button>
        </>
      }
    >
      <div className="crm-stack" style={{ gap: 16 }}>
        {/* Hero Header */}
        <div className="od-hero">
          <div className="od-hero__left">
            <div className="od-thumb" aria-hidden="true" style={{ overflow: 'hidden' }}>
              {designImage ? (
                <img
                  src={designImage}
                  alt=""
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                initials
              )}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                <Badge tone="blue">{currentStage?.name || 'In Progress'}</Badge>
                <Badge
                  tone={
                    order.priority === 'Urgent'
                      ? 'danger'
                      : order.priority === 'High'
                      ? 'warning'
                      : 'neutral'
                  }
                >
                  {order.priority} Priority
                </Badge>
                <Badge tone="neutral">Due {order.dueDate}</Badge>
              </div>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: 'var(--color-ink-primary)' }}>
                {order.title}
              </h2>
              <div style={{ fontSize: 13, color: 'var(--color-ink-muted)', marginTop: 2 }}>
                {order.customerName} · Entered {order.createdAt}
              </div>
            </div>
          </div>
        </div>

        {/* Next step callout */}
        <div className="od-next-banner">
          {nextStage ? (
            <span>
              <strong>Current:</strong> {currentStage?.name} · <strong>Next step:</strong> move to{' '}
              {nextStage.name}.
            </span>
          ) : (
            <span>
              <strong>Final stage reached:</strong> {currentStage?.name}. Ready for completion.
            </span>
          )}
        </div>

        {/* Circular Stage Timeline Card */}
        <div className="od-timeline-card">
          <div className="od-timeline" role="group" aria-label="Production workflow stages">
            {stages.map((s, idx) => {
              const isDone = idx < currentIdx;
              const isCurrent = idx === currentIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStageId(s.id)}
                  className={`od-step ${
                    isDone ? 'od-step--done' : isCurrent ? 'od-step--current' : ''
                  }`}
                >
                  <span className="od-step__circle">
                    {isDone ? (
                      <Check size={15} />
                    ) : isCurrent ? (
                      <CircleDot size={15} />
                    ) : (
                      <span>{idx + 1}</span>
                    )}
                  </span>
                  <span className="od-step__name">{s.name}</span>
                  <span className="od-step__status">
                    {isDone ? 'Done' : isCurrent ? 'In Progress' : 'Waiting'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Column Spec Summary Card */}
        <div className="od-specs-card">
          <div>
            <div className="od-spec__label">Order / Bill No</div>
            <div className="od-spec__value">
              {order.id} · {order.billNo || '—'}
            </div>
            <div className="od-spec__sub">Placed by {order.orderPlacedBy || order.customerName}</div>
          </div>
          <div>
            <div className="od-spec__label">Party Name</div>
            <div className="od-spec__value">{order.customerName}</div>
            <div className="od-spec__sub">Party Booked: {order.partyBookingDate || order.createdAt}</div>
          </div>
          <div>
            <div className="od-spec__label">Product Type</div>
            <div className="od-spec__value">{order.productType || 'T-shirt'}</div>
            <div className="od-spec__sub">Total Qty: {resolvedTotalQty.toLocaleString()}</div>
          </div>
          <div>
            <div className="od-spec__label">Designer</div>
            <div className="od-spec__value">{order.designer || '—'}</div>
            <div className="od-spec__sub">Factory Booked: {order.factoryBookingDate || order.createdAt}</div>
          </div>
          <div>
            <div className="od-spec__label">Cutting Master</div>
            <div className="od-spec__value">{order.cuttingMaster || '—'}</div>
            <div className="od-spec__sub">Delivery: {order.dueDate}</div>
          </div>
          <div>
            <div className="od-spec__label">Floor Lead</div>
            <div className="od-spec__value">{assignedStaff?.name || 'Unassigned'}</div>
            <div className="od-spec__sub">{assignedStaff?.department || 'Factory Floor'}</div>
          </div>
        </div>

        {/* Size Breakdown Table (46 -> 18) with Edit / Add Quantity button */}
        <div className="crm-stack" style={{ gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <span className="ui-field__label" style={{ margin: 0 }}>
              Size Breakdown &amp; Quantity ({resolvedTotalQty.toLocaleString()} pcs)
            </span>
            <Button
              type="button"
              variant={editingQty ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setEditingQty((v) => !v)}
            >
              {editingQty ? (
                <>
                  <Check size={14} />
                  <span>Done Editing Qty</span>
                </>
              ) : grandTotal > 0 ? (
                <>
                  <Pencil size={13} />
                  <span>Edit / Add Quantity</span>
                </>
              ) : (
                <>
                  <Plus size={14} />
                  <span>Add Quantity</span>
                </>
              )}
            </Button>
          </div>

          <div className="size-matrix-wrap">
            <table className="size-matrix">
              <thead>
                <tr>
                  <th className="size-matrix__row-label">Size</th>
                  {GARMENT_SIZES.map((sz) => (
                    <th key={sz}>{sz}</th>
                  ))}
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="size-matrix__row-label">HALF</td>
                  {GARMENT_SIZES.map((sz) => (
                    <td key={sz}>
                      {editingQty ? (
                        <input
                          type="number"
                          min={0}
                          className="size-matrix__input"
                          value={sizeGrid.half?.[sz] || ''}
                          placeholder="0"
                          onChange={(e) => updateSizeCell('half', sz, e.target.value)}
                          aria-label={`Half sleeve size ${sz}`}
                        />
                      ) : (
                        sizeGrid.half?.[sz] || ''
                      )}
                    </td>
                  ))}
                  <td style={{ fontWeight: 600 }}>
                    {GARMENT_SIZES.reduce((s, sz) => s + (Number(sizeGrid.half?.[sz]) || 0), 0)}
                  </td>
                </tr>
                <tr>
                  <td className="size-matrix__row-label">FULL</td>
                  {GARMENT_SIZES.map((sz) => (
                    <td key={sz}>
                      {editingQty ? (
                        <input
                          type="number"
                          min={0}
                          className="size-matrix__input"
                          value={sizeGrid.full?.[sz] || ''}
                          placeholder="0"
                          onChange={(e) => updateSizeCell('full', sz, e.target.value)}
                          aria-label={`Full sleeve size ${sz}`}
                        />
                      ) : (
                        sizeGrid.full?.[sz] || ''
                      )}
                    </td>
                  ))}
                  <td style={{ fontWeight: 600 }}>
                    {GARMENT_SIZES.reduce((s, sz) => s + (Number(sizeGrid.full?.[sz]) || 0), 0)}
                  </td>
                </tr>
                <tr className="size-matrix__total-row">
                  <td className="size-matrix__row-label">Total</td>
                  {GARMENT_SIZES.map((sz) => (
                    <td key={sz}>{perSize[sz] || ''}</td>
                  ))}
                  <td className="size-matrix__grand">{grandTotal}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Optional Design Reference Image */}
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
                  alt="Order design"
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 10,
                    objectFit: 'cover',
                    border: '1px solid var(--color-border)',
                    background: '#fff',
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-ink-primary)' }}>
                    {designImageName || 'Design reference'}
                  </div>
                  <label
                    htmlFor="od-design-upload"
                    style={{ fontSize: 12, color: 'var(--color-blue-primary)', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Replace image
                    <input
                      id="od-design-upload"
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={handleDesignUpload}
                    />
                  </label>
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
              htmlFor="od-design-upload"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '12px 14px',
                borderRadius: 12,
                border: '1.5px dashed var(--color-border-strong)',
                backgroundColor: 'var(--color-bg-muted)',
                color: 'var(--color-ink-secondary)',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <Upload size={15} color="var(--color-blue-primary)" />
              <span>Upload client design image (optional)</span>
              <input
                id="od-design-upload"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handleDesignUpload}
              />
            </label>
          )}
        </div>

        {/* Floor Controls & Notes */}
        <div className="form-grid-2">
          <div className="ui-field">
            <label className="ui-field__label" htmlFor="order-staff-assign">
              Assigned Staff
            </label>
            {isAdmin ? (
              <select
                id="order-staff-assign"
                className="ui-input ui-input--sm ui-select"
                value={assignedStaffId}
                onChange={(e) => setAssignedStaffId(e.target.value)}
              >
                <option value="">Unassigned</option>
                {staffList.map((stf) => (
                  <option key={stf.id} value={stf.id}>
                    {stf.name} ({stf.department})
                  </option>
                ))}
              </select>
            ) : (
              <div
                style={{
                  height: 38,
                  padding: '0 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)',
                  background: 'var(--color-bg-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  fontSize: 13,
                }}
              >
                {assignedStaff ? `${assignedStaff.name} (${assignedStaff.department})` : 'Unassigned'}
              </div>
            )}
          </div>

          <div className="ui-field">
            <label className="ui-field__label" htmlFor="order-attention-toggle">
              Attention Flag
            </label>
            <label
              htmlFor="order-attention-toggle"
              style={{
                height: 38,
                padding: '0 12px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              <input
                id="order-attention-toggle"
                type="checkbox"
                checked={attentionFlag}
                onChange={(e) => setAttentionFlag(e.target.checked)}
              />
              <AlertTriangle size={14} color={attentionFlag ? '#b45309' : '#64748b'} />
              <span>Flag as Needs Attention</span>
            </label>
          </div>
        </div>

        {attentionFlag && (
          <div className="ui-field">
            <label className="ui-field__label" htmlFor="order-attention-reason">
              Attention Reason
            </label>
            <input
              id="order-attention-reason"
              className="ui-input ui-input--sm"
              value={attentionReason}
              onChange={(e) => setAttentionReason(e.target.value)}
              placeholder="Describe blocker or urgent requirement..."
            />
          </div>
        )}

        <div className="form-grid-2">
          <div className="ui-field">
            <label className="ui-field__label" htmlFor="order-internal-notes">
              Internal Factory Notes (Staff & Admin only)
            </label>
            <textarea
              id="order-internal-notes"
              className="ui-input ui-textarea"
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              placeholder="Floor instructions, QC checks..."
            />
          </div>
          <div className="ui-field">
            <label className="ui-field__label" htmlFor="order-customer-note">
              Customer-Visible Progress Note
            </label>
            <textarea
              id="order-customer-note"
              className="ui-input ui-textarea"
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              placeholder="Visible to customer in their portal..."
            />
          </div>
        </div>
      </div>
    </Modal>
  );
}
