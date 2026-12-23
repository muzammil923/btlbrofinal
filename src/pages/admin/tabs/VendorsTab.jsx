import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Truck, Plus, Trash2, Pencil, X, Check, AlertTriangle, Ban,
  IndianRupee, Search, ChevronDown, ChevronRight, ExternalLink,
} from 'lucide-react';
import {
  getVendors, createVendor, updateVendor, getCategories,
  createVendorService, updateVendorService, deleteVendorService,
  getMoneyFor, sendUpiPayment, uploadImage,
} from '../api.js';
import { useGlobalSearch } from '../useGlobalSearch.js';
import { useFeedback } from '../components/Feedback.jsx';

// Vendors â€” the supplier directory.
//
// This tab deliberately holds NO money actions. Committing money to a supplier
// is a Purchase Order, and paying an invoice is a bill: both of those live on
// the Accounts tab, where the ledger is. What stays here is the setup that
// makes those possible â€” who the supplier is, how we pay them, and what they
// sell at what rate.
//
// The service catalogue is the important part. A vendor usually offers several
// things at several prices, and a PO line is priced from this list on the
// server, so the rate can never be typed in (or tampered with) at PO time.

// The server sends lead { id, name } and falls back to "Lead #N" when the lead
// has no name yet, so only show the id when it adds information.
const inr = (n) => `â‚¹${(Number(n) || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

const fmtDT = (iso) => {
  if (!iso) return 'â€”';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? 'â€”'
    : d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const listingValues = (value) => {
  const rows = Array.isArray(value) ? value : String(value == null ? '' : value).split(/[\n,]/);
  return rows.map((row) => String(row).trim()).filter(Boolean);
};

const editableListing = (value) => {
  const rows = Array.isArray(value) ? value : String(value == null ? '' : value).split(/[\n,]/);
  return rows.length ? rows.map((row) => String(row)) : [''];
};

const blankService = { name: '', unit: 'unit', rate: '' };
const blankVendor = {
  name: '', business_name: '', email: '', phone: '', city: '', designation: '',
  upi_id: '', upi_name: '', bank_name: '', account_holder: '', account_number: '', ifsc_code: '',
  services_listing: [''], category_id: '', category: '',
};

function Tile({ label, value, hint }) {
  return (
    <div style={s.tile}>
      <div style={s.tileLabel}>{label}</div>
      <div style={s.tileValue}>{value}</div>
      {hint && <div style={s.tileHint}>{hint}</div>}
    </div>
  );
}

/** One row in a vendor's price list. Doubles as the add form. */
function ServiceRow({ vendorId, service, onSaved, onRemoved }) {
  const [editing, setEditing] = useState(!service);
  const [draft, setDraft] = useState(
    service ? { name: service.name, unit: service.unit || 'unit', rate: String(service.rate ?? '') } : { ...blankService },
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function save() {
    setError('');
    if (!draft.name.trim()) return setError('Give the service a name');
    if (!(Number(draft.rate) > 0)) return setError('Enter a rate greater than zero');
    setBusy(true);
    try {
      const payload = { name: draft.name.trim(), unit: draft.unit.trim() || 'unit', rate: Number(draft.rate) };
      const res = service
        ? await updateVendorService(vendorId, service.id, payload)
        : await createVendorService(vendorId, payload);
      onSaved();
      if (!service) { setDraft({ ...blankService }); setEditing(true); }
      else setEditing(false);
      return res;
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    setError('');
    try {
      await deleteVendorService(vendorId, service.id);
      onRemoved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!editing) {
    return (
      <tr style={s.tr}>
        <td style={s.td}>{service.name}</td>
        <td style={s.td}>{service.unit || 'unit'}</td>
        <td style={s.tdRight}>{inr(service.rate)}</td>
        <td style={s.tdRight}>
          <div style={s.rowActions}>
            <button style={s.smallGhost} onClick={() => { setDraft({ name: service.name, unit: service.unit || 'unit', rate: String(service.rate ?? '') }); setEditing(true); }}>
              <Pencil size={11} /> Edit
            </button>
            <button
              style={s.smallGhost}
              onClick={remove}
              disabled={busy}
              title="Retire this service. Existing purchase orders keep their quoted rate."
            >
              <Trash2 size={11} /> Remove
            </button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr style={s.tr}>
      <td style={s.td}>
        <input
          autoFocus
          style={s.input}
          placeholder="Standee 2x4 ft"
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
      </td>
      <td style={s.td}>
        <input
          style={{ ...s.input, width: 90 }}
          placeholder="unit"
          value={draft.unit}
          onChange={(e) => setDraft({ ...draft, unit: e.target.value })}
        />
      </td>
      <td style={s.tdRight}>
        <input
          style={{ ...s.input, width: 100, textAlign: 'right' }}
          inputMode="decimal"
          placeholder="0.00"
          value={draft.rate}
          onChange={(e) => setDraft({ ...draft, rate: e.target.value })}
        />
      </td>
      <td style={s.tdRight}>
        <div style={s.rowActions}>
          <button style={s.smallBtn} onClick={save} disabled={busy}><Check size={11} /> Save</button>
          {service && <button style={s.smallGhost} onClick={() => setEditing(false)} disabled={busy}><X size={11} /></button>}
          {error && <span style={s.errInline}>{error}</span>}
        </div>
      </td>
    </tr>
  );
}

export default function VendorsTab({ onNavigate }) {
  const search = useGlobalSearch();
  const [vendors, setVendors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast: showToast } = useFeedback();
  const setError = useCallback((message) => {
    if (message) showToast(String(message), { tone: 'danger', duration: 6000 });
  }, [showToast]);
  const [showRegister, setShowRegister] = useState(false);
  const [registerStep, setRegisterStep] = useState(0);
  const [draft, setDraft] = useState({ ...blankVendor });
  const [selectedId, setSelectedId] = useState(null);

  const flash = useCallback((msg) => { if (msg) showToast(String(msg), { tone: 'ok' }); }, [showToast]);
  const refresh = useCallback(async () => {
    try { const res = await getVendors(); setVendors(res.vendors || []); } catch (err) { setError(err.message); }
  }, []);
  const load = useCallback(async () => { setLoading(true); try { await refresh(); } finally { setLoading(false); } }, [refresh]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { (async () => { try { const res = await getCategories('vendor'); setCategories((res.categories || []).filter((row) => row.status !== 'inactive')); } catch {} })(); }, []);

  const selectedVendor = useMemo(() => vendors.find((v) => v.id === selectedId) || null, [vendors, selectedId]);
  function openRegister() { setDraft({ ...blankVendor, services_listing: [''] }); setRegisterStep(0); setError(''); setShowRegister(true); }
  function closeRegister() { if (saving) return; setShowRegister(false); setRegisterStep(0); setError(''); }
  function validateStep(step) {
    if (step === 0 && (!draft.name.trim() || !draft.email.trim())) { setError('Contact person and email are required'); return false; }
    setError(''); return true;
  }
  async function addVendor(e) {
    e.preventDefault();
    if (!validateStep(0)) { setRegisterStep(0); return; }
    setError(''); setSaving(true);
    try {
      await createVendor({ ...draft, services_listing: listingValues(draft.services_listing) });
      setDraft({ ...blankVendor, services_listing: [''] }); setShowRegister(false); setRegisterStep(0);
      flash('Vendor registered'); await load();
    } catch (err) { setError(err.message); } finally { setSaving(false); }
  }
  async function toggleActive(v) {
    setError('');
    try { await updateVendor(v.id, { is_active: !v.is_active }); flash(v.is_active ? `${v.name} deactivated` : `${v.name} reactivated`); await load(); }
    catch (err) { setError(err.message); }
  }

  const term = search.trim().toLowerCase();
  const visible = useMemo(() => vendors.filter((v) => {
    if (!term) return true;
    return [v.name, v.business_name, v.email, v.phone, v.city, v.category, v.designation, ...listingValues(v.services_listing), v.upi_id, v.bank_name]
      .filter(Boolean).some((x) => String(x).toLowerCase().includes(term));
  }), [vendors, term]);
  const steps = ['Business Information', 'Bank Account Details or UPI', 'Services & Listing'];

  return (
    <div style={s.page}>
      <div style={s.pageHeader}>
        <div><p style={s.pageSub}>Supplier directory, payment details and service price lists</p></div>
        <div style={s.headerActions}><button style={s.primaryBtn} onClick={openRegister}><Plus size={13} /> Register vendor</button></div>
      </div>
      {loading ? <div style={s.empty}>Loading vendors…</div> : visible.length === 0 ? (
        <div style={s.empty}>
          <Truck size={26} color="#D4D4D4" />
          <div style={s.emptyTitle}>{vendors.length === 0 ? 'No vendors yet' : 'No vendors match your search'}</div>
          <div style={s.emptyHint}>{vendors.length === 0 ? 'Register your first supplier to get started.' : 'Try a different name, email or category.'}</div>
        </div>
      ) : (
        <div style={s.cardGrid}>
          {visible.map((v) => {
            const live = (v.services || []).filter((x) => x.is_active !== false);
            const inactive = v.is_active === false;
            return (
              <button key={v.id} type="button" style={{ ...s.vendorCard, opacity: inactive ? 0.72 : 1 }} onClick={() => { setError(''); setSelectedId(v.id); }}>
                <div style={s.vendorCardTop}>
                  <div style={{ minWidth: 0 }}>
                    <div style={s.vendorName}>{v.business_name || v.name}</div>
                    <div style={s.vendorMeta}>{v.name}{v.designation ? ` · ${v.designation}` : ''}</div>
                  </div>
                  <span style={inactive ? s.badgeOff : s.badgeOn}>{inactive ? 'Inactive' : 'Active'}</span>
                </div>
                <div style={s.vendorInfo}>
                  {v.category && <div style={s.vendorInfoRow}><span style={s.vendorInfoLabel}>Category</span><span>{v.category}</span></div>}
                  {v.city && <div style={s.vendorInfoRow}><span style={s.vendorInfoLabel}>City</span><span>{v.city}</span></div>}
                  <div style={s.vendorInfoRow}><span style={s.vendorInfoLabel}>Services</span><span>{live.length || listingValues(v.services_listing).length || 0}</span></div>
                  <div style={s.vendorInfoRow}><span style={s.vendorInfoLabel}>Payment</span><span style={v.upi_id || v.account_number ? undefined : s.warn}>{v.upi_id ? 'UPI' : v.account_number ? 'Bank' : 'Missing'}</span></div>
                </div>
                <div style={s.vendorCardFoot}><span>{v.email || v.phone || '—'}</span><span style={s.cardOpen}>Open</span></div>
              </button>
            );
          })}
        </div>
      )}

      {showRegister && (
        <div style={s.overlay} onClick={closeRegister}>
          <div style={s.modal} onClick={(e) => e.stopPropagation()}>
            <div style={s.modalHead}>
              <div><div style={s.modalTitle}>Register Vendor</div><div style={s.modalSub}>Step {registerStep + 1} of 3 · {steps[registerStep]}</div></div>
              <button type="button" style={s.iconBtn} onClick={closeRegister} aria-label="Close"><X size={16} /></button>
            </div>
            <div style={s.stepper}>
              {steps.map((label, i) => (
                <div key={label} style={s.stepItem}>
                  <div style={{ ...s.stepDot, ...(i <= registerStep ? s.stepDotActive : {}) }}>{i + 1}</div>
                  <div style={{ ...s.stepLabel, ...(i === registerStep ? s.stepLabelActive : {}) }}>{label}</div>
                </div>
              ))}
            </div>
            <form onSubmit={addVendor}>
              <div style={s.modalBody}>
                {registerStep === 0 && (
                  <div style={s.grid2}>
                    <label style={s.field}>Business name<input style={s.input} value={draft.business_name} onChange={(e) => setDraft({ ...draft, business_name: e.target.value })} /></label>
                    <label style={s.field}>Contact person *<input style={s.input} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
                    <label style={s.field}>Email *<input style={s.input} type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} /></label>
                    <label style={s.field}>Phone<input style={s.input} value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} /></label>
                    <label style={s.field}>City<input style={s.input} value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} /></label>
                    <label style={s.field}>Designation<input style={s.input} value={draft.designation} onChange={(e) => setDraft({ ...draft, designation: e.target.value })} /></label>
                    <label style={s.field}>Category<select style={s.input} value={draft.category_id} onChange={(e) => { const id = e.target.value; const row = categories.find((c) => String(c.id) === String(id)); setDraft({ ...draft, category_id: id, category: row ? row.name : '' }); }}><option value="">No category</option>{categories.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}</select></label>
                  </div>
                )}
                {registerStep === 1 && (
                  <div style={s.grid2}>
                    <label style={s.field}>UPI ID<input style={s.input} placeholder="name@bank" value={draft.upi_id} onChange={(e) => setDraft({ ...draft, upi_id: e.target.value })} /></label>
                    <label style={s.field}>UPI payee name<input style={s.input} value={draft.upi_name} onChange={(e) => setDraft({ ...draft, upi_name: e.target.value })} /></label>
                    <label style={s.field}>Bank name<input style={s.input} value={draft.bank_name} onChange={(e) => setDraft({ ...draft, bank_name: e.target.value })} /></label>
                    <label style={s.field}>Account holder<input style={s.input} value={draft.account_holder} onChange={(e) => setDraft({ ...draft, account_holder: e.target.value })} /></label>
                    <label style={s.field}>Account number<input style={s.input} value={draft.account_number} onChange={(e) => setDraft({ ...draft, account_number: e.target.value })} /></label>
                    <label style={s.field}>IFSC code<input style={s.input} value={draft.ifsc_code} onChange={(e) => setDraft({ ...draft, ifsc_code: e.target.value.toUpperCase() })} /></label>
                  </div>
                )}
                {registerStep === 2 && (
                  <div>
                    <div style={s.sectionHead}>Services &amp; Listing</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {editableListing(draft.services_listing).map((value, index) => (
                        <div key={index} style={s.serviceLine}>
                          <input style={{ ...s.input, flex: 1 }} placeholder="Printing, fabrication, LED screens…" value={value} onChange={(e) => { const rows = editableListing(draft.services_listing); rows[index] = e.target.value; setDraft({ ...draft, services_listing: rows }); }} />
                          {editableListing(draft.services_listing).length > 1 && <button type="button" style={s.smallGhost} onClick={() => setDraft({ ...draft, services_listing: editableListing(draft.services_listing).filter((_, i) => i !== index) })}><X size={11} /> Remove</button>}
                        </div>
                      ))}
                      <button type="button" style={{ ...s.smallGhost, alignSelf: 'flex-start' }} onClick={() => setDraft({ ...draft, services_listing: [...editableListing(draft.services_listing), ''] })}><Plus size={11} /> Add another service</button>
                    </div>
                    <p style={s.formHint}>Add as many services as needed. You can add detailed price-list items after registration.</p>
                  </div>
                )}
              </div>
              <div style={s.modalFoot}>
                <div>{registerStep > 0 && <button type="button" style={s.ghostBtn} onClick={() => setRegisterStep((x) => x - 1)}>Back</button>}</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" style={s.ghostBtn} onClick={closeRegister}>Cancel</button>
                  {registerStep < 2 ? <button type="button" style={s.primaryBtn} onClick={() => { if (validateStep(registerStep)) setRegisterStep((x) => x + 1); }}>Next</button> : <button type="submit" style={s.primaryBtn} disabled={saving}>{saving ? 'Saving…' : 'Register Vendor'}</button>}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedVendor && (
        <div style={s.overlay} onClick={() => setSelectedId(null)}>
          <div style={{ ...s.modal, maxWidth: 920 }} onClick={(e) => e.stopPropagation()}>
            <div style={s.modalHead}>
              <div><div style={s.modalTitle}>{selectedVendor.business_name || selectedVendor.name}</div><div style={s.modalSub}>{selectedVendor.name}{selectedVendor.designation ? ` · ${selectedVendor.designation}` : ''}</div></div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={selectedVendor.is_active === false ? s.badgeOff : s.badgeOn}>{selectedVendor.is_active === false ? 'Inactive' : 'Active'}</span>
                <button type="button" style={s.iconBtn} onClick={() => setSelectedId(null)} aria-label="Close"><X size={16} /></button>
              </div>
            </div>
            <div style={s.modalBody}>
              <div style={s.detailGrid}>
                <Detail label="Email" value={selectedVendor.email || '—'} />
                <Detail label="Phone" value={selectedVendor.phone || '—'} />
                <Detail label="City" value={selectedVendor.city || '—'} />
                <Detail label="Category" value={selectedVendor.category || '—'} />
                <Detail label="UPI ID" value={selectedVendor.upi_id || '—'} mono />
                <Detail label="Bank" value={selectedVendor.account_number ? `${selectedVendor.bank_name || 'Bank'} · ${selectedVendor.account_number}${selectedVendor.ifsc_code ? ` · ${selectedVendor.ifsc_code}` : ''}` : '—'} mono />
              </div>
              <div style={{ marginTop: 18 }}>
                <div style={s.catalogueHead}>
                  <div><div style={s.strong}>Price list</div><div style={s.dim}>Purchase orders are priced from these active services.</div></div>
                  <button style={s.smallGhost} onClick={() => toggleActive(selectedVendor)}>{selectedVendor.is_active === false ? 'Reactivate' : <><Ban size={11} /> Deactivate</>}</button>
                </div>
                <table style={s.table}>
                  <thead><tr><th style={s.th}>Service</th><th style={s.th}>Unit</th><th style={s.thRight}>Rate (excl. GST)</th><th style={s.thRight} /></tr></thead>
                  <tbody>
                    {(selectedVendor.services || []).filter((x) => x.is_active !== false).map((svc) => (<ServiceRow key={svc.id} vendorId={selectedVendor.id} service={svc} onSaved={refresh} onRemoved={() => { flash('Service removed'); refresh(); }} />))}
                    <ServiceRow key={`new-${selectedVendor.id}`} vendorId={selectedVendor.id} service={null} onSaved={() => { flash('Service added'); refresh(); }} />
                  </tbody>
                </table>
              </div>
              <VendorPayments vendor={selectedVendor} />
              {onNavigate && <p style={s.footnote}>Committed money lives on <button style={s.smallLink} onClick={() => { setSelectedId(null); onNavigate('accounts'); }}>Accounts</button> — raise a purchase order to commit to a vendor's work, then settle their bill there.</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value, mono }) {
  return (<div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><span style={{ fontSize: 10.5, fontWeight: 700, color: '#858585', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</span><span style={{ fontSize: 12.5, color: '#171717', fontFamily: mono ? 'ui-monospace, monospace' : 'inherit', wordBreak: 'break-word' }}>{value}</span></div>);
}

function VendorPayments({ vendor }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [attachment, setAttachment] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const load = useCallback(async () => { setLoading(true); setErr(''); try { const res = await getMoneyFor('vendor', vendor.id); setData(res); } catch (e) { setErr(e.message); } finally { setLoading(false); } }, [vendor.id]);
  useEffect(() => { load(); }, [load]);
  async function handleUpload(e) { const f = e.target.files?.[0]; if (!f) return; setUploading(true); try { const res = await uploadImage(f); setAttachment(res.url); } catch (er) { setErr(er.message); } finally { setUploading(false); e.target.value = ''; } }
  async function record(e) { e.preventDefault(); if (!vendor.upi_id) return setErr('Vendor has no UPI ID'); if (!amount || Number(amount) <= 0) return setErr('Enter a valid amount'); setSaving(true); setErr(''); try { const fullNote = [note.trim(), attachment ? `Attachment: ${attachment}` : ''].filter(Boolean).join(' · ') || 'Vendor payment'; await sendUpiPayment({ vpa: vendor.upi_id, amount: Number(amount), payee_name: vendor.upi_name || vendor.name, payee_phone: vendor.phone, payee_email: vendor.email, note: fullNote, mode: 'approval', vendor_id: vendor.id }); setAmount(''); setNote(''); setAttachment(''); await load(); } catch (e) { setErr(e.message); } finally { setSaving(false); } }
  const payments = data?.payments || [];
  return (
    <div style={{ marginTop: 18, padding: 14, background: '#FAFAFA', border: '1px solid #EAEAEA', borderRadius: 10 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: '#171717', marginBottom: 8 }}>Vendor payments</div>
      {loading ? <div style={{ fontSize: 12, color: '#858585' }}>Loading payments…</div> : payments.length === 0 ? <div style={{ fontSize: 12, color: '#858585', marginBottom: 8 }}>No payments recorded yet.</div> : (
        <table style={s.table}><thead><tr><th style={s.th}>Date</th><th style={s.th}>Amount</th><th style={s.th}>Status</th><th style={s.th}>Note / Attachment</th></tr></thead><tbody>{payments.map((p) => (<tr key={p.id} style={s.tr}><td style={s.td}>{fmtDT(p.created_at)}</td><td style={s.td}>{inr(p.amount)}</td><td style={s.td}>{p.status}</td><td style={s.td}>{p.note || '—'}</td></tr>))}</tbody></table>
      )}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 8, fontSize: 12, color: '#858585' }}><span>Total paid: {inr(data?.spent || 0)} · Pending: {inr(data?.pending_out || 0)}</span></div>
      <form onSubmit={record} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        <input style={{ ...s.input, width: 120 }} type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <input style={{ ...s.input, flex: 1, minWidth: 160 }} placeholder="Note" value={note} onChange={(e) => setNote(e.target.value)} />
        <label style={s.ghostBtn}>{uploading ? 'Uploading…' : 'Attachment'}<input type="file" style={{ display: 'none' }} onChange={handleUpload} /></label>
        {attachment && <a href={attachment} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: '#2563EB' }}>View file</a>}
        <button type="submit" style={s.primaryBtn} disabled={saving}>{saving ? 'Recording…' : 'Record payment'}</button>
      </form>
      {err && <div style={{ ...s.error, marginTop: 8 }}>{err}</div>}
    </div>
  );
}

const s = {
  page: { display: 'flex', flexDirection: 'column', gap: 16, fontFamily: 'Inter, system-ui, sans-serif', fontSize: 13, color: '#171717' },
  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' },
  pageSub: { margin: '3px 0 0', fontSize: 12.5, color: '#858585' },
  headerActions: { display: 'flex', gap: 8, alignItems: 'center' },
  primaryBtn: { display: 'inline-flex', alignItems: 'center', gap: 6, background: '#FF7518', color: '#fff', border: '1px solid transparent', borderRadius: 8, padding: '8px 14px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer' },
  ghostBtn: { display: 'inline-flex', alignItems: 'center', gap: 6, background: '#fff', color: '#5A5A5A', border: '1px solid #EAEAEA', borderRadius: 8, padding: '8px 14px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer' },
  iconBtn: { background: '#fff', border: '1px solid #EAEAEA', borderRadius: 8, padding: '7px 8px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#5A5A5A' },
  toast: { display: 'flex', alignItems: 'center', gap: 6, background: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0', borderRadius: 8, padding: '9px 12px', fontSize: 12.5, fontWeight: 500 },
  error: { display: 'flex', alignItems: 'center', gap: 6, background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA', borderRadius: 8, padding: '9px 12px', fontSize: 12.5 },
  cardGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 14 },
  vendorCard: { textAlign: 'left', background: '#fff', border: '1px solid #EAEAEA', borderRadius: 12, padding: 16, cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 12, boxShadow: '0 1px 3px rgba(23,23,23,0.04)' },
  vendorCardTop: { display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' },
  vendorName: { fontSize: 14, fontWeight: 700, color: '#171717', lineHeight: 1.3 },
  vendorMeta: { fontSize: 12, color: '#858585', marginTop: 3 },
  vendorInfo: { display: 'flex', flexDirection: 'column', gap: 6, padding: '10px 0', borderTop: '1px solid #F1F1F2', borderBottom: '1px solid #F1F1F2' },
  vendorInfoRow: { display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 12, color: '#5A5A5A' },
  vendorInfoLabel: { color: '#858585' },
  vendorCardFoot: { display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 11.5, color: '#858585' },
  cardOpen: { color: '#FF7518', fontWeight: 600 },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(23,23,23,0.42)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, zIndex: 1200 },
  modal: { width: 'min(760px, calc(100vw - 32px))', maxHeight: '88vh', overflow: 'auto', background: '#fff', borderRadius: 14, border: '1px solid #EAEAEA', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' },
  modalHead: { display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start', padding: '18px 20px', borderBottom: '1px solid #EAEAEA' },
  modalTitle: { fontSize: 18, fontWeight: 700, color: '#171717' },
  modalSub: { fontSize: 12, color: '#858585', marginTop: 4 },
  modalBody: { padding: 20 },
  modalFoot: { display: 'flex', justifyContent: 'space-between', gap: 12, padding: '16px 20px', borderTop: '1px solid #EAEAEA', background: '#fff' },
  stepper: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 10, padding: '16px 20px 0' },
  stepItem: { display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 },
  stepDot: { width: 24, height: 24, borderRadius: '50%', background: '#F1F1F2', color: '#858585', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 },
  stepDotActive: { background: '#FF7518', color: '#fff' },
  stepLabel: { fontSize: 11.5, color: '#858585', fontWeight: 600, lineHeight: 1.3 },
  stepLabelActive: { color: '#171717' },
  grid2: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 14 },
  detailGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 14 },
  field: { display: 'flex', flexDirection: 'column', gap: 5, fontSize: 11.5, color: '#5A5A5A', fontWeight: 600 },
  input: { padding: '8px 10px', border: '1px solid #EAEAEA', borderRadius: 8, fontSize: 12.5, color: '#171717', background: '#fff', fontFamily: 'inherit', fontWeight: 400, outline: 'none' },
  sectionHead: { fontSize: 11, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#858585', margin: '0 0 10px' },
  formHint: { fontSize: 11.5, color: '#858585', margin: '12px 0 0', lineHeight: 1.5 },
  serviceLine: { display: 'flex', gap: 6, alignItems: 'center' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 12.5 },
  th: { textAlign: 'left', padding: '10px 14px', fontSize: 11, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#858585', background: '#F6F6F7', borderBottom: '1px solid #EAEAEA', whiteSpace: 'nowrap' },
  thRight: { textAlign: 'right', padding: '10px 14px', fontSize: 11, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#858585', background: '#F6F6F7', borderBottom: '1px solid #EAEAEA', whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid #F1F1F2' },
  td: { padding: '11px 14px', verticalAlign: 'top' },
  tdRight: { padding: '11px 14px', verticalAlign: 'top', textAlign: 'right', whiteSpace: 'nowrap' },
  strong: { fontWeight: 650, fontSize: 13 },
  dim: { color: '#858585', fontSize: 11.5, marginTop: 2 },
  warn: { color: '#B45309', fontSize: 11, fontWeight: 600 },
  errInline: { color: '#DC2626', fontSize: 10.5 },
  rowActions: { display: 'flex', gap: 6, alignItems: 'center', justifyContent: 'flex-end', flexWrap: 'wrap' },
  smallBtn: { display: 'inline-flex', alignItems: 'center', gap: 4, background: '#FF7518', color: '#fff', border: '1px solid transparent', borderRadius: 6, padding: '5px 10px', fontSize: 11, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' },
  smallGhost: { display: 'inline-flex', alignItems: 'center', gap: 4, background: '#fff', color: '#5A5A5A', border: '1px solid #EAEAEA', borderRadius: 6, padding: '5px 10px', fontSize: 11, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' },
  smallLink: { background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#FF7518', fontSize: 11.5, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 2, fontFamily: 'inherit' },
  badgeOn: { background: '#ECFDF5', color: '#059669', borderRadius: 999, padding: '3px 9px', fontSize: 10.5, fontWeight: 700, border: '1px solid #A7F3D0' },
  badgeOff: { background: '#F5F5F5', color: '#858585', borderRadius: 999, padding: '3px 9px', fontSize: 10.5, fontWeight: 700, border: '1px solid #EAEAEA' },
  catalogueHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, padding: '14px 0 10px' },
  empty: { textAlign: 'center', padding: '48px 20px', color: '#858585', fontSize: 13, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 },
  emptyTitle: { fontSize: 14, fontWeight: 700, color: '#5A5A5A' },
  emptyHint: { fontSize: 12, lineHeight: 1.55, maxWidth: 380 },
  footnote: { fontSize: 11.5, color: '#858585', marginTop: 16, lineHeight: 1.6 },
};
