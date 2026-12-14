import React from 'react';
import { ChevronRight, AlertTriangle } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { StageProgress } from '../components/ui/StageProgress';

export function ProductionView({
  orders,
  stages,
  searchQuery,
  onSelectOrder,
  onMoveStage,
}) {
  const filtered = orders.filter((o) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      o.id.toLowerCase().includes(q) ||
      o.title.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q)
    );
  });

  return (
    <div className="crm-stack">
      <div className="production-board">
        {stages.map((stage, idx) => {
          const stageOrders = filtered.filter((o) => o.stageId === stage.id);
          const nextStage = stages[idx + 1];

          return (
            <div key={stage.id} className="stage-column">
              <div className="stage-column__header">
                <div className="stage-column__title">
                  <span className="stage-column__index">{idx + 1}</span>
                  <span>{stage.name}</span>
                </div>
                <Badge tone={stageOrders.length > 0 ? 'blue' : 'neutral'}>
                  {stageOrders.length}
                </Badge>
              </div>

              <div className="stage-column__body">
                {stageOrders.length === 0 ? (
                  <div
                    style={{
                      padding: '20px 12px',
                      textAlign: 'center',
                      fontSize: 12.5,
                      color: 'var(--color-ink-muted)',
                      border: '1px dashed var(--color-border-strong)',
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    No orders in {stage.name}
                  </div>
                ) : (
                  stageOrders.map((order) => (
                    <div key={order.id} className="prod-card">
                      <div className="prod-card__head">
                        <span className="prod-card__id">
                          {order.id} · {order.billNo || '—'}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          {order.attentionFlag && (
                            <AlertTriangle size={14} color="#b45309" title={order.attentionReason} />
                          )}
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
                        </div>
                      </div>

                      <h3 className="prod-card__title">{order.title}</h3>

                      <div className="prod-card__meta">
                        <span>
                          {order.customerName} · {order.productType || 'T-shirt'}
                        </span>
                        <span>
                          Qty: {order.totalQty} · Due {order.dueDate}
                        </span>
                      </div>

                      <StageProgress stages={stages} currentStageId={order.stageId} compact />

                      <div className="prod-card__actions">
                        <Button variant="ghost" size="sm" onClick={() => onSelectOrder(order)}>
                          Details
                        </Button>
                        {nextStage ? (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => onMoveStage(order.id, nextStage.id)}
                          >
                            <span>To {nextStage.name}</span>
                            <ChevronRight size={14} />
                          </Button>
                        ) : (
                          <Badge tone="success">Final Stage</Badge>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
