import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';

export function StaffView({
  staffList,
  orders,
  stages,
  searchQuery,
  onAddStaff,
  onUpdateStaff,
  onSelectOrder,
}) {
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('Sewing & Finishing');
  const [shift, setShift] = useState('Morning (08:00 - 17:00)');

  const filtered = staffList.filter((s) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.department.toLowerCase().includes(q) ||
      s.role.toLowerCase().includes(q)
    );
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !role.trim()) return;
    onAddStaff({
      name: name.trim(),
      username: name.trim().toLowerCase().replace(/\s+/g, '.'),
      email: email.trim(),
      role: role.trim(),
      department,
      shift,
      status: 'Active',
    });
    setName('');
    setEmail('');
    setRole('');
    setCreateOpen(false);
  };

  return (
    <div className="crm-stack">
      <div className="crm-toolbar">
        <span className="ov-section-label">{filtered.length} Team Members</span>
        <Button variant="primary" onClick={() => setCreateOpen(true)}>
          <Plus size={16} />
          <span>Add Staff Member</span>
        </Button>
      </div>

      <Card noPadding>
        <div className="ui-table-wrap">
          <table className="ui-table">
            <thead>
              <tr>
                <th>Staff Member</th>
                <th>Role & Department</th>
                <th>Shift</th>
                <th>Assigned Orders</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((member) => {
                const assigned = orders.filter((o) => o.assignedStaffId === member.id);
                return (
                  <tr key={member.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{member.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-ink-muted)' }}>{member.email}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{member.role}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-ink-muted)' }}>{member.department}</div>
                    </td>
                    <td>{member.shift}</td>
                    <td>
                      {assigned.length === 0 ? (
                        <span style={{ fontSize: 12.5, color: 'var(--color-ink-muted)' }}>No active orders</span>
                      ) : (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {assigned.map((ord) => {
                            const stg = stages.find((s) => s.id === ord.stageId);
                            return (
                              <button
                                key={ord.id}
                                type="button"
                                onClick={() => onSelectOrder(ord)}
                                className="ui-badge ui-badge--blue"
                                style={{ cursor: 'pointer' }}
                                title={`${ord.title} (${stg?.name || ''})`}
                              >
                                {ord.customerName} · Order No. {ord.id} · {stg?.name}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => {
                          if (!onUpdateStaff) return;
                          const next =
                            member.status === 'Active'
                              ? 'On Leave'
                              : member.status === 'On Leave'
                              ? 'Off Shift'
                              : 'Active';
                          onUpdateStaff(member.id, { status: next });
                        }}
                        style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                        title="Click to cycle staff status"
                      >
                        <Badge
                          tone={
                            member.status === 'Active'
                              ? 'success'
                              : member.status === 'On Leave'
                              ? 'warning'
                              : 'neutral'
                          }
                        >
                          {member.status}
                        </Badge>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add Factory Staff Member"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleCreate}>
              Add Staff
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="crm-stack" style={{ gap: 14 }}>
          <Input
            id="staff-name"
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Deepak Joshi"
          />
          <Input
            id="staff-email"
            type="email"
            label="Work Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="deepak@athelitpro.com"
          />
          <Input
            id="staff-role"
            label="Role Title"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Flatlock Line Supervisor"
          />
          <div className="form-grid-2">
            <div className="ui-field">
              <label className="ui-field__label" htmlFor="staff-dept">
                Department
              </label>
              <select
                id="staff-dept"
                className="ui-input ui-select"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              >
                <option value="Cutting">Cutting</option>
                <option value="Printing & Fusing">Printing & Fusing</option>
                <option value="Sewing & Finishing">Sewing & Finishing</option>
                <option value="Packaging & Dispatch">Packaging & Dispatch</option>
                <option value="Management">Management</option>
              </select>
            </div>
            <div className="ui-field">
              <label className="ui-field__label" htmlFor="staff-shift">
                Shift
              </label>
              <select
                id="staff-shift"
                className="ui-input ui-select"
                value={shift}
                onChange={(e) => setShift(e.target.value)}
              >
                <option value="Morning (08:00 - 17:00)">Morning (08:00 - 17:00)</option>
                <option value="General (09:00 - 18:00)">General (09:00 - 18:00)</option>
                <option value="Evening (14:00 - 23:00)">Evening (14:00 - 23:00)</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
