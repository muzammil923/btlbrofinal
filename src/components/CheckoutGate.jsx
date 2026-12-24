import React from 'react';
import { ArrowLeft, ArrowRight, LockKeyhole } from 'lucide-react';

export default function CheckoutGate({ status, action = 'continue to checkout', onRetry }) {
  const loading = status === 'checking';
  const staff = status === 'staff';
  const empty = status === 'empty';
  const unavailable = status === 'unavailable';
  const title = loading ? 'Checking your account' : staff ? 'Switch to a customer account' : empty ? 'Choose a marketing location' : unavailable ? 'We couldn’t check your session' : 'Sign in to continue';
  const description = loading ? 'We’re getting your checkout ready.' : staff
    ? 'You’re signed in to a BTLbro staff account. Use a customer account to book or customize a campaign.'
    : empty ? 'Select at least one marketing location in the Marketing Tool to start your booking.'
    : unavailable ? 'Your selections are saved. Try checking your session again.'
    : status === 'expired' ? 'Your session expired. Sign in again to resume with your selections.'
    : `Sign in or create a customer account to ${action}. Your selections will be here when you continue.`;
  return (
    <main className="btl-checkout-gate" aria-busy={loading || undefined}>
      <div className="btl-page-container">
        <div className="btl-checkout-gate-card">
          <span className="btl-checkout-gate-icon"><LockKeyhole aria-hidden="true" size={22} /></span>
          <p className="btl-checkout-gate-label">BTLbro · Campaign booking</p>
          <h1>{title}</h1>
          <p className="btl-checkout-gate-copy" role={loading ? 'status' : undefined}>{description}</p>
          <div className="btl-checkout-gate-actions">
            {!loading && !empty && <button type="button" onClick={unavailable ? onRetry : () => window.dispatchEvent(new Event('btl-request-auth'))}>
              {staff ? 'Use a customer account' : unavailable ? 'Try again' : 'Sign in or register'} <ArrowRight size={17} aria-hidden="true" />
            </button>}
            <a href="/"><ArrowLeft size={17} aria-hidden="true" /> Back to the Marketing Tool</a>
          </div>
        </div>
      </div>
    </main>
  );
}
