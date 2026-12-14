import React, { useState, useEffect } from 'react';
import {
  Check,
  MessageSquare,
  LogOut,
  Package,
  Calendar,
  Search,
  CircleDot,
  CheckCircle2,
} from 'lucide-react';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import './CustomerPortalView.css';

export function CustomerPortalView({ user, orders, stages, onLogout }) {
  // Strictly scope to ONLY this customer's own orders
  const customerOrders = orders.filter((o) => o.customerId === user.customerId);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState(customerOrders[0]?.id || '');

  const [msgOpen, setMsgOpen] = useState(false);
  const [msgText, setMsgText] = useState('');
  const [msgSent, setMsgSent] = useState(false);

  const [spot, setSpot] = useState({ x: '70vw', y: '20vh' });
  const [tilt, setTilt] = useState({ rx: '0deg', ry: '0deg' });

  const filteredOrders = customerOrders.filter((o) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      o.id.toLowerCase().includes(q) ||
      o.title.toLowerCase().includes(q) ||
      o.items.some((i) => i.name.toLowerCase().includes(q))
    );
  });

  const activeOrder =
    filteredOrders.find((o) => o.id === selectedOrderId) ||
    filteredOrders[0] ||
    customerOrders[0] ||
    null;

  useEffect(() => {
    if (activeOrder && activeOrder.id !== selectedOrderId) {
      setSelectedOrderId(activeOrder.id);
    }
  }, [activeOrder, selectedOrderId]);

  const currentIdx = activeOrder
    ? Math.max(
        0,
        stages.findIndex((s) => s.id === activeOrder.stageId)
      )
    : 0;
  const currentStage = stages[currentIdx];
  const percent = Math.round(((currentIdx + 1) / Math.max(1, stages.length)) * 100);

  const handlePointerMove = (e) => {
    setSpot({ x: `${e.clientX}px`, y: `${e.clientY}px` });
  };

  const handleCardMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    setTilt({
      ry: `${((x - 0.5) * 6).toFixed(2)}deg`,
      rx: `${((0.5 - y) * 6).toFixed(2)}deg`,
    });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    setMsgSent(true);
    setMsgText('');
  };

  return (
    <div
      className="cp-root"
      style={{ '--cx': spot.x, '--cy': spot.y }}
      onPointerMove={handlePointerMove}
    >
      {/* Ambient Background */}
      <div className="cp-bg" aria-hidden="true">
        <div className="cp-par">
          <div className="cp-blob cp-b1" />
          <div className="cp-blob cp-b2" />
          <div className="cp-blob cp-b3" />
          <div className="cp-rings">
            <i />
            <i />
            <i />
          </div>
        </div>
        <div className="cp-par">
          <img className="cp-wm" src="/brand/athelitpro-mark.png?v=2" alt="" />
        </div>
        <div className="cp-dots" />
        <div className="cp-spot" />
      </div>

      <div className="cp-wrap">
        {/* Header */}
        <header className="cp-header cp-rv">
          <div className="cp-brand">
            <img className="cp-brand__mk" src="/brand/athelitpro-mark.png?v=2" alt="AthleitPRO" />
            <span className="cp-brand__div" aria-hidden="true" />
            <img className="cp-brand__wd" src="/brand/athelitpro-wordmark.png" alt="AthleitPRO" />
          </div>

          <div className="cp-header__actions">
            {activeOrder && <span className="cp-pill">Order {activeOrder.id}</span>}
            {onLogout && (
              <button type="button" className="cp-pill" onClick={onLogout}>
                <LogOut size={14} />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </header>

        {/* Multiple Order Selector */}
        <section className="cp-orders-bar cp-rv" style={{ '--i': 1 }}>
          <div className="cp-orders-bar__top">
            <span className="cp-orders-bar__label">
              {user.customerName} · {customerOrders.length}{' '}
              {customerOrders.length === 1 ? 'Order' : 'Orders'}
            </span>
            {customerOrders.length > 1 && (
              <div style={{ width: 220 }}>
                <Input
                  id="portal-order-search"
                  size="sm"
                  icon={Search}
                  placeholder="Search your orders..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="cp-order-tabs" role="tablist" aria-label="Your Orders">
            {filteredOrders.map((ord) => {
              const stg = stages.find((s) => s.id === ord.stageId);
              const isSelected = activeOrder?.id === ord.id;
              return (
                <button
                  key={ord.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`cp-order-tab ${isSelected ? 'cp-order-tab--active' : ''}`}
                  onClick={() => setSelectedOrderId(ord.id)}
                >
                  <span className="cp-order-tab__id">{ord.id}</span>
                  <span className="cp-order-tab__title">{ord.title}</span>
                  <span className="cp-order-tab__meta">
                    {stg?.name || 'In Progress'} · Due {ord.dueDate}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {activeOrder ? (
          <>
            {/* Hero */}
            <section className="cp-hero">
              <div className="cp-eyebrow cp-rv" style={{ '--i': 2 }}>
                <i />
                LIVE ORDER STATUS
              </div>
              <h1 className="cp-rv" style={{ '--i': 3 }}>
                Your order is in <span className="cp-grad">{currentStage?.name || 'production'}.</span>
              </h1>
              <p className="cp-hero__sub cp-rv" style={{ '--i': 4 }}>
                {activeOrder.customerNote ||
                  `Your order ${activeOrder.id} is currently in the ${currentStage?.name} stage.`}
              </p>

              <div className="cp-order-specs cp-rv" style={{ '--i': 4 }}>
                <span className="cp-spec-chip">
                  <Package size={14} color="var(--cp-blue)" />
                  Quantity: {activeOrder.totalQty.toLocaleString()} (
                  {activeOrder.items.map((i) => i.name).join(', ')})
                </span>
                <span className="cp-spec-chip">
                  <Calendar size={14} color="var(--cp-blue)" />
                  Target Delivery: {activeOrder.dueDate}
                </span>
              </div>
            </section>

            {/* Timeline Panel */}
            <main className="cp-panel cp-rv" style={{ '--i': 5 }}>
              <ol className="cp-tl">
                {stages.map((stage, idx) => {
                  const isDone = idx < currentIdx;
                  const isLive = idx === currentIdx;
                  const isNext = idx === currentIdx + 1;
                  const stateClass = isDone ? 'done' : isLive ? 'live' : 'next';

                  return (
                    <li key={stage.id} className={`cp-step ${stateClass}`}>
                      <div className="cp-node" aria-hidden="true">
                        {isDone ? (
                          <Check size={20} />
                        ) : isLive ? (
                          <CircleDot size={20} />
                        ) : (
                          <span style={{ fontSize: 13, fontWeight: 700 }}>{idx + 1}</span>
                        )}
                      </div>

                      {isLive ? (
                        <div
                          className="cp-live-card"
                          style={{ '--rx': tilt.rx, '--ry': tilt.ry }}
                          onPointerMove={handleCardMove}
                          onPointerLeave={() => setTilt({ rx: '0deg', ry: '0deg' })}
                        >
                          <h3>
                            {stage.name} <em>In progress · {percent}%</em>
                          </h3>
                          <div className="cp-step__desc">
                            {stage.description || `Your order is currently in ${stage.name}.`}
                          </div>
                          <div
                            className="cp-bar"
                            role="progressbar"
                            aria-valuenow={percent}
                            aria-valuemin={0}
                            aria-valuemax={100}
                          >
                            <span style={{ width: `${percent}%` }} />
                          </div>
                        </div>
                      ) : (
                        <div>
                          <h3>
                            {stage.name}
                            {isDone && <em className="ok">Done</em>}
                            {isNext && <em className="wait">Up next</em>}
                          </h3>
                          <div className="cp-step__desc">
                            {stage.description ||
                              (isDone ? 'Completed' : 'Scheduled in production pipeline')}
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </main>

            {/* Footer Callout */}
            <div className="cp-foot cp-rv" style={{ '--i': 6 }}>
              <div>
                <span>Questions about {activeOrder.id}?</span>
                <b>We are happy to help.</b>
              </div>
              <button
                className="cp-btn"
                type="button"
                onClick={() => {
                  setMsgSent(false);
                  setMsgOpen(true);
                }}
              >
                <MessageSquare size={17} />
                <span>Message us</span>
              </button>
            </div>
          </>
        ) : (
          <div className="cp-panel cp-rv" style={{ marginTop: 28, textAlign: 'center' }}>
            <h3 style={{ margin: 0 }}>No orders found</h3>
            <p style={{ color: 'var(--cp-mut)', marginTop: 6 }}>
              No orders match your current search.
            </p>
          </div>
        )}

        <div className="cp-legal cp-rv" style={{ '--i': 7 }}>
          <img src="/brand/athelitpro-wordmark.png" alt="AthleitPRO" />
          <small>ORDER TRACKING · BE FEARLESS</small>
        </div>
      </div>

      <Modal
        open={msgOpen}
        onClose={() => setMsgOpen(false)}
        title={`Message Factory Team — ${activeOrder?.id || ''}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setMsgOpen(false)}>
              Close
            </Button>
            {!msgSent && (
              <Button variant="primary" onClick={handleSendMessage}>
                Send Message
              </Button>
            )}
          </>
        }
      >
        {msgSent ? (
          <div className="ui-alert ui-alert--success">
            <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <strong>Message queued (Demo)</strong>
              <p style={{ margin: '4px 0 0' }}>
                Your inquiry regarding <strong>{activeOrder?.id}</strong> has been logged for our
                production coordinator.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSendMessage} className="crm-stack" style={{ gap: 12 }}>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--color-ink-secondary)' }}>
              Send a note about delivery timing or sizing for <strong>{activeOrder?.title}</strong>.
            </p>
            <textarea
              className="ui-input ui-textarea"
              placeholder="Write your message here..."
              value={msgText}
              onChange={(e) => setMsgText(e.target.value)}
            />
          </form>
        )}
      </Modal>
    </div>
  );
}
