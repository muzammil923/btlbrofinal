import React from 'react';
import AccountingLedger from './AccountingLedger.jsx';

export default function ProjectPaymentsView({ projects, onNavigate }) {
  return <AccountingLedger projects={projects} onNavigate={onNavigate} embedded />;
}
