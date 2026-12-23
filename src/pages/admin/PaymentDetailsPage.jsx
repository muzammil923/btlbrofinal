import React, { useEffect } from 'react';
import AccountingLedger from './tabs/payments/AccountingLedger.jsx';
import { getStaff } from './api.js';

export default function PaymentDetailsPage() {
  const staff = getStaff();
  const projectId = new URLSearchParams(window.location.search).get('project_id');

  useEffect(() => {
    if (!staff) window.location.replace('/login');
  }, [staff]);

  if (!staff) return null;
  return <AccountingLedger projectId={projectId} standalone showRecord={false} />;
}
