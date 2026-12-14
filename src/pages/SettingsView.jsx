import React, { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';

export function SettingsView({
  user,
  factorySettings,
  onUpdateFactorySettings,
  onResetDemo,
}) {
  const isAdmin = user?.role === 'admin';

  const [factoryName, setFactoryName] = useState(factorySettings.factoryName);
  const [unitCode, setUnitCode] = useState(factorySettings.unitCode);
  const [dailyCapacity, setDailyCapacity] = useState(String(factorySettings.dailyCapacityUnits));
  const [leadDays, setLeadDays] = useState(String(factorySettings.defaultLeadTimeDays));
  const [savedMsg, setSavedMsg] = useState('');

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
      )}
    </div>
  );
}
