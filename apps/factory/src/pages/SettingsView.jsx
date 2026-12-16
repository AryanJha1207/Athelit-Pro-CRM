import React, { useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Plus,
  Pencil,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Scissors,
  Wrench,
  Power,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { CUTTING_TABLE_STATUSES } from '../data/demoData';
import { getTableStatusTone } from '../components/cutting/AssignCuttingTableModal';

export function SettingsView({
  user,
  factorySettings,
  garmentSizes = [],
  cuttingTables = [],
  onUpdateFactorySettings,
  onUpdateSizes,
  onResetSizes,
  onAddCuttingTable,
  onRenameCuttingTable,
  onToggleCuttingTableActive,
  onSetCuttingTableStatus,
  onResetDemo,
}) {
  const isAdmin = user?.role === 'admin';

  const [factoryName, setFactoryName] = useState(factorySettings.factoryName);
  const [unitCode, setUnitCode] = useState(factorySettings.unitCode);
  const [dailyCapacity, setDailyCapacity] = useState(String(factorySettings.dailyCapacityUnits));
  const [leadDays, setLeadDays] = useState(String(factorySettings.defaultLeadTimeDays));
  const [savedMsg, setSavedMsg] = useState('');

  const [newSize, setNewSize] = useState('');
  const [sizeError, setSizeError] = useState('');
  const [editingSizeIdx, setEditingSizeIdx] = useState(null);
  const [editingSizeVal, setEditingSizeVal] = useState('');

  const [newTableName, setNewTableName] = useState('');
  const [tableError, setTableError] = useState('');
  const [editingTableId, setEditingTableId] = useState(null);
  const [editingTableName, setEditingTableName] = useState('');

  const handleSaveFactory = (e) => {
    e.preventDefault();
    onUpdateFactorySettings({
      ...factorySettings,
      factoryName: factoryName.trim() || factorySettings.factoryName,
      unitCode: unitCode.trim() || factorySettings.unitCode,
      dailyCapacityUnits: parseInt(dailyCapacity, 10) || factorySettings.dailyCapacityUnits,
      defaultLeadTimeDays: parseInt(leadDays, 10) || factorySettings.defaultLeadTimeDays,
    });
    setSavedMsg('Factory settings updated.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const handleAddSize = (e) => {
    e.preventDefault();
    const val = newSize.trim();
    if (!val) {
      setSizeError('Enter a size label (e.g. 48, XS, XL).');
      return;
    }
    if (garmentSizes.some((s) => s.toLowerCase() === val.toLowerCase())) {
      setSizeError(`Size "${val}" already exists.`);
      return;
    }
    setSizeError('');
    onUpdateSizes?.([...garmentSizes, val]);
    setNewSize('');
  };

  const handleMoveSize = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= garmentSizes.length) return;
    const copy = [...garmentSizes];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    onUpdateSizes?.(copy);
  };

  const handleSaveSizeEdit = (idx) => {
    const val = editingSizeVal.trim();
    if (!val) return;
    if (garmentSizes.some((s, i) => i !== idx && s.toLowerCase() === val.toLowerCase())) {
      setSizeError(`Size "${val}" already exists.`);
      return;
    }
    setSizeError('');
    const copy = [...garmentSizes];
    copy[idx] = val;
    onUpdateSizes?.(copy);
    setEditingSizeIdx(null);
    setEditingSizeVal('');
  };

  const handleDeleteSize = (idx) => {
    if (garmentSizes.length <= 1) {
      setSizeError('At least 1 garment size is required.');
      return;
    }
    setSizeError('');
    onUpdateSizes?.(garmentSizes.filter((_, i) => i !== idx));
  };

  const handleAddTable = (e) => {
    e.preventDefault();
    const val = newTableName.trim();
    if (!val) {
      setTableError('Enter a table name (e.g. Table 07).');
      return;
    }
    if (cuttingTables.some((t) => t.name.toLowerCase() === val.toLowerCase())) {
      setTableError(`"${val}" already exists.`);
      return;
    }
    setTableError('');
    onAddCuttingTable?.(val);
    setNewTableName('');
  };

  const handleSaveTableRename = (tableId) => {
    const val = editingTableName.trim();
    if (!val) return;
    if (cuttingTables.some((t) => t.id !== tableId && t.name.toLowerCase() === val.toLowerCase())) {
      setTableError(`"${val}" already exists.`);
      return;
    }
    setTableError('');
    onRenameCuttingTable?.(tableId, val);
    setEditingTableId(null);
    setEditingTableName('');
  };

  return (
    <div className="crm-stack">
      <Card title="Account Profile">
        <div className="form-grid-2">
          <Input id="acc-name" label="Name" value={user?.name || ''} readOnly />
          <Input id="acc-email" label="Email" value={user?.email || ''} readOnly />
        </div>
        <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <Badge tone="blue">{isAdmin ? 'Admin' : 'Staff'}</Badge>
          {onResetDemo && (
            <Button variant="secondary" size="sm" onClick={onResetDemo}>
              <RotateCcw size={14} />
              <span>Reset Workspace Data</span>
            </Button>
          )}
        </div>
      </Card>

      {isAdmin && (
        <>
          <Card
            title="Edit Sizes"
            actions={
              onResetSizes && (
                <Button variant="secondary" size="sm" onClick={onResetSizes}>
                  <RotateCcw size={14} />
                  <span>Reset Defaults</span>
                </Button>
              )
            }
          >
            <div className="crm-stack" style={{ gap: 14 }}>
              {sizeError && <div className="ui-alert ui-alert--error">{sizeError}</div>}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {garmentSizes.map((sz, idx) => {
                  const isEditing = editingSizeIdx === idx;
                  return (
                    <div
                      key={`${sz}-${idx}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '5px 8px',
                        borderRadius: 10,
                        border: '1px solid var(--color-border-strong)',
                        backgroundColor: 'var(--color-bg-muted)',
                      }}
                    >
                      {isEditing ? (
                        <>
                          <input
                            className="ui-input ui-input--sm"
                            style={{ width: 64, height: 28, padding: '0 8px' }}
                            value={editingSizeVal}
                            onChange={(e) => setEditingSizeVal(e.target.value)}
                            aria-label="Edit size"
                            autoFocus
                          />
                          <button
                            type="button"
                            className="ui-icon-btn"
                            onClick={() => handleSaveSizeEdit(idx)}
                            title="Save size"
                            aria-label="Save size"
                          >
                            <Check size={13} color="var(--color-blue-primary)" />
                          </button>
                          <button
                            type="button"
                            className="ui-icon-btn"
                            onClick={() => {
                              setEditingSizeIdx(null);
                              setEditingSizeVal('');
                            }}
                            title="Cancel"
                            aria-label="Cancel size edit"
                          >
                            <X size={13} />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="ui-icon-btn"
                            disabled={idx === 0}
                            onClick={() => handleMoveSize(idx, -1)}
                            title="Move left"
                            aria-label={`Move size ${sz} left`}
                            style={{ width: 22, height: 22 }}
                          >
                            <ChevronLeft size={13} />
                          </button>
                          <span
                            style={{
                              minWidth: 24,
                              textAlign: 'center',
                              fontWeight: 700,
                              fontSize: 13.5,
                              color: 'var(--color-ink-primary)',
                            }}
                          >
                            {sz}
                          </span>
                          <button
                            type="button"
                            className="ui-icon-btn"
                            disabled={idx === garmentSizes.length - 1}
                            onClick={() => handleMoveSize(idx, 1)}
                            title="Move right"
                            aria-label={`Move size ${sz} right`}
                            style={{ width: 22, height: 22 }}
                          >
                            <ChevronRight size={13} />
                          </button>
                          <button
                            type="button"
                            className="ui-icon-btn"
                            onClick={() => {
                              setEditingSizeIdx(idx);
                              setEditingSizeVal(sz);
                            }}
                            title="Rename size"
                            aria-label={`Rename size ${sz}`}
                            style={{ width: 22, height: 22 }}
                          >
                            <Pencil size={12} />
                          </button>
                          <button
                            type="button"
                            className="ui-icon-btn"
                            onClick={() => handleDeleteSize(idx)}
                            title="Remove size"
                            aria-label={`Remove size ${sz}`}
                            style={{ width: 22, height: 22 }}
                          >
                            <Trash2 size={12} color="#b91c1c" />
                          </button>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={handleAddSize}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 10,
                  paddingTop: 12,
                  borderTop: '1px solid var(--color-border)',
                  alignItems: 'flex-end',
                }}
              >
                <div style={{ flex: '1 1 200px', maxWidth: 260 }}>
                  <Input
                    id="add-size-input"
                    size="sm"
                    label="Add Size"
                    placeholder="e.g. 48, XS, XL"
                    value={newSize}
                    onChange={(e) => setNewSize(e.target.value)}
                  />
                </div>
                <Button type="submit" variant="primary" size="sm" style={{ height: 38 }}>
                  <Plus size={15} />
                  <span>Add Size</span>
                </Button>
              </form>
            </div>
          </Card>

          <Card title="Cutting Tables Management">
            <div className="crm-stack" style={{ gap: 14 }}>
              {tableError && <div className="ui-alert ui-alert--error">{tableError}</div>}

              <div className="ui-table-wrap">
                <table className="ui-table">
                  <thead>
                    <tr>
                      <th>Table Name</th>
                      <th>Operational Status</th>
                      <th>Active State</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cuttingTables.map((table) => {
                      const isEditing = editingTableId === table.id;
                      const hasOrder = Boolean(table.assignedOrderId);
                      const isMaint = table.status === CUTTING_TABLE_STATUSES.MAINTENANCE;

                      return (
                        <tr key={table.id}>
                          <td>
                            {isEditing ? (
                              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                <input
                                  className="ui-input ui-input--sm"
                                  style={{ width: 150, height: 30, padding: '0 8px' }}
                                  value={editingTableName}
                                  onChange={(e) => setEditingTableName(e.target.value)}
                                  aria-label="Rename cutting table"
                                  autoFocus
                                />
                                <button
                                  type="button"
                                  className="ui-icon-btn"
                                  onClick={() => handleSaveTableRename(table.id)}
                                  title="Save table name"
                                >
                                  <Check size={14} color="var(--color-blue-primary)" />
                                </button>
                                <button
                                  type="button"
                                  className="ui-icon-btn"
                                  onClick={() => {
                                    setEditingTableId(null);
                                    setEditingTableName('');
                                  }}
                                  title="Cancel"
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            ) : (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Scissors size={14} color="var(--color-ink-muted)" />
                                <span style={{ fontWeight: 700, color: 'var(--color-ink-primary)' }}>
                                  {table.name}
                                </span>
                                {hasOrder && (
                                  <span style={{ fontSize: 11.5, color: 'var(--color-ink-muted)' }}>
                                    (Assigned: {table.assignedOrderId})
                                  </span>
                                )}
                              </div>
                            )}
                          </td>
                          <td>
                            <Badge tone={getTableStatusTone(table.status, table.isActive)}>
                              {table.status}
                            </Badge>
                          </td>
                          <td>
                            <Badge tone={table.isActive ? 'success' : 'neutral'}>
                              {table.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', flexWrap: 'wrap', gap: 6, justifyContent: 'flex-end' }}>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setEditingTableId(table.id);
                                  setEditingTableName(table.name);
                                }}
                              >
                                <Pencil size={13} />
                                <span>Rename</span>
                              </Button>

                              <Button
                                variant={isMaint ? 'secondary' : 'ghost'}
                                size="sm"
                                disabled={hasOrder}
                                title={
                                  hasOrder
                                    ? 'Complete or reassign the active order before changing maintenance status'
                                    : undefined
                                }
                                onClick={() =>
                                  onSetCuttingTableStatus?.(
                                    table.id,
                                    isMaint
                                      ? CUTTING_TABLE_STATUSES.AVAILABLE
                                      : CUTTING_TABLE_STATUSES.MAINTENANCE
                                  )
                                }
                              >
                                <Wrench size={13} />
                                <span>{isMaint ? 'Set Available' : 'Maintenance'}</span>
                              </Button>

                              <Button
                                variant="secondary"
                                size="sm"
                                disabled={hasOrder}
                                title={
                                  hasOrder
                                    ? 'Complete or reassign the active order before deactivating'
                                    : undefined
                                }
                                onClick={() => onToggleCuttingTableActive?.(table.id)}
                              >
                                <Power size={13} />
                                <span>{table.isActive ? 'Deactivate' : 'Activate'}</span>
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <form
                onSubmit={handleAddTable}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 10,
                  paddingTop: 12,
                  borderTop: '1px solid var(--color-border)',
                  alignItems: 'flex-end',
                }}
              >
                <div style={{ flex: '1 1 200px', maxWidth: 260 }}>
                  <Input
                    id="add-table-input"
                    size="sm"
                    label="Add Cutting Table"
                    placeholder={`e.g. Table 0${cuttingTables.length + 1}`}
                    value={newTableName}
                    onChange={(e) => setNewTableName(e.target.value)}
                  />
                </div>
                <Button type="submit" variant="primary" size="sm" style={{ height: 38 }}>
                  <Plus size={15} />
                  <span>Add Table</span>
                </Button>
              </form>
            </div>
          </Card>

          <Card title="Factory Unit Configuration">
            <form onSubmit={handleSaveFactory} className="crm-stack" style={{ gap: 14 }}>
              {savedMsg && (
                <div className="ui-alert ui-alert--success">
                  <CheckCircle2 size={16} />
                  <span>{savedMsg}</span>
                </div>
              )}
              <div className="form-grid-2">
                <Input
                  id="fac-name"
                  label="Factory Name"
                  value={factoryName}
                  onChange={(e) => setFactoryName(e.target.value)}
                />
                <Input
                  id="fac-code"
                  label="Unit Code"
                  value={unitCode}
                  onChange={(e) => setUnitCode(e.target.value)}
                />
              </div>
              <div className="form-grid-2">
                <Input
                  id="fac-cap"
                  type="number"
                  label="Daily Target Capacity (Units)"
                  value={dailyCapacity}
                  onChange={(e) => setDailyCapacity(e.target.value)}
                />
                <Input
                  id="fac-lead"
                  type="number"
                  label="Default Lead Time (Days)"
                  value={leadDays}
                  onChange={(e) => setLeadDays(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button type="submit" variant="primary">
                  Save Factory Settings
                </Button>
              </div>
            </form>
          </Card>
        </>
      )}
    </div>
  );
}
