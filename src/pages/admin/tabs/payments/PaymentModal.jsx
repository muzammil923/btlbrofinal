import React from 'react';
import { X } from 'lucide-react';
import PaymentsTab from '../PaymentsTab.jsx';
import { styles as s } from './ui.js';

export default function PaymentModal({ project, onClose, onSaved }) {
  if (!project) {
    return (
      <div className="btl-payment-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
        <div className="btl-payment-modal-card" style={{ maxWidth: 420 }}>
          <div className="btl-payment-modal-head">
            <strong>Select a project first</strong>
            <button onClick={onClose} style={s.ghostBtn} aria-label="Close"><X size={15} /></button>
          </div>
          <div style={s.empty}>Choose a project from the filter above, then record the payment.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="btl-payment-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div className="btl-payment-modal-card">
        <div className="btl-payment-modal-head">
          <div>
            <strong style={{ display: 'block', fontSize: 14 }}>Record project payment</strong>
            <span style={{ fontSize: 11.5, color: '#858585' }}>{project.name}</span>
          </div>
          <button onClick={onClose} style={s.ghostBtn} aria-label="Close"><X size={15} /></button>
        </div>
        <div className="btl-payment-modal-body">
          <PaymentsTab
            embedded
            projectContext={{ project_id: project.id, project_name: project.name }}
            onSent={onSaved}
          />
        </div>
      </div>
    </div>
  );
}
