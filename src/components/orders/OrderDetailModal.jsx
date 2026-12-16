import React, { useState, useEffect } from 'react';
import {
  Check,
  AlertTriangle,
  CircleDot,
  Upload,
  X,
  Pencil,
  Plus,
  Scissors,
  Play,
  Pause,
  CheckCircle2,
  ArrowLeftRight,
  FileText,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { AssignCuttingTableModal, getTableStatusTone } from '../cutting/AssignCuttingTableModal';
import {
  GARMENT_SIZES,
  CUTTING_PROGRESS_STATUSES,
  CUTTING_TABLE_STATUSES,
  computeSizeTotals,
} from '../../data/demoData';
import { isCuttingStage, formatDateTime } from '../../services/crmRepository';

export function OrderDetailModal({
  order,
  stages,
  staffList,
  garmentSizes = GARMENT_SIZES,
  cuttingTables = [],
  orders = [],
  userRole,
  onClose,
  onUpdateOrder,
  onDeleteOrder,
  onAssignCuttingTable,
  onReassignCuttingTable,
  onStartCutting,
  onPauseCutting,
  onResumeCutting,
  onCompleteCutting,
  onMarkDispatched,
}) {
  const [stageId, setStageId] = useState(order?.stageId || '');
  const [assignedStaffId, setAssignedStaffId] = useState(order?.assignedStaffId || '');
  const [internalNotes, setInternalNotes] = useState(order?.internalNotes || '');
  const [customerNote, setCustomerNote] = useState(order?.customerNote || '');
  const [attentionFlag, setAttentionFlag] = useState(Boolean(order?.attentionFlag));
  const [attentionReason, setAttentionReason] = useState(order?.attentionReason || '');
  const [designImage, setDesignImage] = useState(order?.designImage || '');
  const [designImageName, setDesignImageName] = useState(order?.designImageName || '');
  const [orderImages, setOrderImages] = useState(() => order?.images || []);
  const [orderDocuments, setOrderDocuments] = useState(() => order?.documents || []);
  const [sizeGrid, setSizeGrid] = useState(() => order?.sizeGrid || { half: {}, full: {} });
  const [editingQty, setEditingQty] = useState(false);
  const [tableModalOpen, setTableModalOpen] = useState(false);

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
      setOrderImages(
        Array.isArray(order.images) && order.images.length > 0
          ? order.images
          : order.designImage
          ? [{ imageId: `img-${order.id}`, label: order.designImageName || 'Design Reference', mimeType: 'image/*', url: order.designImage, uploadedAt: order.updatedAt || order.createdAt }]
          : []
      );
      setOrderDocuments(Array.isArray(order.documents) ? order.documents : []);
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
  const inCuttingStage = isCuttingStage(currentStage);
  const assignedTable = order.cuttingTableId
    ? cuttingTables.find((t) => t.id === order.cuttingTableId)
    : null;
  const cuttingStatus = order.cuttingStatus || CUTTING_PROGRESS_STATUSES.PENDING;
  const isCuttingPaused =
    cuttingStatus === CUTTING_PROGRESS_STATUSES.PAUSED ||
    assignedTable?.status === CUTTING_TABLE_STATUSES.PAUSED;
  const isCuttingInProgress = cuttingStatus === CUTTING_PROGRESS_STATUSES.IN_PROGRESS;

  const initials = order.customerName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleDesignUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const newImg = {
            imageId: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            label: file.name,
            mimeType: file.type || 'image/*',
            url: reader.result,
            uploadedAt: new Date().toISOString(),
          };
          setOrderImages((prev) => {
            const next = [...prev, newImg];
            if (!designImage) {
              setDesignImage(newImg.url);
              setDesignImageName(newImg.label);
            }
            return next;
          });
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleRemoveImage = (imageId) => {
    setOrderImages((prev) => {
      const next = prev.filter((img) => img.imageId !== imageId);
      setDesignImage(next[0]?.url || '');
      setDesignImageName(next[0]?.label || '');
      return next;
    });
  };

  const handlePdfUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const doc = {
            documentId: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            fileName: file.name,
            fileSize: file.size,
            mimeType: file.type || 'application/pdf',
            dataUrl: reader.result,
            uploadedAt: new Date().toISOString(),
          };
          setOrderDocuments((prev) => [...prev, doc]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleRemoveDocument = (documentId) => {
    setOrderDocuments((prev) => prev.filter((d) => d.documentId !== documentId));
  };

  const { perSize, grandTotal } = computeSizeTotals(sizeGrid, garmentSizes);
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
      designImage: orderImages[0]?.url || designImage,
      designImageName: orderImages[0]?.label || designImageName,
      images: orderImages,
      documents: orderDocuments,
      sizeGrid,
      totalQty: resolvedTotalQty,
    });
    onClose();
  };

  return (
    <>
      <Modal
        open={Boolean(order)}
        onClose={onClose}
        title={`${order.customerName} — Order No. ${order.id}`}
        size="lg"
        variant="drawer"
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
                {order.customerName}
              </h2>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--color-ink-secondary)', marginTop: 2 }}>
                Order No. {order.id}
                {order.billNo ? ` · Bill ${order.billNo}` : ''} · {order.title}
              </div>
              <div style={{ fontSize: 12, color: 'var(--color-ink-muted)', marginTop: 2 }}>
                Entered {order.createdAt}
              </div>
            </div>
          </div>
        </div>

        {/* Next step callout */}
        <div
          className="od-next-banner"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          {inCuttingStage && !assignedTable ? (
            <>
              <span>
                <strong>Next step:</strong> assign a cutting table. Cutting cannot start until a table is assigned.
              </span>
              {onAssignCuttingTable && (
                <Button variant="primary" size="sm" onClick={() => setTableModalOpen(true)}>
                  <Scissors size={13} />
                  <span>Assign Table</span>
                </Button>
              )}
            </>
          ) : nextStage ? (
            <>
              <span>
                <strong>Current:</strong> {currentStage?.name} · <strong>Next step:</strong> move to{' '}
                {nextStage.name}.
              </span>
              <Button
                variant="success"
                size="sm"
                onClick={() => {
                  if (inCuttingStage && assignedTable && onCompleteCutting) {
                    onCompleteCutting(order.id);
                    setStageId(nextStage.id);
                  } else {
                    setStageId(nextStage.id);
                    onUpdateOrder?.(order.id, { stageId: nextStage.id });
                  }
                }}
              >
                <Check size={14} />
                <span>Approve &amp; Move to {nextStage.name}</span>
              </Button>
            </>
          ) : (
            <>
              <span>
                <strong>Final stage reached:</strong> {currentStage?.name}. Ready for dispatch.
              </span>
              {!order.dispatchedAt && onMarkDispatched && (
                <Button
                  variant="success"
                  size="sm"
                  onClick={() => {
                    onMarkDispatched(order.id, {
                      images: orderImages,
                      documents: orderDocuments,
                      designImage: orderImages[0]?.url || designImage,
                      designImageName: orderImages[0]?.label || designImageName,
                    });
                    onClose?.();
                  }}
                >
                  <Check size={14} />
                  <span>Mark as Dispatched</span>
                </Button>
              )}
            </>
          )}
        </div>

        {/* Circular Stage Timeline Card */}
        <div className="od-timeline-card">
          <div className="od-timeline" role="group" aria-label="Production workflow stages">
            {stages.map((s, idx) => {
              const isDone = idx < currentIdx;
              const isCurrent = idx === currentIdx;
              return (
                <div
                  key={s.id}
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
                </div>
              );
            })}
          </div>
        </div>

        {/* Cutting Table Allocation Panel */}
        {(inCuttingStage || assignedTable) && (
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-blue-border)',
              backgroundColor: 'var(--color-blue-tint)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Scissors size={16} color="var(--color-blue-primary)" />
                <strong style={{ fontSize: 14, color: 'var(--color-ink-primary)' }}>
                  Cutting Table Allocation
                </strong>
              </div>
              {assignedTable ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Badge tone={getTableStatusTone(assignedTable.status, assignedTable.isActive)}>
                    {assignedTable.name} · {assignedTable.status}
                  </Badge>
                  <Badge tone="neutral">{cuttingStatus}</Badge>
                </div>
              ) : (
                <Badge tone="warning">Unassigned · In Collection Line</Badge>
              )}
            </div>

            {assignedTable ? (
              <>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: 12.5, color: 'var(--color-ink-secondary)' }}>
                  <span>
                    Assigned: <strong>{formatDateTime(assignedTable.assignedAt || order.cuttingAssignedAt)}</strong>
                  </span>
                  {(assignedTable.startedAt || order.cuttingStartedAt) && (
                    <span>
                      Started: <strong>{formatDateTime(assignedTable.startedAt || order.cuttingStartedAt)}</strong>
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {!isCuttingInProgress && !isCuttingPaused && onStartCutting && (
                    <Button variant="primary" size="sm" onClick={() => onStartCutting(order.id)}>
                      <Play size={13} />
                      <span>Start Cutting</span>
                    </Button>
                  )}
                  {isCuttingInProgress && !isCuttingPaused && onPauseCutting && (
                    <Button variant="secondary" size="sm" onClick={() => onPauseCutting(order.id)}>
                      <Pause size={13} />
                      <span>Pause Cutting</span>
                    </Button>
                  )}
                  {isCuttingPaused && onResumeCutting && (
                    <Button variant="primary" size="sm" onClick={() => onResumeCutting(order.id)}>
                      <Play size={13} />
                      <span>Resume Cutting</span>
                    </Button>
                  )}
                  {(isCuttingInProgress || isCuttingPaused) && onCompleteCutting && (
                    <Button variant="dark" size="sm" onClick={() => onCompleteCutting(order.id)}>
                      <CheckCircle2 size={13} />
                      <span>Complete Cutting</span>
                    </Button>
                  )}
                  {onReassignCuttingTable && (
                    <Button variant="secondary" size="sm" onClick={() => setTableModalOpen(true)}>
                      <ArrowLeftRight size={13} />
                      <span>Reassign Table</span>
                    </Button>
                  )}
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13, color: 'var(--color-ink-secondary)' }}>
                  This order is in the Cutting stage and waiting in the Collection Line.
                </span>
                {onAssignCuttingTable && (
                  <Button variant="primary" size="sm" onClick={() => setTableModalOpen(true)}>
                    <Scissors size={13} />
                    <span>Assign Cutting Table</span>
                  </Button>
                )}
              </div>
            )}
          </div>
        )}

        {/* 3-Column Spec Summary Card */}
        <div className="od-specs-card">
          <div>
            <div className="od-spec__label">Party Name</div>
            <div className="od-spec__value">{order.customerName}</div>
            <div className="od-spec__sub">Party Booked: {order.partyBookingDate || order.createdAt}</div>
          </div>
          <div>
            <div className="od-spec__label">Order / Bill No</div>
            <div className="od-spec__value">
              Order No. {order.id} · {order.billNo || '—'}
            </div>
            <div className="od-spec__sub">Placed by {order.orderPlacedBy || order.customerName}</div>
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
            <div className="od-spec__sub">Factory Floor</div>
          </div>
          <div>
            <div className="od-spec__label">Delivery Date</div>
            <div className="od-spec__value">{order.dueDate}</div>
            <div className="od-spec__sub">{order.priority} Priority</div>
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
                    {garmentSizes.reduce((s, sz) => s + (Number(sizeGrid.half?.[sz]) || 0), 0)}
                  </td>
                </tr>
                <tr>
                  <td className="size-matrix__row-label">FULL</td>
                  {garmentSizes.map((sz) => (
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
                    {garmentSizes.reduce((s, sz) => s + (Number(sizeGrid.full?.[sz]) || 0), 0)}
                  </td>
                </tr>
                <tr className="size-matrix__total-row">
                  <td className="size-matrix__row-label">Total</td>
                  {garmentSizes.map((sz) => (
                    <td key={sz}>{perSize[sz] || ''}</td>
                  ))}
                  <td className="size-matrix__grand">{grandTotal}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Images & PDF Documents */}
        <div className="form-grid-2">
          <div className="ui-field">
            <span className="ui-field__label">Order Images ({orderImages.length})</span>
            {orderImages.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 6 }}>
                {orderImages.map((img) => (
                  <div
                    key={img.imageId || img.label}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: 8,
                      borderRadius: 10,
                      border: '1px solid var(--color-border)',
                      backgroundColor: 'var(--color-bg-surface)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <img
                        src={img.url}
                        alt={img.label}
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 8,
                          objectFit: 'cover',
                          border: '1px solid var(--color-border)',
                        }}
                      />
                      <span
                        style={{
                          fontSize: 12.5,
                          fontWeight: 600,
                          color: 'var(--color-ink-primary)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {img.label}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="ui-icon-btn"
                      onClick={() => handleRemoveImage(img.imageId)}
                      aria-label={`Remove ${img.label}`}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <label
              htmlFor="od-design-upload"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '10px 12px',
                borderRadius: 12,
                border: '1.5px dashed var(--color-border-strong)',
                backgroundColor: 'var(--color-bg-muted)',
                color: 'var(--color-ink-secondary)',
                fontSize: 12.5,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <Upload size={14} color="var(--color-blue-primary)" />
              <span>Upload images</span>
              <input
                id="od-design-upload"
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={handleDesignUpload}
              />
            </label>
          </div>

          <div className="ui-field">
            <span className="ui-field__label">PDF Documents ({orderDocuments.length})</span>
            {orderDocuments.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 6 }}>
                {orderDocuments.map((doc) => {
                  const name = typeof doc === 'string' ? doc : doc.fileName;
                  const key = typeof doc === 'string' ? doc : doc.documentId;
                  const url = typeof doc === 'string' ? null : doc.dataUrl;
                  return (
                    <div
                      key={key}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        padding: '8px 10px',
                        borderRadius: 10,
                        border: '1px solid var(--color-border)',
                        backgroundColor: 'var(--color-bg-surface)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                        <FileText size={15} color="var(--color-blue-primary)" />
                        {url ? (
                          <a
                            href={url}
                            download={name}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              fontSize: 12.5,
                              fontWeight: 600,
                              color: 'var(--color-blue-primary)',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              textDecoration: 'none',
                            }}
                          >
                            {name}
                          </a>
                        ) : (
                          <span style={{ fontSize: 12.5, fontWeight: 600 }}>{name}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        className="ui-icon-btn"
                        onClick={() => handleRemoveDocument(key)}
                        aria-label={`Remove ${name}`}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
            <label
              htmlFor="od-pdf-upload"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '10px 12px',
                borderRadius: 12,
                border: '1.5px dashed var(--color-border-strong)',
                backgroundColor: 'var(--color-bg-muted)',
                color: 'var(--color-ink-secondary)',
                fontSize: 12.5,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <FileText size={14} color="var(--color-blue-primary)" />
              <span>Upload PDF documents</span>
              <input
                id="od-pdf-upload"
                type="file"
                accept="application/pdf,.pdf"
                multiple
                className="sr-only"
                onChange={handlePdfUpload}
              />
            </label>
          </div>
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
    </Modal>

    <AssignCuttingTableModal
      open={tableModalOpen}
      order={order}
      cuttingTables={cuttingTables}
      orders={orders}
      isReassign={Boolean(assignedTable)}
      onClose={() => setTableModalOpen(false)}
      onConfirm={(orderId, tableId) => {
        if (assignedTable) {
          onReassignCuttingTable?.(orderId, tableId);
        } else {
          onAssignCuttingTable?.(orderId, tableId);
        }
        setTableModalOpen(false);
      }}
    />
  </>
  );
}
