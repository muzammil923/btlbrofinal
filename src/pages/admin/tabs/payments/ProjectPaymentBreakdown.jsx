import React from 'react';
import AccountingLedger from './AccountingLedger.jsx';

export default function ProjectPaymentBreakdown({ projectId, onRecord, refreshKey = 0 }) {
  if (!projectId) return null;
  return (
    <div style={{ marginTop: 16 }}>
      <AccountingLedger projectId={projectId} embedded refreshKey={refreshKey} onRecord={onRecord} />
    </div>
  );
}
