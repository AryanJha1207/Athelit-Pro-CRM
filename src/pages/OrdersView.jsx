import React, { useState } from 'react';
import { Plus, Search, LayoutGrid, List } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { StageProgress } from '../components/ui/StageProgress';
import { ProductTypeIcon } from '../components/ui/ProductTypeIcon';
import { PRODUCT_TYPES } from '../data/demoData';

export function OrdersView({
  user,
  orders,
  stages,
  staffList,
  searchQuery,
  onSearchChange,
  onSelectOrder,
  onNewOrderPage,
}) {
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'T-shirt' | 'Tracks' | 'Shorts' | 'Jacket'
  const [viewMode, setViewMode] = useState('board'); // 'board' | 'list'

  const isAdmin = user?.role === 'admin';

  const filtered = orders.filter((o) => {
    if (filterTab !== 'all' && o.productType !== filterTab) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const hit =
        o.id.toLowerCase().includes(q) ||
        (o.billNo || '').toLowerCase().includes(q) ||
        o.title.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        (o.productType || '').toLowerCase().includes(q) ||
        (o.designer || '').toLowerCase().includes(q) ||
        (o.cuttingMaster || '').toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  });

  return (
    <div className="crm-stack">
      {/* Header Row */}
      <div className="cmd-header">
        <div>
          <h1 className="cmd-title">Orders</h1>
          <p className="cmd-subtitle">
            {filtered.length} {filtered.length === 1 ? 'order' : 'orders'} · Each order moves together through stages.
          </p>
        </div>
        {isAdmin && onNewOrderPage && (
          <Button
            variant="dark"
            size="md"
            style={{ borderRadius: '9999px' }}
            onClick={onNewOrderPage}
          >
            <Plus size={16} />
            <span>New order</span>
          </Button>
        )}
      </div>

      {/* Filter & View Toggle Toolbar */}
      <div className="ord-toolbar">
        <div className="ord-toolbar__left">
          <div style={{ width: 230 }}>
            <Input
              id="orders-search"
              size="sm"
              icon={Search}
              placeholder="Search order, customer or SKU..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>

          <div className="ord-pill-tabs" role="tablist" aria-label="Product type filter">
            {[
              { id: 'all', label: 'All' },
              ...PRODUCT_TYPES.map((t) => ({ id: t, label: t })),
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filterTab === tab.id}
                className={`ord-pill-tab ${filterTab === tab.id ? 'ord-pill-tab--active' : ''}`}
                onClick={() => setFilterTab(tab.id)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                {tab.id !== 'all' && <ProductTypeIcon type={tab.id} size={13} />}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="ord-view-toggle" role="group" aria-label="View mode">
          <button
            type="button"
            className={`ord-view-btn ${viewMode === 'board' ? 'ord-view-btn--active' : ''}`}
            onClick={() => setViewMode('board')}
            aria-label="Board view"
            title="Board view"
          >
            <LayoutGrid size={15} />
          </button>
          <button
            type="button"
            className={`ord-view-btn ${viewMode === 'list' ? 'ord-view-btn--active' : ''}`}
            onClick={() => setViewMode('list')}
            aria-label="Table view"
            title="Table view"
          >
            <List size={15} />
          </button>
        </div>
      </div>

      {viewMode === 'board' ? (
        <div className="ord-board-grid">
          {stages.map((stage, sIdx) => {
            const stageOrders = filtered.filter((o) => o.stageId === stage.id);

            return (
              <section key={stage.id} className="ord-col">
                <div className="ord-col__header">
                  <div>
                    <div className="ord-col__title">{stage.name}</div>
                    <div className="ord-col__sub">{stage.description}</div>
                  </div>
                  <span className="ord-col__count">{stageOrders.length}</span>
                </div>

                {stageOrders.length === 0 ? (
                  <div
                    style={{
                      padding: '16px 10px',
                      textAlign: 'center',
                      fontSize: 12,
                      color: 'var(--color-ink-muted)',
                      border: '1px dashed var(--color-border-strong)',
                      borderRadius: 12,
                    }}
                  >
                    No orders
                  </div>
                ) : (
                  stageOrders.map((order) => {
                    const custInit = order.customerName
                      .split(' ')
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase();
                    const staff = staffList.find((s) => s.id === order.assignedStaffId);
                    const staffInit = staff
                      ? staff.name
                          .split(' ')
                          .map((w) => w[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()
                      : '--';

                    return (
                      <button
                        key={order.id}
                        type="button"
                        className="ord-card"
                        onClick={() => onSelectOrder(order)}
                      >
                        <div className="ord-card__top">
                          <div className="ord-card__identity">
                            <span className="ord-card__thumb" aria-hidden="true" style={{ overflow: 'hidden' }}>
                              {order.designImage ? (
                                <img
                                  src={order.designImage}
                                  alt=""
                                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                              ) : (
                                custInit
                              )}
                            </span>
                            <div style={{ minWidth: 0 }}>
                              <div className="ord-card__id">
                                {order.id} · {order.billNo}
                              </div>
                              <div className="ord-card__cust">{order.customerName}</div>
                            </div>
                          </div>
                          <span
                            className="ord-card__staff"
                            title={staff ? `Assigned to ${staff.name}` : 'Unassigned'}
                          >
                            {staffInit}
                          </span>
                        </div>

                        <h3 className="ord-card__title">{order.title}</h3>

                        {/* Segmented Stage Bar */}
                        <div className="ord-seg-bar" aria-hidden="true">
                          {stages.map((st, i) => (
                            <span
                              key={st.id}
                              className={`ord-seg-bar__item ${
                                i <= sIdx ? 'ord-seg-bar__item--filled' : ''
                              }`}
                            />
                          ))}
                        </div>

                        <div className="ord-card__meta" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <ProductTypeIcon type={order.productType || 'T-shirt'} size={13} />
                          <span>
                            {order.productType || 'T-shirt'} · Qty {order.totalQty} · Step {sIdx + 1}/{stages.length}
                          </span>
                        </div>

                        <div className="ord-card__badges">
                          <Badge
                            tone={
                              order.priority === 'Urgent'
                                ? 'danger'
                                : order.priority === 'High'
                                ? 'warning'
                                : 'neutral'
                            }
                          >
                            {order.priority}
                          </Badge>
                          <Badge tone="blue">Due {order.dueDate}</Badge>
                        </div>
                      </button>
                    );
                  })
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <Card noPadding>
          {filtered.length === 0 ? (
            <div className="ui-empty">
              <div className="ui-empty__title">No orders found</div>
            </div>
          ) : (
            <div className="ui-table-wrap">
              <table className="ui-table">
                <thead>
                  <tr>
                    <th>Order / Bill No</th>
                    <th>Party & Product</th>
                    <th>Designer / Master</th>
                    <th>Quantity</th>
                    <th>Delivery Date</th>
                    <th>Production Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((order) => (
                    <tr
                      key={order.id}
                      className="ui-table__row--clickable"
                      onClick={() => onSelectOrder(order)}
                    >
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--color-blue-primary)' }}>{order.id}</div>
                        <div style={{ fontSize: 12, color: 'var(--color-ink-muted)' }}>
                          Bill: {order.billNo || '—'}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{order.title}</div>
                        <div style={{ fontSize: 12.5, color: 'var(--color-ink-secondary)' }}>
                          {order.customerName} · {order.productType || 'T-shirt'}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: 12.5 }}>{order.designer || '—'}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--color-ink-muted)' }}>
                          Cut: {order.cuttingMaster || '—'}
                        </div>
                      </td>
                      <td style={{ fontWeight: 600 }}>{order.totalQty}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{order.dueDate}</td>
                      <td style={{ minWidth: 190 }}>
                        <StageProgress stages={stages} currentStageId={order.stageId} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
