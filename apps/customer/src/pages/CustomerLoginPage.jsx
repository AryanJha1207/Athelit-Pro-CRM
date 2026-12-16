import React, { useState } from 'react';
import { Phone, KeyRound, ArrowRight, Zap, AlertCircle } from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

/**
 * Customer Portal Login (Frontend Mock — Prepared for Mobile OTP Auth).
 * Firebase Phone Auth (OTP) will replace the simulated OTP step during backend integration.
 */
export function CustomerLoginPage({ customers = [], onLogin }) {
  const [mobile, setMobile] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [error, setError] = useState('');

  const normalizeDigits = (val) => String(val || '').replace(/\D/g, '').slice(-10);

  const handleRequestOtp = (e) => {
    e.preventDefault();
    setError('');
    const digits = normalizeDigits(mobile);
    if (digits.length < 10) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    const matched = customers.find((c) => normalizeDigits(c.phone) === digits);
    if (!matched) {
      setError('No customer account found for this mobile number in demo data.');
      return;
    }
    setOtpSent(true);
    setOtpCode('123456');
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    setError('');
    const digits = normalizeDigits(mobile);
    const matched = customers.find((c) => normalizeDigits(c.phone) === digits);
    if (!matched) {
      setError('Customer account not found.');
      return;
    }
    if (otpCode.trim() !== '123456') {
      setError('Invalid demo OTP. Enter 123456.');
      return;
    }
    onLogin({
      role: 'customer',
      name: matched.contactPerson,
      phone: matched.phone,
      customerId: matched.id,
      customerName: matched.name,
    });
  };

  const handleDemoCustomer = (customer) => {
    onLogin({
      role: 'customer',
      name: customer.contactPerson,
      phone: customer.phone,
      customerId: customer.id,
      customerName: customer.name,
    });
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--color-bg-page)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 440,
          background: 'var(--color-bg-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 24,
          padding: 28,
          boxShadow: 'var(--shadow-elevated)',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <BrandLogo variant="horizontal" size="sm" />
          <h1 style={{ margin: '8px 0 0', fontSize: 22, fontWeight: 800, color: 'var(--color-ink-primary)' }}>
            Customer Order Portal
          </h1>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--color-ink-muted)' }}>
            Track your live production progress using your registered mobile number.
          </p>
        </div>

        {error && (
          <div className="ui-alert ui-alert--error" role="alert">
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {!otpSent ? (
          <form onSubmit={handleRequestOtp} className="crm-stack" style={{ gap: 14 }}>
            <Input
              id="cp-mobile"
              type="tel"
              label="Registered Mobile Number"
              icon={Phone}
              placeholder="+91 98204 11290"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
            />
            <Button type="submit" variant="primary" size="lg" fullWidth>
              <span>Send OTP (Demo)</span>
              <ArrowRight size={16} />
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="crm-stack" style={{ gap: 14 }}>
            <div className="ui-alert ui-alert--info">
              <span>Demo OTP sent to <strong>{mobile}</strong>. Use code <strong>123456</strong>.</span>
            </div>
            <Input
              id="cp-otp"
              type="text"
              label="6-Digit OTP"
              icon={KeyRound}
              placeholder="123456"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
            />
            <div style={{ display: 'flex', gap: 10 }}>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setOtpSent(false);
                  setOtpCode('');
                }}
              >
                Change Number
              </Button>
              <Button type="submit" variant="primary" fullWidth>
                <span>Verify &amp; View Orders</span>
              </Button>
            </div>
          </form>
        )}

        <div
          style={{
            paddingTop: 16,
            borderTop: '1px solid var(--color-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 12,
              color: 'var(--color-ink-muted)',
              fontWeight: 600,
            }}
          >
            <span>Quick Demo Access</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--color-blue-primary)' }}>
              <Zap size={12} /> One-click
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {customers.map((c) => (
              <Button
                key={c.id}
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => handleDemoCustomer(c)}
              >
                {c.name}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
