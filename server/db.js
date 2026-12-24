import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { EventEmitter } from 'node:events';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, 'data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const defaultData = {
  integration: {
    id: 1,
    drive_url: null,
    folder_id: null,
    access_token: null,
    refresh_token: null,
    token_expiry: null,
    is_connected: false,
    auto_sync_enabled: false,
    sync_frequency: '15',
    last_sync_at: null,
    last_sync_status: null,
    last_sync_message: null,
    files_found: 0,
    records_imported: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  files: [],
  records: [],
  sync_history: [],
  sync_errors: [],
  orders: [],
  payments: [],
  payment_audit: [],
  project_team: [],
  leads: [],
  booking_locations: [],
  booking_assignments: [],
  booking_recee: [],
  execution_updates: [],
  proof_of_work: [],
  campaign_reports: [],
  audit_log: [],
  payment_reminders: [],
  companies: [],
  conversations: [],
  team_messages: [],
  departments: [],
  users: [],
  sessions: [],
  // Vendors we pay for work done on a lead or an order (apartments, printing,
  // photography...). There is no vendor login — staff register vendors and
  // raise/settle their bills. Payouts are ordinary `payments` rows with
  // `vendor_id` + `direction: 'out'` set, so vendor money shows up in the same
  // ledger as everything else.
  vendors: [],
  vendor_bills: [],
  // Purchase Orders: a commitment to a vendor for work not yet delivered and
  // not yet payable. A PO carries line items priced from the vendor's own
  // service catalogue (`vendor.services`), and vendor bills are raised against
  // an approved PO rather than out of thin air — that link is what stops the
  // same work being invoiced twice.
  purchase_orders: [],
  // Every payment success/failure is recorded here so the UI has something to
  // show. Delivery adapters (WhatsApp, email) read these rather than sending
  // inline, so adding a channel never touches payment code.
  notifications: [],
  carts: [],
  wishlists: [],
  google_seen: {},
  shop_orders: [],
  products: [],
  site_content: {},
  site_surveys: [],
  projects: [],
  proposals: [],
  project_steps: [],
  project_activity: [],
  project_invoices: [],
  brands: [],
  categories: [],
  brand_stores: [],
  brand_store_imports: [],
  brand_store_history: [],
  vehicles: [],
  deliveries: [],
  delivery_routes: [],
  delivery_stops: [],
  delivery_proofs: [],
  project_client_tracking_links: [],
  client_tracking_access: [],
  settings: {
    per_location_price: 0,
    agency_fee: 10,
    payment: {
      gateway_enabled: false,
      gateway_provider: 'razorpay',
      min_amount: 1,
      // Booking/advance amount charged at checkout. Read by QuickCheckout
      // (was hardcoded to 999) — the single source of truth for the token
      // price a new campaign lead pays to confirm.
      min_booking: 999,
      key_id: '',
      key_secret: '',
      currency: 'INR',
    },
    store: {
      min_order_amount: 0,
      shipping_flat: 0,
      gst_rate: 18,
    },
    telephony: {
      enabled: false,
      provider: 'twilio',
      sid: '',
      token: '',
      from_number: '',
    },
    whatsapp: {
      enabled: false,
      phone_number_id: '',
      access_token: '',
      verify_token: '',
      business_name: 'BTLbro',
    },
    // Where admin UPI money movements are collected into (Payments tab setup).
    upi: {
      collection_vpa: '',
      collection_name: 'BTLbro',
      collection_mcc: '5411',
    },
    delivery: {
      auto_delivered_on_proof: false,
      proof_required_for_delivered: true,
      optimization_provider: 'auto',
    },
    // PayU credentials. `key`/`salt` unlock the collection rail; the
    // `payout_*` fields belong to the separate Payouts product and unlock
    // automatic outbound transfers. Never expose any of this to the browser.
    payu: {
      test_mode: true,
      key: '',
      salt: '',
      payout_merchant_id: '',
      payout_client_id: '',
      payout_client_secret: '',
      payout_token_url: '',
    },
  },
};

const file = path.join(dataDir, 'db.json');
const adapter = new JSONFile(file);
const db = new Low(adapter, defaultData);

function cleanCoordinateNumber(value) {
  if (value == null || value === '' || typeof value === 'boolean') return null;
  const text = String(value).trim();
  if (!text) return null;
  const number = Number(text);
  return Number.isFinite(number) ? number : null;
}

function usableCoordinates(latitude, longitude) {
  const lat = cleanCoordinateNumber(latitude);
  const lng = cleanCoordinateNumber(longitude);
  if (lat == null || lng == null) return null;
  if (lat === 0 && lng === 0) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { latitude: lat, longitude: lng };
}

function coordsFromLocationRecord(record) {
  if (!record) return null;
  const data = record.data || {};
  return usableCoordinates(
    data.latitude ?? data.lat ?? record.latitude,
    data.longitude ?? data.lng ?? record.longitude,
  );
}

function cleanLocationRef(value) {
  if (value == null || value === '') return null;
  const raw = String(value).trim();
  if (raw.startsWith('brand_store:')) return raw;
  const numeric = Number(raw);
  return Number.isFinite(numeric) ? numeric : raw;
}

function normalizeBrandStoreLocationRecord(store) {
  const latitude = cleanCoordinateNumber(store.latitude);
  const longitude = cleanCoordinateNumber(store.longitude);
  const usable = latitude != null && longitude != null && !(latitude === 0 && longitude === 0)
    && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
  const status = ['verified', 'resolved', 'needs_review'].includes(store.location_status)
    ? store.location_status
    : usable ? 'verified' : 'needs_review';
  return {
    ...store,
    latitude: usable ? latitude : null,
    longitude: usable ? longitude : null,
    location_status: usable ? status : 'needs_review',
    location_verified: usable && status !== 'needs_review',
    geocoding_provider: store.geocoding_provider || null,
    geocoding_place_id: store.geocoding_place_id || null,
    geocoding_accuracy: store.geocoding_accuracy || null,
    geocoded_at: store.geocoded_at || null,
    coordinate_source: store.coordinate_source || null,
    updated_by: store.updated_by ?? null,
    updated_by_name: store.updated_by_name || '',
  };
}

// Read or initialize database
await db.read();
if (!db.data) {
  db.data = defaultData;
  await db.write();
}

// Migration: installs created before these keys existed stored a `payment`
// group without them, so the booking amount silently fell back to a hardcoded
// 999 even though Settings had a field for it. Backfill from defaultData so
// the value the admin sees is the value the server charges.
{
  const s = db.data.settings;
  if (s) {
    let changed = false;
    for (const [group, defaults] of Object.entries(defaultData.settings)) {
      if (typeof defaults !== 'object' || defaults === null) continue;
      const cur = s[group] && typeof s[group] === 'object' ? s[group] : {};
      for (const [key, value] of Object.entries(defaults)) {
        if (cur[key] === undefined) { cur[key] = value; changed = true; }
      }
      s[group] = cur;
    }
    if (changed) await db.write();
  }
}

// Migration: ensure project management collections exist for older db.json files.
{
  let changed = false;
  for (const key of ['projects', 'proposals', 'project_steps', 'project_activity', 'project_invoices', 'project_team', 'payment_audit', 'brands', 'categories', 'brand_stores', 'brand_store_imports', 'brand_store_history', 'vehicles', 'deliveries', 'delivery_routes', 'delivery_stops', 'delivery_proofs', 'project_client_tracking_links', 'client_tracking_access']) {
    if (!Array.isArray(db.data[key])) { db.data[key] = []; changed = true; }
  }
  if (changed) await db.write();
}

{
  let changed = false;
  for (const project of db.data.projects || []) {
    if (!Array.isArray(project.printables)) {
      if (project.printables && typeof project.printables === 'object') {
        const legacy = Array.isArray(project.legacy_printables) ? project.legacy_printables : [];
        project.legacy_printables = [...legacy, project.printables];
      }
      project.printables = [];
      changed = true;
      continue;
    }
    const valid = [];
    const legacy = [];
    for (const item of project.printables) {
      const isPrintable = item && typeof item === 'object' && item.file_url && item.category && item.vendor_id != null;
      (isPrintable ? valid : legacy).push(item);
    }
    if (legacy.length) {
      const existing = Array.isArray(project.legacy_printables) ? project.legacy_printables : [];
      project.legacy_printables = [...existing, ...legacy];
      project.printables = valid;
      changed = true;
    }
  }
  if (changed) await db.write();
}

// Migration: client tracking links created before brand scoping stored only
// project_id; resolve and store their brand so one link covers every project.
{
  let changed = false;
  for (const link of db.data.project_client_tracking_links || []) {
    if (link.brand_id === undefined) {
      const project = link.project_id != null ? (db.data.projects || []).find((p) => Number(p.id) === Number(link.project_id)) : null;
      link.brand_id = project?.brand_id != null ? Number(project.brand_id) : null;
      changed = true;
    }
  }
  if (changed) await db.write();
}

{
  let changed = false;
  for (const store of db.data.brand_stores || []) {
    const normalized = normalizeBrandStoreLocationRecord(store);
    if (JSON.stringify(normalized) !== JSON.stringify(store)) {
      Object.assign(store, normalized);
      changed = true;
    }
  }
  if (changed) await db.write();
}

{
  let changed = false;
  for (const stop of db.data.delivery_stops || []) {
    if (stop.latitude_snapshot != null && stop.longitude_snapshot != null) continue;
    if (stop.location_id == null && stop.brand_store_id == null) continue;
    let coords = stop.brand_store_id != null
      ? usableCoordinates(
        (db.data.brand_stores || []).find((store) => store.id === Number(stop.brand_store_id))?.latitude,
        (db.data.brand_stores || []).find((store) => store.id === Number(stop.brand_store_id))?.longitude,
      )
      : null;
    if (!coords) coords = coordsFromLocationRecord((db.data.records || []).find((record) => record.id === Number(stop.location_id)));
    if (!coords) continue;
    if (stop.latitude_snapshot == null || stop.latitude_snapshot === '') stop.latitude_snapshot = coords.latitude;
    if (stop.longitude_snapshot == null || stop.longitude_snapshot === '') stop.longitude_snapshot = coords.longitude;
    changed = true;
  }
  if (changed) await db.write();
}

// Helper functions that mimic SQL operations

// The delivery channel is registered at boot by services/notify.js. db.js
// cannot import it directly (notify.js already imports db.js), so this one-way
// hook keeps the dependency pointing the right way. Until something registers,
// events are stored and simply not delivered — the in-app feed still works.
// Payment states after which no further settlement is expected.
const TERMINAL = new Set(['paid', 'failed', 'cancelled']);

let notificationDispatcher = null;
export function setNotificationDispatcher(fn) {
  notificationDispatcher = typeof fn === 'function' ? fn : null;
}

// Publish/subscribe for payment-row changes, so an open checkout screen can
// watch a reference and advance the instant the row settles (PayU callback,
// staff mark-paid, retargeted amount). Keyed by `reference` — the same
// capability token the public status endpoints accept.
//
// Deliberately lives here rather than a service module: db.js has no relative
// imports, which is what lets the test harness copy it standalone into a temp
// directory. It is also only useful to a browser that is open right now, so a
// missed event costs one fallback poll, never correctness.
const paymentEventBus = new EventEmitter();
// One listener per open checkout tab; a generous cap keeps a burst of stale
// listeners from tripping Node's "possible memory leak" warning.
paymentEventBus.setMaxListeners(200);

function emitPaymentChange(row) {
  if (!row || !row.reference) return;
  paymentEventBus.emit('change', row);
}

/** Watch one reference. Returns an unsubscribe function callers must invoke. */
export function subscribePayment(reference, listener) {
  const key = String(reference || '');
  if (!key) return () => {};
  const handler = (row) => {
    if (row.reference === key) listener(row);
  };
  paymentEventBus.on('change', handler);
  return () => paymentEventBus.off('change', handler);
}

/** A collection request was raised. Distinct from a settlement. */
function queuePaymentRequestedNotification(payment) {
  try {
    const amount = Number(payment.amount || 0);
    const money = `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const who = payment.counterparty_name || 'the customer';
    const ref = payment.reference || '';
    dbHelpers.addNotification({
      audience: 'staff',
      type: 'payment_requested',
      tone: 'info',
      title: `Payment requested — ${money}`,
      body: `${money} requested from ${who}${ref ? ` (${ref})` : ''}.`,
      payment_id: payment.id,
      lead_id: payment.lead_id ?? null,
      order_id: payment.order_id ?? null,
      vendor_id: payment.vendor_id ?? null,
      amount,
      direction: payment.direction,
      reference: ref,
    });
  } catch (error) {
    console.error('[notify] failed to record request notification:', error.message);
  }
}

// A new lead or order is an event the team wants to know about too — a payment
// notification alone means the bell only rings when money moves, which is not
// when a team most needs to look. Same pattern as the payment hook, and written
// here rather than imported so db.js keeps no dependency on the notify service.
function queueRecordNotification(kind, record) {
  try {
    const isLead = kind === 'lead';
    const who = isLead
      ? (record.contactName || record.contact_name || record.businessName || 'Someone')
      : (record.user?.name || record.user?.email || 'A customer');
    const what = isLead
      ? (record.businessName && record.businessName !== who ? ` — ${record.businessName}` : '')
      : '';
    const money = Number(record.amountPaid ?? record.total ?? 0) || 0;
    dbHelpers.addNotification({
      audience: 'staff',
      type: isLead ? 'lead_created' : 'order_created',
      tone: 'info',
      title: isLead ? 'New lead' : 'New order',
      body: `${who}${what}${isLead ? '' : ''}${money ? ` · ₹${money.toLocaleString('en-IN')}` : ''}`,
      ...(isLead ? { lead_id: record.id } : { order_id: record.id }),
    });
  } catch (error) {
    // A notification must never be able to fail the write that caused it.
    console.error('[notify] failed to record record notification:', error.message);
  }
}

// Called from dbHelpers.updatePayment whenever a movement settles. Writes to the
// notification feed; delivery adapters (WhatsApp, email) dispatch from there so
// no payment route needs to know which channels exist.
//
// Kept here rather than in a service because updatePayment is the single choke
// point every settlement path already funnels through — PayU callback, manual
// "mark paid", reconciliation, vendor payout, lead collection, shop order.
function queuePaymentNotification(payment, previousStatus) {
  const paid = payment.status === 'paid';
  const amount = Number(payment.amount || 0);
  const money = `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const who = payment.counterparty_name || 'Counterparty';
  const ref = payment.reference || '';

  const reason = String(payment.failure_reason || '').trim();
  const incoming = payment.direction !== 'out';
  // "Received" for money in, "sent" for money out — an admin reading the feed
  // must never see a payout described as a receipt.
  const verb = incoming ? 'received' : 'sent';
  const verbCap = incoming ? 'Received' : 'Sent';

  // Audience: the vendor is notified about their own money, staff see
  // everything. A customer is only addressable when we captured a phone.
  const base = {
    payment_id: payment.id,
    lead_id: payment.lead_id ?? null,
    order_id: payment.order_id ?? null,
    vendor_id: payment.vendor_id ?? null,
    amount,
    direction: payment.direction,
    reference: ref,
    previous_status: previousStatus || null,
  };

  const record = {
    ...base,
    audience: 'staff',
    type: paid ? 'payment_success' : 'payment_failed',
    title: paid
      ? `Payment ${verbCap} — ${money}`
      : `Payment failed — ${money}`,
    body: paid
      ? `${money} ${verb} ${incoming ? 'from' : 'to'} ${who}${ref ? ` (${ref})` : ''}.`
      : `${money} ${incoming ? 'from' : 'to'} ${who} did not go through${reason ? `: ${reason}` : '.'}${ref ? ` (${ref})` : ''}`,
    tone: paid ? 'ok' : 'bad',
  };

  const notes = [record];

  if (payment.vendor_id) {
    notes.push({
      ...base,
      audience: 'vendor',
      vendor_id: payment.vendor_id,
      type: paid ? 'payout_sent' : 'payout_failed',
      title: paid ? `Payout sent — ${money}` : `Payout failed — ${money}`,
      body: paid
        ? `We sent you ${money}${ref ? ` (${ref})` : ''}.`
        : `Your payout of ${money} did not go through${reason ? `: ${reason}` : '.'}`,
      tone: paid ? 'ok' : 'bad',
    });
  }

  try {
    for (const n of notes) {
      const stored = dbHelpers.addNotification(n);
      if (notificationDispatcher) {
        try { notificationDispatcher(stored); } catch { /* delivery is best-effort */ }
      }
    }
    dbHelpers.pruneNotifications();
  } catch (error) {
    // A notification must never be able to fail a payment.
    console.error('[notify] failed to record payment notification:', error.message);
  }
}

export const PRINTABLE_CATEGORY_LABELS = Object.freeze({
  regular: 'Regular',
  regular_plus: 'Regular+',
  premium: 'Premium',
  premium_plus: 'Premium+',
});

export const PRINTABLE_STATUS_LABELS = Object.freeze({
  uploaded: 'Uploaded',
  assigned: 'Assigned',
  in_production: 'In Production',
  ready: 'Ready',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
});

const printableCategoryLabel = (value) => PRINTABLE_CATEGORY_LABELS[value] || String(value || '');
const printableStepName = (fileName) => `Printable — ${fileName || 'document'}`;
const printableStepDescription = (printable) => {
  const category = printableCategoryLabel(printable?.category);
  const vendor = printable?.vendor_name || (printable?.vendor_id != null ? `Vendor #${printable.vendor_id}` : '');
  return [category ? `Category: ${category}` : '', vendor ? `Vendor: ${vendor}` : ''].filter(Boolean).join(' · ');
};

export const dbHelpers = {
  // Get integration settings
  getIntegration() {
    return db.data.integration;
  },

  // Update integration settings
  updateIntegration(updates) {
    Object.assign(db.data.integration, updates, { updated_at: new Date().toISOString() });
    return db.write();
  },

  // Get all files
  getFiles() {
    return db.data.files || [];
  },

  // Add a file
  addFile(fileData) {
    const id = Math.max(0, ...db.data.files.map(f => f.id || 0)) + 1;
    const record = { ...fileData, id, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    db.data.files.push(record);
    return { id, ...record };
  },

  // Clear all files
  clearFiles() {
    db.data.files = [];
    db.data.records = [];
    return db.write();
  },

  // Get records for a file
  getFileRecords(fileId, page = 1, limit = 50, search = '') {
    let records = (db.data.records || []).filter(r => r.file_id === fileId);

    // Hide records deactivated by sheet sync unless explicitly requested
    const includeInactive = search === '__all__';
    if (includeInactive) {
      search = '';
    } else {
      records = records.filter(r => !(r.data && r.data.is_active === false));
    }

    if (search) {
      const q = search.toLowerCase();
      records = records.filter(r => {
        const dataStr = JSON.stringify(r.data || {}).toLowerCase();
        return dataStr.includes(q);
      });
    }

    const total = records.length;
    const start = (page - 1) * limit;
    const paginated = records.slice(start, start + limit);

    return {
      records: paginated,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  },

  // Add records for a file
  addRecords(fileId, records) {
    let rowIndex = 0;
    const existingCount = db.data.records.filter(r => r.file_id === fileId).length;
    for (const record of records) {
      db.data.records.push({
        id: db.data.records.length + 1,
        file_id: fileId,
        row_index: existingCount + rowIndex,
        data: record,
        created_at: new Date().toISOString(),
      });
      rowIndex++;
    }
    return db.write();
  },

  // Get a single file by id
  getFileById(id) {
    return db.data.files.find(f => f.id === id);
  },

  // Get total record count
  getRecordStats() {
    const files = db.data.files || [];
    const totalFiles = files.length;
    const totalRecords = files.reduce((sum, f) => sum + (f.records_count || 0), 0);
    return { totalFiles, totalRecords };
  },

  // ===== Google Sheet sync helpers =====

  // The file entry representing the connected Google Sheet (source of truth)
  getSheetFile() {
    return (db.data.files || []).find(f => f.mime_type === 'text/csv' && f.file_type === 'Google Sheet') || null;
  },

  // All records for a file that are currently active (present in the Sheet)
  getActiveRecordsForFile(fileId) {
    return (db.data.records || []).filter(r => r.file_id === fileId && r.data && r.data.is_active !== false);
  },

  // All records for a file that were deactivated by a previous sync
  getInactiveRecordsForFile(fileId) {
    return (db.data.records || []).filter(r => r.file_id === fileId && r.data && r.data.is_active === false);
  },

  // Push a record into memory WITHOUT writing (used inside a sync transaction)
  appendRecord(fileId, data, syncId) {
    const record = {
      id: db.data.records.length + 1,
      file_id: fileId,
      row_index: db.data.records.filter(r => r.file_id === fileId).length,
      data,
      created_at: new Date().toISOString(),
    };
    if (syncId) record.sync_batch_id = syncId;
    db.data.records.push(record);
    return record;
  },

  // Find-or-create the Sheet file entry and refresh its metadata
  ensureSheetFile(spreadsheetId, csvSize, recordsCount, syncId) {
    let file = dbHelpers.getSheetFile();
    const now = new Date().toISOString();
    if (!file) {
      const id = Math.max(0, ...(db.data.files || []).map(f => f.id || 0)) + 1;
      file = {
        id,
        file_id: spreadsheetId,
        file_name: `Google Sheet (${recordsCount} records)`,
        file_type: 'Google Sheet',
        mime_type: 'text/csv',
        file_size: csvSize,
        drive_url: db.data.integration.drive_url || null,
        last_modified: now,
        records_count: recordsCount,
        status: 'synced',
        sync_batch_id: syncId,
        created_at: now,
        updated_at: now,
      };
      db.data.files.push(file);
    } else {
      Object.assign(file, {
        file_id: spreadsheetId,
        file_size: csvSize,
        drive_url: db.data.integration.drive_url || file.drive_url,
        last_modified: now,
        records_count: db.data.records.filter(r => r.file_id === file.id && r.data && r.data.is_active !== false).length,
        status: 'synced',
        sync_batch_id: syncId,
        updated_at: now,
      });
    }
    return file.id;
  },

  // Add sync history entry
  addSyncHistory(entry) {
    const id = Math.max(0, ...(db.data.sync_history || []).map(h => h.id || 0)) + 1;
    const record = { ...entry, id, started_at: new Date().toISOString(), admin: 'Admin' };
    db.data.sync_history.push(record);
    db.write();
    return id;
  },

  // Update sync history entry
  updateSyncHistory(id, updates) {
    const entry = db.data.sync_history.find(h => h.id === id);
    if (entry) {
      Object.assign(entry, updates, { completed_at: new Date().toISOString() });
      db.write();
    }
    return entry;
  },

  // Get sync history
  getSyncHistory(limit = 50) {
    return (db.data.sync_history || []).slice().reverse().slice(0, limit);
  },

  // ===== Customer orders (persisted in db.json — travel with the project) =====

  getOrders() {
    return db.data.orders || [];
  },

  addOrder(order) {
    if (!db.data.orders) db.data.orders = [];
    const id = Math.max(0, ...db.data.orders.map(o => o.id || 0)) + 1;
    const record = { ...order, id, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    db.data.orders.push(record);
    db.write();
    return record;
  },

  updateOrder(id, updates) {
    const order = (db.data.orders || []).find(o => o.id === Number(id));
    if (order) {
      Object.assign(order, updates, { updated_at: new Date().toISOString() });
      db.write();
    }
    return order;
  },

  deleteOrder(id) {
    if (!db.data.orders) db.data.orders = [];
    db.data.orders = db.data.orders.filter(o => o.id !== Number(id));
    return db.write();
  },

  // ===== Admin UPI money movements (send / receive ledger) =====

  getPayments() {
    if (!db.data.payments) db.data.payments = [];
    return db.data.payments;
  },

  addPayment(record) {
    if (!db.data.payments) db.data.payments = [];
    const id = Math.max(0, ...db.data.payments.map(p => p.id || 0)) + 1;
    const row = { ...record, id, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    db.data.payments.push(row);
    db.write();
    // Raising a request is its own event. The settlement hook in updatePayment
    // only fires on a terminal state, so asking a customer for money was silent
    // until they paid — and "we asked for ₹999" is exactly when a team wants to
    // know. addPayment is the single place every collection is created, so one
    // hook covers checkout, staff collection and vendor bill approval.
    if (row.status === 'awaiting' || row.status === 'pending') {
      queuePaymentRequestedNotification(row);
    }
    return row;
  },

  updatePayment(id, updates) {
    const row = (db.data.payments || []).find(p => p.id === Number(id));
    if (!row) return null;
    const before = row.status;
    Object.assign(row, updates, { updated_at: new Date().toISOString() });
    db.write();
    // Roll a lead/order payment_status up from its own ledger rows. A parent is
// 'paid' once nothing is outstanding, 'pending' while anything is still in
// flight, and 'failed' when a row failed with nothing left to collect.
function syncParentPayment(rows, apply) {
  const live = rows.filter(r => r.status !== 'cancelled');
  if (!live.length) return;
  const outstanding = live.filter(r => r.status !== 'paid');
  let status;
  if (!outstanding.length) status = 'paid';
  else if (outstanding.some(r => r.status === 'failed')) status = 'failed';
  else status = 'pending';

  const parentId = live[0].lead_id || live[0].order_id;
  const parent = live.find(r => (r.lead_id || r.order_id) === parentId);
  if (parent) apply(parent.lead_id || parent.order_id, { payment_status: status });
}

// One hook for every settlement path: PayU callback, manual mark, vendor
    // payout, lead collection, shop order. Anything that moves a row into a
    // terminal state gets a notification without any caller opting in.
    if (before !== row.status && (row.status === 'paid' || row.status === 'failed')) {
      queuePaymentNotification(row, before);
    }
    // A vendor bill follows its payment. Marking the ledger row paid settles
    // the bill; a failure puts it back in the queue so it is not stranded in
    // "approved" with no way to retry.
    if (row.vendor_bill_id && before !== row.status && TERMINAL.has(row.status)) {
      const bill = this.getVendorBillById(row.vendor_bill_id);
      if (bill && bill.status !== 'paid') {
        this.updateVendorBill(bill.id, {
          status: row.status === 'paid' ? 'paid' : 'pending',
          settled_payment_id: row.id,
          settled_at: new Date().toISOString(),
        });
      }
    }
    // A PO follows its bills the same way. When every matched bill is settled,
    // the commitment is fully delivered and paid — derived here rather than at
    // each call site so the PO can never be left looking half-billed.
    if (row.po_id && before !== row.status) this.syncPurchaseOrderStatus(row.po_id);
    // The parent record follows its money. Creating a collection request parks
    // the lead/order on 'pending'; only the settlement decides the final word,
    // otherwise the pipeline would keep showing "awaiting" after the customer
    // had already paid. Derived from the ledger so it can never disagree.
    if (before !== row.status && TERMINAL.has(row.status)) {
      if (row.lead_id) syncParentPayment(this.getPaymentsForLead(row.lead_id), (id, patch) => this.updateLead(id, patch));
      if (row.order_id) syncParentPayment(this.getPaymentsForOrder(row.order_id), (id, patch) => this.updateShopOrder(id, patch));
    }
    // Tell any open checkout tab watching this reference that the row moved.
    // Fired for every update (not just settlements) so a retargeted amount or
    // rebuilt QR reaches the customer mid-checkout too.
    emitPaymentChange(row);
    return row;
  },

  // Money attributable to one lead, one shop order or one vendor. This is what
  // the "lead based money spent / received" rollups read.
  getPaymentsForLead(leadId) {
    return this.getPayments().filter(p => p.lead_id === Number(leadId));
  },
  getPaymentsForOrder(orderId) {
    return (db.data.payments || []).filter((p) => p.order_id === Number(orderId));
  },

  getPaymentsForProject(projectId) {
    return (db.data.payments || []).filter((p) => Number(p.project_id) === Number(projectId));
  },
  getPaymentById(id) {
    return (db.data.payments || []).find((p) => Number(p.id) === Number(id)) || null;
  },

  getProjectOutgoingPayments(projectId) {
    return this.getPaymentsForProject(projectId).filter((p) => p.direction === 'out' && p.status !== 'cancelled');
  },
  getPaymentsForMember(memberId) {
    return (db.data.payments || []).filter((p) => Number(p.paid_by_member_id) === Number(memberId) && p.direction === 'out');
  },
  getTeamExpenses(filter = {}) {
    const payments = (db.data.payments || [])
      .filter((p) => p.direction === 'out' && p.payment_source === 'team_member' && p.status !== 'cancelled');
    let rows = payments;
    if (filter.project_id != null) rows = rows.filter((p) => Number(p.project_id) === Number(filter.project_id));
    if (filter.reimbursement_status) rows = rows.filter((p) => (p.reimbursement_status || 'pending') === filter.reimbursement_status);

    const byMember = new Map();
    for (const p of rows) {
      const key = Number(p.paid_by_member_id);
      if (!byMember.has(key)) {
        const user = this.getUserById(key);
        byMember.set(key, {
          member_id: key,
          member_name: p.paid_by_member_name || user?.name || `Member #${key}`,
          total_paid: 0,
          reimbursed: 0,
          approved: 0,
          pending: 0,
          rejected: 0,
          payments: [],
        });
      }
      const row = byMember.get(key);
      const amount = Number(p.amount) || 0;
      row.total_paid += amount;
      const status = p.reimbursement_status || 'pending';
      if (status === 'paid') row.reimbursed += amount;
      else if (status === 'approved') row.approved += amount;
      else if (status === 'rejected') row.rejected += amount;
      else row.pending += amount;
      row.payments.push(p);
    }
    const members = [...byMember.values()];
    // Round once at the end so a long list of 2-decimal amounts cannot drift.
    for (const m of members) {
      for (const k of ['total_paid', 'reimbursed', 'approved', 'pending', 'rejected']) m[k] = Math.round(m[k] * 100) / 100;
      m.payments.sort((a, b) => new Date(b.payment_date || b.created_at) - new Date(a.payment_date || a.created_at));
    }
    members.sort((a, b) => b.total_paid - a.total_paid);
    return {
      members,
      total_paid: Math.round(members.reduce((s, m) => s + m.total_paid, 0) * 100) / 100,
      reimbursed: Math.round(members.reduce((s, m) => s + m.reimbursed, 0) * 100) / 100,
      pending: Math.round(members.reduce((s, m) => s + m.pending, 0) * 100) / 100,
      approved: Math.round(members.reduce((s, m) => s + m.approved, 0) * 100) / 100,
    };
  },
  addPaymentAudit({ payment_id, action, actor_id, actor_name, previous_value = null, new_value = null, detail = '' }) {
    if (!db.data.payment_audit) db.data.payment_audit = [];
    const row = {
      id: Math.max(0, ...db.data.payment_audit.map((a) => a.id || 0)) + 1,
      payment_id: Number(payment_id),
      action,
      actor_id: actor_id ?? null,
      actor_name: actor_name || '',
      previous_value,
      new_value,
      detail,
      created_at: new Date().toISOString(),
    };
    db.data.payment_audit.push(row);
    db.write();
    return row;
  },
  getPaymentAudit(paymentId) {
    return (db.data.payment_audit || [])
      .filter((a) => Number(a.payment_id) === Number(paymentId))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },
  getPaymentsForVendor(vendorId) {
    return this.getPayments().filter(p => p.vendor_id === Number(vendorId));
  },

  // ===== Vendors, their bills and their own sessions =====

  getVendors() {
    if (!db.data.vendors) db.data.vendors = [];
    return db.data.vendors;
  },

  getVendorById(id) {
    return this.getVendors().find(v => v.id === Number(id)) || null;
  },

  getVendorByEmail(email) {
    const key = String(email || '').trim().toLowerCase();
    return this.getVendors().find(v => String(v.email || '').toLowerCase() === key) || null;
  },

  addVendor(record) {
    if (!db.data.vendors) db.data.vendors = [];
    const id = Math.max(0, ...this.getVendors().map(v => v.id || 0)) + 1;
    const row = { id, is_active: true, created_at: new Date().toISOString(), ...record };
    db.data.vendors.push(row);
    db.write();
    return row;
  },

  updateVendor(id, updates) {
    const row = this.getVendorById(id);
    if (!row) return null;
    Object.assign(row, updates, { updated_at: new Date().toISOString() });
    db.write();
    return row;
  },

  getVendorBills(filter = {}) {
    if (!db.data.vendor_bills) db.data.vendor_bills = [];
    let rows = db.data.vendor_bills;
    if (filter.vendor_id != null) rows = rows.filter(b => b.vendor_id === Number(filter.vendor_id));
    if (filter.status) rows = rows.filter(b => b.status === filter.status);
    if (filter.lead_id != null) rows = rows.filter(b => b.lead_id === Number(filter.lead_id));
    if (filter.order_id != null) rows = rows.filter(b => b.order_id === Number(filter.order_id));
    if (filter.po_id != null) rows = rows.filter(b => b.po_id === Number(filter.po_id));
    return rows;
  },

  getVendorBillById(id) {
    return this.getVendorBills().find(b => b.id === Number(id)) || null;
  },

  addVendorBill(record) {
    if (!db.data.vendor_bills) db.data.vendor_bills = [];
    const id = Math.max(0, ...this.getVendorBills().map(b => b.id || 0)) + 1;
    const row = { id, status: 'pending', created_at: new Date().toISOString(), ...record };
    db.data.vendor_bills.push(row);
    db.write();
    return row;
  },

  updateVendorBill(id, updates) {
    const row = this.getVendorBillById(id);
    if (!row) return null;
    Object.assign(row, updates, { updated_at: new Date().toISOString() });
    db.write();
    return row;
  },

  // ===== Vendor service catalogue =====

  // A vendor sells several things at several rates ("standee @ Rs.250/piece",
  // "photography @ Rs.4,500/day"), so a single flat rate on the vendor record
  // cannot express a real price list. Services live as a sub-array on the
  // vendor: they are only ever read and written together with it, so a separate
  // top-level collection would only add joins.
  getVendorServices(vendorId) {
    const v = this.getVendorById(vendorId);
    if (!v || !Array.isArray(v.services)) return [];
    return v.services;
  },

  addVendorService(vendorId, record) {
    const v = this.getVendorById(vendorId);
    if (!v) return null;
    if (!Array.isArray(v.services)) v.services = [];
    const id = Math.max(0, ...v.services.map((x) => x.id || 0)) + 1;
    const row = { id, is_active: true, created_at: new Date().toISOString(), ...record };
    v.services.push(row);
    db.write();
    return row;
  },

  updateVendorService(vendorId, serviceId, updates) {
    const row = this.getVendorServices(vendorId).find((x) => x.id === Number(serviceId));
    if (!row) return null;
    Object.assign(row, updates, { updated_at: new Date().toISOString() });
    db.write();
    return row;
  },

  // Retired rather than deleted: a PO or an old bill may still quote this
  // service, and those historical prices must stay readable.
  removeVendorService(vendorId, serviceId) {
    const row = this.getVendorServices(vendorId).find((x) => x.id === Number(serviceId));
    if (!row) return null;
    row.is_active = false;
    row.retired_at = new Date().toISOString();
    db.write();
    return row;
  },

  // ===== Purchase Orders =====

  getPurchaseOrders(filter = {}) {
    if (!db.data.purchase_orders) db.data.purchase_orders = [];
    let rows = db.data.purchase_orders;
    if (filter.vendor_id != null) rows = rows.filter((p) => p.vendor_id === Number(filter.vendor_id));
    if (filter.lead_id != null) rows = rows.filter((p) => p.lead_id === Number(filter.lead_id));
    if (filter.project_id != null) rows = rows.filter((p) => Number(p.project_id) === Number(filter.project_id));
    if (filter.status) rows = rows.filter((p) => p.status === filter.status);
    return rows;
  },

  getPurchaseOrderById(id) {
    return this.getPurchaseOrders().find((p) => p.id === Number(id)) || null;
  },

  // Human-readable, monotonic, and prefixed by year so POs sort chronologically
  // and a glance tells you which financial year a commitment belongs to.
  nextPoNumber() {
    const year = new Date().getFullYear();
    const prefix = `PO-${year}-`;
    const used = this.getPurchaseOrders()
      .map((p) => String(p.po_number || ''))
      .filter((n) => n.startsWith(prefix))
      .map((n) => Number(n.slice(prefix.length)) || 0);
    return prefix + String(Math.max(0, ...used) + 1).padStart(4, '0');
  },

  addPurchaseOrder(record) {
    if (!db.data.purchase_orders) db.data.purchase_orders = [];
    const id = Math.max(0, ...this.getPurchaseOrders().map((p) => p.id || 0)) + 1;
    const row = {
      id,
      po_number: this.nextPoNumber(),
      status: 'pending',
      created_at: new Date().toISOString(),
      ...record,
    };
    db.data.purchase_orders.push(row);
    db.write();
    return row;
  },

  updatePurchaseOrder(id, updates) {
    const row = this.getPurchaseOrderById(id);
    if (!row) return null;
    Object.assign(row, updates, { updated_at: new Date().toISOString() });
    db.write();
    return row;
  },

  // How much of a PO has been invoiced, per line. This is the 3-way match: a
  // bill may only claim quantity that was ordered and not already billed, so
  // the same standees cannot be invoiced twice against one PO.
  getPoBilledQty(poId) {
    const po = this.getPurchaseOrderById(poId);
    if (!po) return new Map();
    const billed = new Map();
    for (const bill of this.getVendorBills({ po_id: po.id })) {
      // Cancelled and rejected bills release their claim back to the PO.
      if (bill.status === 'cancelled' || bill.status === 'rejected') continue;
      for (const line of bill.lines || []) {
        const key = Number(line.service_id);
        billed.set(key, (billed.get(key) || 0) + (Number(line.qty) || 0));
      }
    }
    return billed;
  },

  // Roll the PO's own status up from its bills. Only ever moves a PO forward
  // out of the approved/pending-approval states, so it can never resurrect a
  // rejected or cancelled commitment.
  syncPurchaseOrderStatus(poId) {
    const po = this.getPurchaseOrderById(poId);
    if (!po) return null;
    if (!['approved', 'part_billed', 'billed'].includes(po.status)) return po;

    const bills = this.getVendorBills({ po_id: po.id })
      .filter((b) => !['cancelled', 'rejected'].includes(b.status));

    // Every bill was rejected or cancelled, so the commitment is untouched and
    // the PO goes back to being simply "approved" — the vendor may bill it
    // again. This is a move backwards, so it is handled explicitly rather than
    // by the forward-only rollup below.
    if (!bills.length) {
      return po.status === 'approved' ? po : this.updatePurchaseOrder(po.id, { status: 'approved' });
    }

    const billed = this.getPoBilledQty(po.id);
    const fullyInvoiced = (po.lines || []).every(
      (l) => (billed.get(Number(l.service_id)) || 0) >= (Number(l.qty) || 0),
    );
    const allPaid = bills.every((b) => b.status === 'paid');
    const anyInvoiced = (billed.size > 0);

    let status = po.status;
    if (allPaid && fullyInvoiced) status = 'completed';
    else if (fullyInvoiced) status = 'billed';
    else if (anyInvoiced) status = 'part_billed';

    return status === po.status ? po : this.updatePurchaseOrder(po.id, { status });
  },

  // ===== Geo =====
  //
  // The 200m check for a recee capture. Lives here rather than in the route so
  // the browser and the server can be made to agree on one definition — a
  // client-side-only check is just a suggestion, and the server recomputes it
  // from the reported coordinates regardless.

  /** Great-circle distance in metres between two lat/lng points. */
  distanceMeters(aLat, aLng, bLat, bLng) {
    const toRad = (d) => (Number(d) * Math.PI) / 180;
    const R = 6371000; // mean earth radius, metres
    const dLat = toRad(bLat - aLat);
    const dLng = toRad(bLng - aLng);
    const lat1 = toRad(aLat);
    const lat2 = toRad(bLat);
    const h = Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
    return Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(h))));
  },

  /**
   * Whether a capture is close enough to the assigned location.
   *
   * The GPS device reports its own error margin (`accuracy`), typically 5-30m
   * outdoors but much worse indoors — a lift lobby can read 150m. Comparing the
   * raw distance to a flat 200m threshold would therefore reject staff who are
   * genuinely standing at the door, so the device's own error is added to the
   * measured distance before comparing. The claim being accepted is "the target
   * is within 200m, give or take the accuracy the GPS itself reports".
   */
  isWithinCaptureRadius(targetLat, targetLng, lat, lng, accuracyM, radiusM = 200) {
    if ([targetLat, targetLng, lat, lng].some((v) => !Number.isFinite(Number(v)))) {
      return { ok: false, distance_m: null, reason: 'missing_coordinates' };
    }
    const distance = this.distanceMeters(lat, lng, targetLat, targetLng);
    const accuracy = Number.isFinite(Number(accuracyM)) ? Math.max(0, Number(accuracyM)) : 0;
    // An accuracy far worse than the radius itself means the fix is worthless,
    // not merely imprecise — treat that as out of range rather than pretending
    // a 5km-wide error circle proves anything.
    if (accuracy > radiusM) {
      return { ok: false, distance_m: distance, accuracy_m: accuracy, reason: 'accuracy_too_low' };
    }
    const effective = distance + accuracy;
    return {
      ok: effective <= radiusM,
      distance_m: distance,
      accuracy_m: accuracy,
      effective_m: Math.round(effective),
      radius_m: radiusM,
    };
  },

  // ===== Notifications (in-app feed; delivery adapters read these) =====

  getNotifications(filter = {}) {
    if (!db.data.notifications) db.data.notifications = [];
    let rows = db.data.notifications;
    if (filter.audience) rows = rows.filter(n => n.audience === filter.audience);
    if (filter.vendor_id != null) rows = rows.filter(n => n.vendor_id === Number(filter.vendor_id));
    if (filter.read !== undefined) rows = rows.filter(n => !!n.read === !!filter.read);
    return rows.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  addNotification(record) {
    if (!db.data.notifications) db.data.notifications = [];
    const id = Math.max(0, ...db.data.notifications.map(n => n.id || 0)) + 1;
    const row = { id, read: false, created_at: new Date().toISOString(), ...record };
    db.data.notifications.push(row);
    db.write();
    return row;
  },

  getNotificationById(id) {
    return (db.data.notifications || []).find((n) => n.id === Number(id)) || null;
  },

  updateNotification(id, updates) {
    const row = this.getNotificationById(id);
    if (!row) return null;
    Object.assign(row, updates);
    db.write();
    return row;
  },

  markNotificationsRead(filter = {}) {
    let changed = 0;
    for (const n of this.getNotifications(filter)) {
      if (!n.read) { n.read = true; changed++; }
    }
    if (changed) db.write();
    return changed;
  },

  // Cap the feed so a busy month cannot grow db.json without bound. Read
  // receipts are far less useful than the last few hundred events.
  pruneNotifications(keep = 500) {
    if (!db.data.notifications) return 0;
    const rows = this.getNotifications();
    if (rows.length <= keep) return 0;
    const drop = new Set(rows.slice(keep).map(n => n.id));
    db.data.notifications = db.data.notifications.filter(n => !drop.has(n.id));
    db.write();
    return drop.size;
  },

  deletePayment(id) {
    db.data.payments = (db.data.payments || []).filter(p => p.id !== Number(id));
    return db.write();
  },

  // ===== Admin settings (agency fee, per-location price) =====

  getSettings() {
    if (!db.data.settings) db.data.settings = { per_location_price: 0, agency_fee: 10 };
    return db.data.settings;
  },

  updateSettings(updates) {
    if (!db.data.settings) db.data.settings = { per_location_price: 0, agency_fee: 10 };
    const clean = {};
    if (typeof updates.agency_fee === 'number' && !isNaN(updates.agency_fee)) clean.agency_fee = updates.agency_fee;
    if (typeof updates.per_location_price === 'number' && !isNaN(updates.per_location_price)) clean.per_location_price = updates.per_location_price;
    Object.assign(db.data.settings, clean, { updated_at: new Date().toISOString() });
    db.write();
    return db.data.settings;
  },

  // ===== Shop: users, sessions, carts, wishlists, shop orders =====

getUserByEmail(email) {
    return (db.data.users || []).find((u) => String(u.email).toLowerCase() === String(email).toLowerCase()) || null;
  },

  getAllUsers() {
    return db.data.users || [];
  },

  getUserById(id) {
    return (db.data.users || []).find((u) => u.id === id);
  },

  // ===== Team members (staff users with roles) =====
  getTeamMembers() {
    return (db.data.users || []).filter((u) => u.is_team).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  // ===== Departments =====

  getDepartments() {
    return (db.data.departments || []).sort((a, b) => a.name.localeCompare(b.name));
  },

  getDepartmentById(id) {
    return (db.data.departments || []).find((d) => d.id === Number(id));
  },

  addDepartment(data) {
    if (!db.data.departments) db.data.departments = [];
    const id = Math.max(0, ...(db.data.departments || []).map((d) => d.id || 0)) + 1;
    const record = {
      id,
      name: data.name || '',
      description: data.description || '',
      is_active: data.is_active !== false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.data.departments.push(record);
    db.write();
    return record;
  },

  updateDepartment(id, updates) {
    const dept = (db.data.departments || []).find((d) => d.id === Number(id));
    if (!dept) return null;
    Object.assign(dept, updates, { updated_at: new Date().toISOString() });
    db.write();
    return dept;
  },

  deleteDepartment(id) {
    // Unassign users from this department before deleting. Compare
    // numerically: rows written before the department_id coercion could hold a
    // string, and a strict === would leave them pointing at a deleted dept.
    for (const u of (db.data.users || [])) {
      if (u.department_id != null && Number(u.department_id) === Number(id)) u.department_id = null;
    }
    db.data.departments = (db.data.departments || []).filter((d) => d.id !== Number(id));
    db.write();
  },

  getUsersByDepartment(deptId) {
    // Numeric comparison on purpose — see deleteDepartment. This powers the
    // disable-cascade, so a member whose id is the wrong type would silently
    // escape being deactivated with their department.
    return (db.data.users || []).filter(
      (u) => u.is_team && u.department_id != null && Number(u.department_id) === Number(deptId),
    );
  },

  // ===== Team members (staff users with roles) =====

  // Staff list compatible with /api/auth/me shape but includes role metadata.
  getStaffUserById(id) {
    const u = dbHelpers.getUserById(id);
    return u && u.is_team ? u : null;
  },

  addUser({ name, email, password_salt, password_hash, password_enc, phone, designation, role, is_team, device_number, department_id, locations, permissions }) {
    if (!db.data.users) db.data.users = [];
    const user = {
      id: Math.max(0, ...db.data.users.map((u) => u.id || 0)) + 1,
      name, email: String(email).toLowerCase(), password_salt, password_hash,
      password_enc: password_enc || null,
      phone: phone || '',
      designation: designation || '',
      role: role || (is_team ? 'member' : 'user'),
      is_team: !!is_team,
      device_number: device_number || '',
      department_id: department_id || null,
      locations: locations || '',
      permissions: permissions && typeof permissions === 'object' && !Array.isArray(permissions) ? permissions : null,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    db.data.users.push(user);
    db.write();
    return user;
  },

  updateUser(id, updates) {
    const user = (db.data.users || []).find((u) => u.id === Number(id));
    if (!user) return null;
    Object.assign(user, updates, { updated_at: new Date().toISOString() });
    db.write();
    return user;
  },

  getSession(token) {
    const s = (db.data.sessions || []).find((s) => s.token === token);
    if (!s) return null;
    if (new Date(s.expires_at) < new Date()) return null; // expired
    return s;
  },

  addSession(session) {
    if (!db.data.sessions) db.data.sessions = [];
    db.data.sessions.push(session);
    db.write();
    return session;
  },

  deleteSession(token) {
    if (!db.data.sessions) db.data.sessions = [];
    db.data.sessions = db.data.sessions.filter((s) => s.token !== token);
    return db.write();
  },

  getCart(userId) {
    return (db.data.carts || []).find((c) => c.user_id === userId)?.items || [];
  },

  setCart(userId, items) {
    if (!db.data.carts) db.data.carts = [];
    let entry = db.data.carts.find((c) => c.user_id === userId);
    if (entry) { entry.items = items; entry.updated_at = new Date().toISOString(); }
    else db.data.carts.push({ user_id: userId, items, updated_at: new Date().toISOString() });
    db.write();
    return items;
  },

  getWishlist(userId) {
    return (db.data.wishlists || []).find((w) => w.user_id === userId)?.items || [];
  },

  setWishlist(userId, items) {
    if (!db.data.wishlists) db.data.wishlists = [];
    let entry = db.data.wishlists.find((w) => w.user_id === userId);
    if (entry) { entry.items = items; entry.updated_at = new Date().toISOString(); }
    else db.data.wishlists.push({ user_id: userId, items, updated_at: new Date().toISOString() });
    db.write();
    return items;
  },

  addShopOrder(order) {
    if (!db.data.shop_orders) db.data.shop_orders = [];
    const record = {
      id: Math.max(0, ...db.data.shop_orders.map((o) => o.id || 0)) + 1,
      ...order,
      created_at: new Date().toISOString(),
    };
    db.data.shop_orders.push(record);
    db.write();
    queueRecordNotification('order', record);
    return record;
  },

  updateShopOrder(id, updates) {
    const order = (db.data.shop_orders || []).find((o) => o.id === Number(id));
    if (order) {
      Object.assign(order, updates);
      db.write();
    }
    return order;
  },

  getShopOrders() {
    return (db.data.shop_orders || []).slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  deleteShopOrder(id) {
    const before = (db.data.shop_orders || []).length;
    db.data.shop_orders = (db.data.shop_orders || []).filter(o => o.id !== Number(id));
    if (db.data.shop_orders.length === before) return null;
    db.write();
    return true;
  },

  getShopOrdersByUser(userId) {
    return (db.data.shop_orders || []).filter((o) => o.user_id === userId).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  // Distinct tab names among active records (for catchment-tab resolution)
  getActiveTabNames() {
    const tabs = new Set();
    for (const r of (db.data.records || [])) {
      if (r.data && r.data.is_active !== false && r.data.tab_name) tabs.add(r.data.tab_name);
    }
    return [...tabs];
  },

  // Check if a place name exists as an active inhouse record (source !== 'google')
  isNameInhouse(name) {
    const base = name.replace(/\s+\(\d+\)\s*$/, '').toLowerCase().trim();
    for (const r of (db.data.records || [])) {
      if (r.data && r.data.is_active !== false && r.data.name) {
        const rBase = r.data.name.replace(/\s+\(\d+\)\s*$/, '').toLowerCase().trim();
        if (rBase === base && r.data.source !== 'google') return true;
      }
    }
    return false;
  },

  // ===== Google Nearby sighting counters =====

  bumpGoogleSeen(key) {
    if (!db.data.google_seen) db.data.google_seen = {};
    const prev = db.data.google_seen[key] || 0;
    const next = prev + 1;
    db.data.google_seen[key] = next;
    db.write();
    return next;
  },

  getGoogleSeenCount(key) {
    return (db.data.google_seen || {})[key] || 0;
  },

  // ===== Sheet backfill queue (customer selections → Google Sheet) =====

  // All queued rows (oldest first)
  getAllBackfill() {
    return db.data.backfill || [];
  },

  // Rows still waiting to be pushed to the sheet
  getPendingBackfill() {
    return (db.data.backfill || []).filter((r) => r.status === 'pending');
  },

  addBackfillRow(row) {
    if (!db.data.backfill) db.data.backfill = [];
    db.data.backfill.push(row);
    db.write();
    return row;
  },

  updateBackfillRow(id, updates) {
    const row = (db.data.backfill || []).find((r) => r.id === id);
    if (row) {
      Object.assign(row, updates);
      db.write();
    }
    return row;
  },

  // Add sync error
  addSyncError(syncId, error) {
    db.data.sync_errors.push({
      id: db.data.sync_errors.length + 1,
      sync_id: syncId,
      ...error,
      created_at: new Date().toISOString(),
    });
    return db.write();
  },

  // ===== Site surveys (recee team submissions) =====

  getSiteSurveys() {
    return (db.data.site_surveys || []).slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  addSiteSurvey(data) {
    if (!db.data.site_surveys) db.data.site_surveys = [];
    const id = Math.max(0, ...db.data.site_surveys.map((s) => s.id || 0)) + 1;
    const record = {
      id,
      ...data,
      status: data.status || 'new',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.data.site_surveys.push(record);
    db.write();
    return record;
  },

  updateSiteSurvey(id, updates) {
    const survey = (db.data.site_surveys || []).find((s) => s.id === Number(id));
    if (!survey) return null;
    Object.assign(survey, updates, { updated_at: new Date().toISOString() });
    db.write();
    return survey;
  },

  deleteSiteSurvey(id) {
    const before = (db.data.site_surveys || []).length;
    db.data.site_surveys = (db.data.site_surveys || []).filter((s) => s.id !== Number(id));
    if (db.data.site_surveys.length === before) return false;
    db.write();
    return true;
  },

  // ===== Projects (brand campaigns: printables, status, payments, delivery) =====

  getProjects() {
    return (db.data.projects || []).filter((p) => !p.is_parent).slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },
  addAuditLog(entry) {
    if (!db.data.audit_log) db.data.audit_log = [];
    const row = { id: Math.max(0, ...db.data.audit_log.map(x=>x.id||0)) + 1, at: new Date().toISOString(), ...entry };
    db.data.audit_log.push(row); return row;
  },
  getAuditLog(filter={}) {
    let rows = (db.data.audit_log||[]).slice().reverse();
    if (filter.project_id != null) rows = rows.filter(r=>Number(r.project_id)===Number(filter.project_id));
    if (filter.booking_id != null) rows = rows.filter(r=>String(r.booking_id)===String(filter.booking_id));
    return rows;
  },
  getBookingLocations(projectId) { return (db.data.booking_locations||[]).filter(r=>Number(r.project_id)===Number(projectId)); },
  upsertBookingLocations(projectId, locations=[]) {
    if (!db.data.booking_locations) db.data.booking_locations=[];
    db.data.booking_locations = db.data.booking_locations.filter(r=>Number(r.project_id)!==Number(projectId));
    const now=new Date().toISOString();
    for (const loc of locations) {
      const id=Math.max(0,...db.data.booking_locations.map(x=>x.id||0))+1;
      db.data.booking_locations.push({ id, project_id:Number(projectId), status: loc.status||'planned', created_at:now, updated_at:now, ...loc });
    }
    return this.getBookingLocations(projectId);
  },
  updateBookingLocation(projectId, locId, updates) {
    const row=(db.data.booking_locations||[]).find(r=>Number(r.project_id)===Number(projectId)&&Number(r.id)===Number(locId));
    if (!row) return null; Object.assign(row, updates, {updated_at:new Date().toISOString()}); return row;
  },
  getAssignments(projectId) { return (db.data.booking_assignments||[]).filter(r=>Number(r.project_id)===Number(projectId)); },
  addAssignment(data) { if(!db.data.booking_assignments) db.data.booking_assignments=[]; const row={id:Math.max(0,...db.data.booking_assignments.map(x=>x.id||0))+1, created_at:new Date().toISOString(), ...data}; db.data.booking_assignments.push(row); return row; },
  getReceeItems(projectId) { return (db.data.booking_recee||[]).filter(r=>Number(r.project_id)===Number(projectId)); },
  addReceeItem(data) { if(!db.data.booking_recee) db.data.booking_recee=[]; const row={id:Math.max(0,...db.data.booking_recee.map(x=>x.id||0))+1,status:data.status||'pending_assignment', created_at:new Date().toISOString(), updated_at:new Date().toISOString(), ...data}; db.data.booking_recee.push(row); return row; },
  updateReceeItem(projectId, id, updates) { const row=(db.data.booking_recee||[]).find(r=>Number(r.project_id)===Number(projectId)&&Number(r.id)===Number(id)); if(!row) return null; Object.assign(row, updates,{updated_at:new Date().toISOString()}); return row; },
  getExecutionUpdates(projectId) { return (db.data.execution_updates||[]).filter(r=>Number(r.project_id)===Number(projectId)).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at)); },
  addExecutionUpdate(data) { if(!db.data.execution_updates) db.data.execution_updates=[]; const row={id:Math.max(0,...db.data.execution_updates.map(x=>x.id||0))+1, created_at:new Date().toISOString(), ...data}; db.data.execution_updates.push(row); return row; },
  getProofItems(projectId) { return (db.data.proof_of_work||[]).filter(r=>Number(r.project_id)===Number(projectId)).sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)); },
  addProofItem(data) { if(!db.data.proof_of_work) db.data.proof_of_work=[]; const row={id:Math.max(0,...db.data.proof_of_work.map(x=>x.id||0))+1,status:data.status||'submitted', created_at:new Date().toISOString(), updated_at:new Date().toISOString(), ...data}; db.data.proof_of_work.push(row); return row; },
  updateProofItem(projectId, id, updates) { const row=(db.data.proof_of_work||[]).find(r=>Number(r.project_id)===Number(projectId)&&Number(r.id)===Number(id)); if(!row) return null; Object.assign(row, updates,{updated_at:new Date().toISOString()}); return row; },
  getCampaignReport(projectId) { return (db.data.campaign_reports||[]).find(r=>Number(r.project_id)===Number(projectId)) || null; },
  upsertCampaignReport(projectId, updates) { if(!db.data.campaign_reports) db.data.campaign_reports=[]; let row=this.getCampaignReport(projectId); const now=new Date().toISOString(); if(!row){ row={id:Math.max(0,...db.data.campaign_reports.map(x=>x.id||0))+1, project_id:Number(projectId), created_at:now, updated_at:now, status:'draft', ...updates}; db.data.campaign_reports.push(row);} else { Object.assign(row, updates,{updated_at:now}); } return row; },
  getPaymentReminders(projectId) { return (db.data.payment_reminders||[]).filter(r=>Number(r.project_id)===Number(projectId)); },
  addPaymentReminder(data) { if(!db.data.payment_reminders) db.data.payment_reminders=[]; const row={id:Math.max(0,...db.data.payment_reminders.map(x=>x.id||0))+1, status:'pending', created_at:new Date().toISOString(), ...data}; db.data.payment_reminders.push(row); return row; },
  updatePaymentReminder(id, updates) { const row=(db.data.payment_reminders||[]).find(r=>Number(r.id)===Number(id)); if(!row) return null; Object.assign(row, updates,{updated_at:new Date().toISOString()}); return row; },


  getChildProjects(parentId) {
    return (db.data.projects || []).filter((p) => Number(p.parent_project_id) === Number(parentId)).slice().sort((a, b) => String(a.city || '').localeCompare(String(b.city || '')));
  },

  getProjectById(id) {
    return (db.data.projects || []).find((p) => p.id === Number(id)) || null;
  },

  getPrintables(projectId) {
    const project = this.getProjectById(projectId);
    const rows = Array.isArray(project?.printables) ? project.printables : [];
    return rows.slice().sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0) || (Number(b.id) || 0) - (Number(a.id) || 0));
  },

  getPrintableById(projectId, printableId) {
    return this.getPrintables(projectId).find((row) => Number(row.id) === Number(printableId)) || null;
  },

  addProject(data) {
    if (!db.data.projects) db.data.projects = [];
    const id = Math.max(0, ...(db.data.projects || []).map((p) => p.id || 0)) + 1;
    // generate project number via helper (dbHelpers not available here? use inline)
    const maxN = (db.data.projects || []).reduce((m, p) => {
      const n = parseInt(String(p.project_number || '').replace(/\\D/g, ''), 10);
      return Number.isFinite(n) && n > m ? n : m;
    }, 0);
    const project_number = data.project_number || `PRJ-${String(maxN + 1).padStart(5, '0')}`;
    const record = {
      id,
      project_number,
      company_id: data.company_id != null ? Number(data.company_id) : null,
      lead_id: data.lead_id != null ? Number(data.lead_id) : null,
       brand_id: data.brand_id != null ? Number(data.brand_id) : null,
       brand: data.brand || '',
       category_id: data.category_id != null ? Number(data.category_id) : null,
       category: data.category || '',
       parent_project_id: data.parent_project_id != null && data.parent_project_id !== '' ? Number(data.parent_project_id) : null,
       is_parent: data.is_parent === true || data.is_parent === 'true',
       city: data.city || '',
       name: data.name || '',
      description: data.description || '',
      status: data.status || 'draft',
      project_value: Number(data.project_value) || 0,
      currency: data.currency || 'INR',
      start_date: data.start_date || null,
      expected_end_date: data.expected_end_date || null,
      actual_end_date: data.actual_end_date || null,
      primary_project_manager_id: data.primary_project_manager_id != null ? Number(data.primary_project_manager_id) : null,
      project_manager_ids: Array.isArray(data.project_manager_ids) ? data.project_manager_ids.map(Number) : [],
      team_member_ids: Array.isArray(data.team_member_ids) ? data.team_member_ids.map(Number) : [],
      printables: Array.isArray(data.printables) ? data.printables : [],
      payment_amount: Number(data.payment_amount) || 0,
      payment_status: data.payment_status || 'unpaid',
      payment_reference: data.payment_reference || '',
      payment_date: data.payment_date || null,
      delivery_charge: Number(data.delivery_charge) || 0,
      delivery_payment_status: data.delivery_payment_status || 'unpaid',
      delivery_payment_reference: data.delivery_payment_reference || '',
      delivery_payment_date: data.delivery_payment_date || null,
      notes: data.notes || '',
      created_by: data.created_by || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.data.projects.push(record);
    db.write();
    return record;
  },

  updateProject(id, updates) {
    const project = (db.data.projects || []).find((p) => p.id === Number(id));
    if (!project) return null;
    const allowed = [
      'brand', 'brand_id', 'name', 'description', 'status', 'printables',
      'project_value', 'currency', 'start_date', 'expected_end_date', 'actual_end_date',
      'primary_project_manager_id', 'project_manager_ids', 'team_member_ids', 'company_id', 'lead_id',
      'payment_amount', 'payment_status', 'payment_reference', 'payment_date',
      'delivery_charge', 'delivery_payment_status', 'delivery_payment_reference', 'delivery_payment_date',
      'notes', 'parent_project_id', 'is_parent', 'city',
    ];
    for (const key of allowed) {
      if (updates[key] !== undefined) {
        if (key === 'payment_amount' || key === 'delivery_charge' || key === 'project_value') project[key] = Number(updates[key]) || 0;
        else if (key === 'project_manager_ids' || key === 'team_member_ids') project[key] = Array.isArray(updates[key]) ? updates[key].map(Number) : project[key];
        else if (key === 'primary_project_manager_id' || key === 'company_id' || key === 'lead_id' || key === 'brand_id' || key === 'parent_project_id') project[key] = updates[key] == null || updates[key] === '' ? null : Number(updates[key]);
        else if (key === 'is_parent') project[key] = updates[key] === true || updates[key] === 'true';
        else project[key] = updates[key];
      }
    }
    project.updated_at = new Date().toISOString();
    db.write();
    return project;
  },

  deleteProject(id) {
    const before = (db.data.projects || []).length;
    db.data.projects = (db.data.projects || []).filter((p) => p.id !== Number(id));
    if (db.data.projects.length === before) return false;
    db.write();
    return true;
  },

  async createPrintableWithStep(projectId, printableData, stepData = {}) {
    const project = this.getProjectById(projectId);
    if (!project) throw new Error('Project not found');
    if (!Array.isArray(project.printables)) project.printables = [];
    if (!Array.isArray(db.data.project_steps)) db.data.project_steps = [];
    const allPrintables = (db.data.projects || []).flatMap((row) => (Array.isArray(row.printables) ? row.printables : []));
    const id = Math.max(0, ...allPrintables.map((row) => Number(row.id) || 0)) + 1;
    const now = new Date().toISOString();
    const printable = {
      id,
      project_id: Number(project.id),
      file_url: printableData.file_url || '',
      file_name: printableData.file_name || '',
      file_mime_type: printableData.file_mime_type || 'application/pdf',
      file_size: Number(printableData.file_size) || 0,
      category: printableData.category,
      vendor_id: Number(printableData.vendor_id),
      vendor_name: printableData.vendor_name || '',
      status: printableData.status || 'assigned',
      notes: printableData.notes || '',
      created_by: printableData.created_by ?? null,
      created_by_name: printableData.created_by_name || '',
      created_at: now,
      updated_at: now,
    };
    const existingSteps = db.data.project_steps.filter((step) => Number(step.project_id) === Number(project.id));
    const stepId = Math.max(0, ...db.data.project_steps.map((step) => Number(step.id) || 0)) + 1;
    const order = stepData.order != null ? Number(stepData.order) : (existingSteps.length ? Math.max(...existingSteps.map((step) => Number(step.order) || 0)) + 1 : 1);
    const step = {
      id: stepId,
      project_id: Number(project.id),
      printable_id: id,
      name: stepData.name || printableStepName(printable.file_name),
      description: stepData.description || printableStepDescription(printable),
      order,
      status: stepData.status || 'pending',
      assigned_to: stepData.assigned_to != null ? Number(stepData.assigned_to) : null,
      vendor_id: printable.vendor_id,
      vendor_services: [],
      due_date: stepData.due_date || null,
      started_at: null,
      completed_at: null,
      notes: stepData.notes || '',
      attachments: [],
      created_at: now,
      updated_at: now,
    };
    printable.process_step_id = step.id;
    project.printables.push(printable);
    db.data.project_steps.push(step);
    project.updated_at = now;
    try {
      await db.write();
    } catch (error) {
      project.printables = project.printables.filter((row) => row !== printable);
      db.data.project_steps = db.data.project_steps.filter((row) => row !== step);
      throw error;
    }
    return { printable, step };
  },

  async updatePrintable(projectId, printableId, updates) {
    const project = this.getProjectById(projectId);
    if (!project) throw new Error('Project not found');
    const printable = this.getPrintableById(project.id, printableId);
    if (!printable) throw new Error('Printable not found');
    const previous = { ...printable };
    const allowed = ['file_url', 'file_name', 'file_mime_type', 'file_size', 'category', 'vendor_id', 'vendor_name', 'status', 'notes'];
    for (const key of allowed) {
      if (updates[key] === undefined) continue;
      if (key === 'vendor_id') printable[key] = Number(updates[key]);
      else if (key === 'file_size') printable[key] = Number(updates[key]) || 0;
      else printable[key] = updates[key];
    }
    const now = new Date().toISOString();
    printable.updated_at = now;
    project.updated_at = now;
    const step = (db.data.project_steps || []).find((row) => Number(row.printable_id) === Number(printable.id) && Number(row.project_id) === Number(project.id));
    const stepBefore = step ? { ...step } : null;
    if (step && (updates.file_name !== undefined || updates.category !== undefined || updates.vendor_id !== undefined)) {
      step.name = printableStepName(printable.file_name);
      step.description = printableStepDescription(printable);
      if (updates.vendor_id !== undefined) step.vendor_id = printable.vendor_id;
      step.updated_at = now;
    }
    try {
      await db.write();
    } catch (error) {
      Object.assign(printable, previous);
      if (step && stepBefore) Object.assign(step, stepBefore);
      throw error;
    }
    return { printable, step };
  },

  async deletePrintable(projectId, printableId) {
    const project = this.getProjectById(projectId);
    if (!project || !Array.isArray(project.printables)) return null;
    const index = project.printables.findIndex((row) => Number(row.id) === Number(printableId));
    if (index < 0) return null;
    const previousSteps = db.data.project_steps;
    const [removed] = project.printables.splice(index, 1);
    db.data.project_steps = (db.data.project_steps || []).filter((step) => !(Number(step.printable_id) === Number(removed.id) && Number(step.project_id) === Number(project.id)));
    project.updated_at = new Date().toISOString();
    try {
      await db.write();
    } catch (error) {
      project.printables.splice(index, 0, removed);
      db.data.project_steps = previousSteps;
      throw error;
    }
    return removed;
  },

  getCategories(filters = {}) {
    let rows = (db.data.categories || []).slice();
    if (filters.type) rows = rows.filter((row) => (row.type || 'brand') === filters.type);
    return rows.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
  },

  getCategoryById(id) {
    return (db.data.categories || []).find((row) => row.id === Number(id)) || null;
  },

  addCategory(data) {
    if (!db.data.categories) db.data.categories = [];
    const id = Math.max(0, ...db.data.categories.map((row) => row.id || 0)) + 1;
    const now = new Date().toISOString();
    const record = {
      id,
      name: String(data.name || '').trim(),
      description: String(data.description || '').trim(),
      type: data.type === 'vendor' ? 'vendor' : 'brand',
      status: data.status === 'inactive' ? 'inactive' : 'active',
      created_at: now,
      updated_at: now,
    };
    db.data.categories.push(record);
    db.write();
    return record;
  },

  updateCategory(id, updates) {
    const category = this.getCategoryById(id);
    if (!category) return null;
    for (const key of ['name', 'description', 'status', 'type']) {
      if (updates[key] !== undefined) category[key] = updates[key];
    }
    if (category.type !== 'vendor') category.type = 'brand';
    category.updated_at = new Date().toISOString();
    db.write();
    return category;
  },

  deleteCategory(id) {
    const before = (db.data.categories || []).length;
    db.data.categories = (db.data.categories || []).filter((row) => row.id !== Number(id));
    db.write();
    return (db.data.categories || []).length !== before;
  },

  getBrands(filters = {}) {
    let rows = db.data.brands || [];
    if (filters.status) rows = rows.filter((row) => row.status === filters.status);
    if (filters.search) {
      const q = String(filters.search).toLowerCase();
      rows = rows.filter((row) => [row.name, row.code, row.category, row.description].some((value) => String(value || '').toLowerCase().includes(q)));
    }
    return rows.slice().sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
  },

  getBrandById(id) {
    return (db.data.brands || []).find((row) => row.id === Number(id)) || null;
  },

  getBrandByCode(code) {
    const key = String(code || '').trim().toUpperCase();
    if (!key) return null;
    return (db.data.brands || []).find((row) => String(row.code || '').trim().toUpperCase() === key) || null;
  },

  addBrand(data) {
    if (!db.data.brands) db.data.brands = [];
    const id = Math.max(0, ...db.data.brands.map((row) => row.id || 0)) + 1;
    const now = new Date().toISOString();
    const record = {
      id,
      name: String(data.name || '').trim(),
      code: String(data.code || '').trim().toUpperCase(),
      category: String(data.category || '').trim(),
      description: String(data.description || '').trim(),
      contact_name: String(data.contact_name || '').trim(),
      contact_phone: String(data.contact_phone || '').trim(),
      contact_email: String(data.contact_email || '').trim(),
      status: data.status || 'active',
      created_at: now,
      updated_at: now,
    };
    db.data.brands.push(record);
    db.write();
    return record;
  },

  updateBrand(id, updates) {
    const brand = this.getBrandById(id);
    if (!brand) return null;
    const allowed = ['name', 'code', 'category', 'description', 'contact_name', 'contact_phone', 'contact_email', 'status'];
    for (const key of allowed) {
      if (updates[key] === undefined) continue;
      brand[key] = key === 'code' ? String(updates[key] || '').trim().toUpperCase() : String(updates[key] ?? '').trim();
    }
    brand.updated_at = new Date().toISOString();
    db.write();
    return brand;
  },

  normalizeStoreCode(code) {
    return String(code || '').trim().toUpperCase().replace(/\s+/g, '');
  },

  getBrandStores(filters = {}) {
    let rows = db.data.brand_stores || [];
    if (filters.brandId != null && filters.brandId !== '') rows = rows.filter((row) => Number(row.brand_id) === Number(filters.brandId));
    if (filters.status) rows = rows.filter((row) => row.status === filters.status);
    if (filters.location_status) rows = rows.filter((row) => (row.location_status || 'needs_review') === filters.location_status);
    if (filters.includeInactive !== true) rows = rows.filter((row) => (row.status || 'active') === 'active');
    if (filters.search) {
      const q = String(filters.search).toLowerCase();
      rows = rows.filter((row) => [row.store_code, row.store_name, row.address, row.city, row.state, row.pincode, row.contact_name].some((value) => String(value || '').toLowerCase().includes(q)));
    }
    if (filters.city) rows = rows.filter((row) => String(row.city || '').toLowerCase().includes(String(filters.city).trim().toLowerCase()));
    if (filters.state) rows = rows.filter((row) => String(row.state || '').toLowerCase().includes(String(filters.state).trim().toLowerCase()));
    if (filters.pincode) rows = rows.filter((row) => String(row.pincode || '').includes(String(filters.pincode).trim()));
    return rows.slice().sort((a, b) => String(a.store_code || '').localeCompare(String(b.store_code || '')));
  },

  getBrandStoreById(id) {
    return (db.data.brand_stores || []).find((row) => row.id === Number(id)) || null;
  },

  getBrandStoreByCode(brandId, code) {
    const key = this.normalizeStoreCode(code);
    if (!key) return null;
    return (db.data.brand_stores || []).find((row) => Number(row.brand_id) === Number(brandId) && this.normalizeStoreCode(row.store_code) === key) || null;
  },

  cleanBrandStore(data) {
    const latitude = cleanCoordinateNumber(data.latitude);
    const longitude = cleanCoordinateNumber(data.longitude);
    const usable = latitude != null && longitude != null && !(latitude === 0 && longitude === 0)
      && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
    const status = ['verified', 'resolved', 'needs_review'].includes(data.location_status)
      ? data.location_status
      : usable ? 'verified' : 'needs_review';
    return {
      brand_id: data.brand_id != null ? Number(data.brand_id) : null,
      store_code: this.normalizeStoreCode(data.store_code || data.code),
      store_name: String(data.store_name || data.name || '').trim(),
      address: String(data.address || '').trim(),
      city: String(data.city || '').trim(),
      state: String(data.state || '').trim(),
      pincode: String(data.pincode || data.pin_code || '').trim(),
      google_maps_url: String(data.google_maps_url || data.google_maps_link || data.gmap_link || '').trim(),
      latitude: usable ? latitude : null,
      longitude: usable ? longitude : null,
      location_status: usable ? status : 'needs_review',
      location_verified: usable && status !== 'needs_review',
      geocoding_provider: data.geocoding_provider || null,
      geocoding_place_id: data.geocoding_place_id || null,
      geocoding_accuracy: data.geocoding_accuracy || null,
      geocoded_at: data.geocoded_at || null,
      coordinate_source: data.coordinate_source || null,
      contact_name: String(data.contact_name || '').trim(),
      contact_phone: String(data.contact_phone || '').trim(),
      email: String(data.email || '').trim(),
      status: data.status || 'active',
      updated_by: data.updated_by ?? null,
      updated_by_name: String(data.updated_by_name || '').trim(),
    };
  },

  addBrandStore(data, actor = null) {
    if (!db.data.brand_stores) db.data.brand_stores = [];
    const clean = this.cleanBrandStore({ ...data, updated_by: actor?.id || data.updated_by || null, updated_by_name: actor?.name || data.updated_by_name || '' });
    if (!clean.brand_id || !clean.store_code) return null;
    if (this.getBrandStoreByCode(clean.brand_id, clean.store_code)) return null;
    const id = Math.max(0, ...db.data.brand_stores.map((row) => row.id || 0)) + 1;
    const now = new Date().toISOString();
    const record = { id, ...clean, created_at: now, updated_at: now };
    db.data.brand_stores.push(record);
    this.addBrandStoreHistory(record.id, 'store_created', actor, null, record);
    db.write();
    return record;
  },

  updateBrandStore(id, updates, actor = null) {
    const store = this.getBrandStoreById(id);
    if (!store) return null;
    const before = { ...store };
    const clean = this.cleanBrandStore({ ...store, ...updates, updated_by: actor?.id || store.updated_by || null, updated_by_name: actor?.name || store.updated_by_name || '' });
    Object.assign(store, clean, { updated_at: new Date().toISOString() });
    this.addBrandStoreHistory(store.id, 'store_updated', actor, before, store);
    db.write();
    return store;
  },

  setBrandStoreStatus(id, status, actor = null) {
    const store = this.getBrandStoreById(id);
    if (!store) return null;
    const before = { ...store };
    store.status = status;
    store.updated_at = new Date().toISOString();
    this.addBrandStoreHistory(store.id, status === 'inactive' ? 'store_deactivated' : 'store_reactivated', actor, before, store);
    db.write();
    return store;
  },

  applyBrandStoreLocationUpdates(updates, actor = null) {
    const changed = [];
    const now = new Date().toISOString();
    for (const update of updates || []) {
      const store = this.getBrandStoreById(update.id);
      if (!store) continue;
      const before = { ...store };
      const clean = this.cleanBrandStore({ ...store, ...update, updated_by: actor?.id || update.updated_by || null, updated_by_name: actor?.name || update.updated_by_name || '' });
      Object.assign(store, clean, { updated_at: now });
      this.addBrandStoreHistory(store.id, 'location_resolved', actor, before, store);
      changed.push(store.id);
    }
    if (changed.length) db.write();
    return changed;
  },

  addBrandStoreHistory(storeId, action, actor = null, before = null, after = null) {
    if (!db.data.brand_store_history) db.data.brand_store_history = [];
    const id = Math.max(0, ...db.data.brand_store_history.map((row) => row.id || 0)) + 1;
    db.data.brand_store_history.push({
      id,
      brand_store_id: Number(storeId),
      action,
      actor_id: actor?.id || null,
      actor_name: actor?.name || '',
      before: before || null,
      after: after || null,
      created_at: new Date().toISOString(),
    });
  },

  getBrandStoreHistory(storeId) {
    return (db.data.brand_store_history || [])
      .filter((row) => Number(row.brand_store_id) === Number(storeId))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at) || b.id - a.id);
  },

  applyBrandStoreImport(brandId, rows, actor = null) {
    if (!db.data.brand_stores) db.data.brand_stores = [];
    const now = new Date().toISOString();
    const seen = new Set();
    const created = [];
    const updated = [];
    const deactivated = [];
    for (const item of rows || []) {
      const clean = this.cleanBrandStore({ ...item, brand_id: brandId });
      const key = this.normalizeStoreCode(clean.store_code);
      if (!key) continue;
      seen.add(key);
      const existing = this.getBrandStoreByCode(brandId, key);
      if (existing) {
        const before = { ...existing };
        Object.assign(existing, clean, { updated_at: now });
        this.addBrandStoreHistory(existing.id, 'store_updated', actor, before, existing);
        updated.push(existing.id);
      } else {
        const id = Math.max(0, ...db.data.brand_stores.map((row) => row.id || 0)) + 1;
        const record = { id, ...clean, created_at: now, updated_at: now };
        db.data.brand_stores.push(record);
        this.addBrandStoreHistory(record.id, 'store_created', actor, null, record);
        created.push(record.id);
      }
    }
    for (const store of db.data.brand_stores) {
      if (Number(store.brand_id) !== Number(brandId) || seen.has(this.normalizeStoreCode(store.store_code))) continue;
      if ((store.status || 'active') === 'inactive') continue;
      const before = { ...store };
      store.status = 'inactive';
      store.updated_at = now;
      this.addBrandStoreHistory(store.id, 'store_deactivated', actor, before, store);
      deactivated.push(store.id);
    }
    db.write();
    return { created, updated, deactivated };
  },

  addBrandStoreImport(data) {
    if (!db.data.brand_store_imports) db.data.brand_store_imports = [];
    const id = Math.max(0, ...db.data.brand_store_imports.map((row) => row.id || 0)) + 1;
    const record = {
      id,
      brand_id: data.brand_id != null ? Number(data.brand_id) : null,
      filename: String(data.filename || '').trim(),
      uploaded_by: data.uploaded_by || null,
      uploaded_by_name: data.uploaded_by_name || '',
      uploaded_at: new Date().toISOString(),
      total_rows: Number(data.total_rows) || 0,
      valid_rows: Number(data.valid_rows) || 0,
      created_count: Number(data.created_count) || 0,
      updated_count: Number(data.updated_count) || 0,
      deactivated_count: Number(data.deactivated_count) || 0,
      invalid_count: Number(data.invalid_count) || 0,
      issues: Array.isArray(data.issues) ? data.issues : [],
      status: data.status || 'completed',
    };
    db.data.brand_store_imports.push(record);
    db.write();
    return record;
  },

  getBrandStoreImports(brandId) {
    return (db.data.brand_store_imports || [])
      .filter((row) => brandId == null || Number(row.brand_id) === Number(brandId))
      .sort((a, b) => new Date(b.uploaded_at) - new Date(a.uploaded_at) || b.id - a.id);
  },

  getVehicles(filters = {}) {
    let rows = db.data.vehicles || [];
    if (filters.status) rows = rows.filter((row) => row.status === filters.status);
    if (filters.search) {
      const q = String(filters.search).toLowerCase();
      rows = rows.filter((row) => [row.registration_number, row.type, row.notes].some((value) => String(value || '').toLowerCase().includes(q)));
    }
    return rows.slice().sort((a, b) => String(a.registration_number || '').localeCompare(String(b.registration_number || '')));
  },

  getVehicleById(id) {
    return (db.data.vehicles || []).find((row) => row.id === Number(id)) || null;
  },

  addVehicle(data) {
    if (!db.data.vehicles) db.data.vehicles = [];
    const id = Math.max(0, ...db.data.vehicles.map((row) => row.id || 0)) + 1;
    const now = new Date().toISOString();
    const record = {
      id,
      registration_number: String(data.registration_number || '').trim(),
      type: String(data.type || '').trim(),
      capacity: data.capacity != null && data.capacity !== '' ? Number(data.capacity) : null,
      status: data.status || 'active',
      notes: String(data.notes || '').trim(),
      created_at: now,
      updated_at: now,
    };
    db.data.vehicles.push(record);
    db.write();
    return record;
  },

  updateVehicle(id, updates) {
    const vehicle = this.getVehicleById(id);
    if (!vehicle) return null;
    const allowed = ['registration_number', 'type', 'capacity', 'status', 'notes'];
    for (const key of allowed) {
      if (updates[key] === undefined) continue;
      vehicle[key] = key === 'capacity' ? (updates[key] === '' ? null : Number(updates[key])) : String(updates[key] ?? '').trim();
    }
    vehicle.updated_at = new Date().toISOString();
    db.write();
    return vehicle;
  },

  getDeliveriesByProject(projectId) {
    return (db.data.deliveries || [])
      .filter((d) => Number(d.project_id) === Number(projectId))
      .sort((a, b) => new Date(a.delivery_date || a.created_at) - new Date(b.delivery_date || b.created_at) || a.id - b.id);
  },

  getDeliveryById(id) {
    return (db.data.deliveries || []).find((d) => d.id === Number(id)) || null;
  },

  addDelivery(data) {
    if (!db.data.deliveries) db.data.deliveries = [];
    const id = Math.max(0, ...db.data.deliveries.map((d) => d.id || 0)) + 1;
    const maxNumber = (db.data.deliveries || []).reduce((m, d) => {
      const n = parseInt(String(d.delivery_number || '').replace(/\D/g, ''), 10);
      return Number.isFinite(n) && n > m ? n : m;
    }, 0);
    const now = new Date().toISOString();
    const record = {
      id,
      delivery_number: data.delivery_number || `DEL-${String(maxNumber + 1).padStart(3, '0')}`,
      project_id: data.project_id != null ? Number(data.project_id) : null,
      brand_id: data.brand_id != null ? Number(data.brand_id) : null,
      delivery_date: data.delivery_date || null,
      start_location_id: cleanLocationRef(data.start_location_id),
      end_location_id: cleanLocationRef(data.end_location_id),
      status: data.status || 'planned',
      notes: data.notes || '',
      created_by: data.created_by || null,
      created_at: now,
      updated_at: now,
    };
    db.data.deliveries.push(record);
    db.write();
    return record;
  },

  updateDelivery(id, updates) {
    const delivery = this.getDeliveryById(id);
    if (!delivery) return null;
    const allowed = ['delivery_number', 'delivery_date', 'start_location_id', 'end_location_id', 'status', 'notes'];
    for (const key of allowed) {
      if (updates[key] === undefined) continue;
      if (key === 'start_location_id' || key === 'end_location_id') delivery[key] = cleanLocationRef(updates[key]);
      else delivery[key] = updates[key];
    }
    delivery.updated_at = new Date().toISOString();
    db.write();
    return delivery;
  },

  deleteDelivery(id) {
    const before = (db.data.deliveries || []).length;
    db.data.deliveries = (db.data.deliveries || []).filter((d) => d.id !== Number(id));
    if (db.data.deliveries.length === before) return false;
    const routeIds = (db.data.delivery_routes || []).filter((r) => Number(r.delivery_id) === Number(id)).map((r) => r.id);
    const stopIds = (db.data.delivery_stops || []).filter((s) => routeIds.includes(s.route_id)).map((s) => s.id);
    db.data.delivery_stops = (db.data.delivery_stops || []).filter((s) => !stopIds.includes(s.id));
    db.data.delivery_proofs = (db.data.delivery_proofs || []).filter((p) => !stopIds.includes(p.delivery_stop_id));
    db.data.delivery_routes = (db.data.delivery_routes || []).filter((r) => Number(r.delivery_id) !== Number(id));
    db.write();
    return true;
  },

  getRoutesByDelivery(deliveryId) {
    return (db.data.delivery_routes || [])
      .filter((r) => Number(r.delivery_id) === Number(deliveryId))
      .sort((a, b) => a.id - b.id);
  },

  getRouteById(id) {
    return (db.data.delivery_routes || []).find((r) => r.id === Number(id)) || null;
  },

  addRoute(data) {
    if (!db.data.delivery_routes) db.data.delivery_routes = [];
    const id = Math.max(0, ...db.data.delivery_routes.map((r) => r.id || 0)) + 1;
    const now = new Date().toISOString();
    const record = {
      id,
      delivery_id: data.delivery_id != null ? Number(data.delivery_id) : null,
      route_number: data.route_number || `RT-${String(id).padStart(3, '0')}`,
      name: data.name || '',
      driver_id: data.driver_id != null ? Number(data.driver_id) : null,
      driver_name: data.driver_name || '',
      vehicle_id: data.vehicle_id != null && data.vehicle_id !== '' ? data.vehicle_id : null,
      route_status: data.route_status || 'planned',
      start_location_id: cleanLocationRef(data.start_location_id),
      start_location_snapshot: data.start_location_snapshot ?? null,
      end_location_id: cleanLocationRef(data.end_location_id),
      end_location_snapshot: data.end_location_snapshot ?? null,
      optimization_status: data.optimization_status || 'not_optimized',
      optimization_method: data.optimization_method ?? null,
      optimized_distance: Number(data.optimized_distance) || 0,
      optimized_duration: Number(data.optimized_duration) || 0,
      actual_distance: Number(data.actual_distance) || 0,
      started_at: data.started_at || null,
      completed_at: data.completed_at || null,
      current_latitude: data.current_latitude ?? null,
      current_longitude: data.current_longitude ?? null,
      last_seen_at: data.last_seen_at || null,
      tracking_status: data.tracking_status || 'off',
      created_at: now,
      updated_at: now,
    };
    db.data.delivery_routes.push(record);
    db.write();
    return record;
  },

  updateRoute(id, updates) {
    const route = this.getRouteById(id);
    if (!route) return null;
    const allowed = [
      'name', 'driver_id', 'driver_name', 'vehicle_id', 'route_status', 'start_location_id', 'start_location_snapshot', 'end_location_id', 'end_location_snapshot',
      'optimization_status', 'optimization_method', 'optimized_distance', 'optimized_duration', 'actual_distance',
      'started_at', 'completed_at', 'current_latitude', 'current_longitude', 'last_seen_at', 'tracking_status',
    ];
    for (const key of allowed) {
      if (updates[key] !== undefined) route[key] = updates[key];
    }
    route.updated_at = new Date().toISOString();
    db.write();
    return route;
  },

  deleteRoute(id) {
    const before = (db.data.delivery_routes || []).length;
    db.data.delivery_routes = (db.data.delivery_routes || []).filter((r) => r.id !== Number(id));
    if (db.data.delivery_routes.length === before) return false;
    const stopIds = (db.data.delivery_stops || []).filter((s) => Number(s.route_id) === Number(id)).map((s) => s.id);
    db.data.delivery_stops = (db.data.delivery_stops || []).filter((s) => !stopIds.includes(s.id));
    db.data.delivery_proofs = (db.data.delivery_proofs || []).filter((p) => !stopIds.includes(p.delivery_stop_id));
    db.write();
    return true;
  },

  getStopsByRoute(routeId) {
    return (db.data.delivery_stops || [])
      .filter((s) => Number(s.route_id) === Number(routeId))
      .sort((a, b) => (a.sequence_no || 0) - (b.sequence_no || 0) || a.id - b.id);
  },

  getStopById(id) {
    return (db.data.delivery_stops || []).find((s) => s.id === Number(id)) || null;
  },

  addStop(data) {
    return this.addStops([data])[0] || null;
  },

  addStops(items) {
    if (!db.data.delivery_stops) db.data.delivery_stops = [];
    const now = new Date().toISOString();
    const created = [];
    for (const data of items || []) {
      const id = Math.max(0, ...db.data.delivery_stops.map((s) => s.id || 0)) + 1;
      const sourceBrandStore = data.brand_store_id != null ? (db.data.brand_stores || []).find((store) => store.id === Number(data.brand_store_id)) : null;
      const sourceCoords = data.location_id != null
        ? coordsFromLocationRecord(this.getRecordById(data.location_id))
        : sourceBrandStore ? usableCoordinates(sourceBrandStore.latitude, sourceBrandStore.longitude) : null;
      const record = {
        id,
        route_id: data.route_id != null ? Number(data.route_id) : null,
        location_id: data.location_id != null ? Number(data.location_id) : null,
        brand_store_id: data.brand_store_id != null ? Number(data.brand_store_id) : null,
        store_code_snapshot: String(data.store_code_snapshot || '').trim(),
        store_name_snapshot: String(data.store_name_snapshot || '').trim(),
        address_snapshot: String(data.address_snapshot || '').trim(),
        latitude_snapshot: cleanCoordinateNumber(data.latitude_snapshot) ?? sourceCoords?.latitude ?? null,
        longitude_snapshot: cleanCoordinateNumber(data.longitude_snapshot) ?? sourceCoords?.longitude ?? null,
        sequence_no: data.sequence_no != null ? Number(data.sequence_no) : 0,
        status: data.status || 'pending',
        planned_arrival_at: data.planned_arrival_at || null,
        actual_arrival_at: data.actual_arrival_at || null,
        delivered_at: data.delivered_at || null,
        receiver_name: data.receiver_name || '',
        receiver_phone: data.receiver_phone || '',
        notes: data.notes || '',
        proof_required: data.proof_required !== false,
        created_at: now,
        updated_at: now,
      };
      db.data.delivery_stops.push(record);
      created.push(record);
    }
    db.write();
    return created;
  },

  updateStop(id, updates) {
    const stop = this.getStopById(id);
    if (!stop) return null;
    const allowed = [
      'sequence_no', 'status', 'planned_arrival_at', 'actual_arrival_at', 'delivered_at', 'receiver_name',
      'receiver_phone', 'notes', 'proof_required',
    ];
    for (const key of allowed) {
      if (updates[key] !== undefined) stop[key] = updates[key];
    }
    stop.updated_at = new Date().toISOString();
    db.write();
    return stop;
  },

  deleteStopsByRoute(routeId) {
    const before = (db.data.delivery_stops || []).length;
    db.data.delivery_stops = (db.data.delivery_stops || []).filter((s) => Number(s.route_id) !== Number(routeId));
    const removed = before - db.data.delivery_stops.length;
    if (removed) db.write();
    return removed;
  },

  getProofsByStop(stopId) {
    return (db.data.delivery_proofs || [])
      .filter((p) => Number(p.delivery_stop_id) === Number(stopId))
      .sort((a, b) => {
        if ((a.status === 'active') !== (b.status === 'active')) return a.status === 'active' ? -1 : 1;
        return new Date(b.created_at) - new Date(a.created_at) || b.id - a.id;
      });
  },

  getProofById(id) {
    return (db.data.delivery_proofs || []).find((p) => p.id === Number(id)) || null;
  },

  addProof(data) {
    if (!db.data.delivery_proofs) db.data.delivery_proofs = [];
    const id = Math.max(0, ...db.data.delivery_proofs.map((p) => p.id || 0)) + 1;
    const now = new Date().toISOString();
    const record = {
      id,
      delivery_stop_id: data.delivery_stop_id != null ? Number(data.delivery_stop_id) : null,
      file_url: data.file_url || '',
      original_filename: data.original_filename || '',
      mime_type: data.mime_type || '',
      file_size: Number(data.file_size) || 0,
      file_hash: data.file_hash || '',
      photo_taken_at: data.photo_taken_at || null,
      uploaded_at: now,
      uploaded_by: data.uploaded_by || null,
      uploaded_by_name: data.uploaded_by_name || '',
      metadata_available: !!data.metadata_available,
      exif_latitude: data.exif_latitude ?? null,
      exif_longitude: data.exif_longitude ?? null,
      exif_device: data.exif_device || '',
      exif_orientation: data.exif_orientation ?? null,
      verification_status: data.verification_status || 'pending',
      notes: data.notes || '',
      replaces_proof_id: data.replaces_proof_id ?? null,
      status: data.status || 'active',
      created_at: now,
      updated_at: now,
    };
    db.data.delivery_proofs.push(record);
    db.write();
    return record;
  },

  updateProof(id, updates) {
    const proof = this.getProofById(id);
    if (!proof) return null;
    const allowed = [
      'verification_status', 'notes', 'verified_by', 'verified_by_name', 'verified_at', 'rejected_by',
      'rejected_by_name', 'rejected_at', 'status', 'superseded_by',
    ];
    for (const key of allowed) {
      if (updates[key] !== undefined) proof[key] = updates[key];
    }
    proof.updated_at = new Date().toISOString();
    db.write();
    return proof;
  },

  deleteProof(id) {
    const before = (db.data.delivery_proofs || []).length;
    db.data.delivery_proofs = (db.data.delivery_proofs || []).filter((p) => p.id !== Number(id));
    const removed = before - db.data.delivery_proofs.length;
    if (removed) db.write();
    return removed > 0;
  },

  getProjectTeamMemberIds(projectId) {
    const project = this.getProjectById(projectId);
    if (!project) return [];
    const ids = new Set();
    for (const row of (db.data.project_team || [])) {
      if (Number(row.project_id) === Number(projectId)) ids.add(Number(row.member_id));
    }
    for (const id of (project.team_member_ids || [])) ids.add(Number(id));
    for (const id of (project.project_manager_ids || [])) ids.add(Number(id));
    if (project.primary_project_manager_id != null) ids.add(Number(project.primary_project_manager_id));
    if (project.created_by != null) ids.add(Number(project.created_by));
    return [...ids].filter((id) => Number.isFinite(id) && id > 0);
  },
  getProjectTeam(projectId) {
    return this.getProjectTeamMemberIds(projectId)
      .map((id) => {
        const user = this.getUserById(id);
        if (!user || user.is_team === false) return null;
        return {
          id,
          member_id: id,
          name: user.name || user.email,
          email: user.email || '',
          role: user.role || 'member',
          designation: user.designation || '',
          is_active: user.is_active !== false,
        };
      })
      .filter(Boolean);
  },
  isProjectTeamMember(projectId, memberId) {
    return this.getProjectTeamMemberIds(projectId).includes(Number(memberId));
  },
  setProjectTeam(projectId, memberIds, actor = null) {
    const project = this.getProjectById(projectId);
    if (!project) return null;
    if (!db.data.project_team) db.data.project_team = [];
    db.data.project_team = db.data.project_team.filter((row) => Number(row.project_id) !== Number(projectId));
    const now = new Date().toISOString();
    for (const raw of memberIds || []) {
      const id = Number(raw);
      const user = this.getUserById(id);
      if (!user || !user.is_team || user.is_active === false) continue;
      db.data.project_team.push({
        id: Math.max(0, ...db.data.project_team.map((r) => r.id || 0)) + 1,
        project_id: Number(projectId),
        member_id: id,
        member_name: user.name || user.email,
        added_by: actor?.id ?? null,
        added_by_name: actor?.name || '',
        added_at: now,
      });
    }
    project.team_member_ids = [...new Set((memberIds || []).map(Number))];
    project.updated_at = now;
    db.write();
    return this.getProjectTeam(projectId);
  },
  getProjectsForMember(memberId) {
    return (db.data.projects || []).filter((p) => this.isProjectTeamMember(p.id, memberId));
  },

  // ===== Project number helper =====
  nextProjectNumber() {
    const max = (db.data.projects || []).reduce((m, p) => {
      const n = parseInt(String(p.project_number || '').replace(/\D/g, ''), 10);
      return Number.isFinite(n) && n > m ? n : m;
    }, 0);
    return `PRJ-${String(max + 1).padStart(5, '0')}`;
  },

  // ===== Proposals =====
  getProposalsByProject(projectId) {
    return (db.data.proposals || []).filter((p) => Number(p.project_id) === Number(projectId)).sort((a, b) => (b.version || 0) - (a.version || 0));
  },
  getProposalById(id) {
    return (db.data.proposals || []).find((p) => p.id === Number(id)) || null;
  },
  addProposal(data) {
    if (!db.data.proposals) db.data.proposals = [];
    const id = Math.max(0, ...(db.data.proposals || []).map((p) => p.id || 0)) + 1;
    const existing = (db.data.proposals || []).filter((p) => Number(p.project_id) === Number(data.project_id));
    const version = existing.length ? Math.max(...existing.map((p) => p.version || 0)) + 1 : 1;
    // mark previous current false
    existing.forEach((p) => { p.is_current = false; });
    const record = {
      id,
      proposal_number: data.proposal_number || `PROP-${id}`,
      project_id: Number(data.project_id),
      version,
      is_current: true,
      status: data.status || 'draft',
      line_items: Array.isArray(data.line_items) ? data.line_items : [],
      subtotal: Number(data.subtotal) || 0,
      discount: Number(data.discount) || 0,
      tax: Number(data.tax) || 0,
      tax_rate: Number(data.tax_rate) || 0,
      total: Number(data.total) || 0,
      terms: data.terms || '',
      notes: data.notes || '',
      valid_until: data.valid_until || null,
      created_by: data.created_by || null,
      approved_by: null,
      approved_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.data.proposals.push(record);
    db.write();
    return record;
  },
  updateProposal(id, updates) {
    const p = (db.data.proposals || []).find((x) => x.id === Number(id));
    if (!p) return null;
    const allowed = ['status','line_items','subtotal','discount','tax','tax_rate','total','terms','notes','valid_until','is_current'];
    for (const k of allowed) if (updates[k] !== undefined) {
      if (['subtotal','discount','tax','total'].includes(k)) p[k] = Number(updates[k]) || 0;
      else p[k] = updates[k];
    }
    p.updated_at = new Date().toISOString();
    db.write();
    return p;
  },
  approveProposal(id, approvedBy) {
    const p = (db.data.proposals || []).find((x) => x.id === Number(id));
    if (!p) return null;
    p.status = 'approved';
    p.approved_by = approvedBy || null;
    p.approved_at = new Date().toISOString();
    p.updated_at = new Date().toISOString();
    db.write();
    return p;
  },
  deleteProposal(id) {
    if (!db.data.proposals) return false;
    const before = db.data.proposals.length;
    db.data.proposals = db.data.proposals.filter((x) => Number(x.id) !== Number(id));
    if (db.data.proposals.length === before) return false;
    db.write();
    return true;
  },

  // ===== Project steps =====
  getStepsByProject(projectId) {
    return (db.data.project_steps || []).filter((s) => Number(s.project_id) === Number(projectId)).sort((a, b) => (a.order || 0) - (b.order || 0));
  },
  getStepById(id) {
    return (db.data.project_steps || []).find((s) => s.id === Number(id)) || null;
  },
  addStep(data) {
    if (!db.data.project_steps) db.data.project_steps = [];
    const id = Math.max(0, ...(db.data.project_steps || []).map((s) => s.id || 0)) + 1;
    const existing = (db.data.project_steps || []).filter((s) => Number(s.project_id) === Number(data.project_id));
    const order = data.order != null ? Number(data.order) : (existing.length ? Math.max(...existing.map((s) => s.order || 0)) + 1 : 1);
    const record = {
      id,
      project_id: Number(data.project_id),
      name: data.name || '',
      description: data.description || '',
      order,
      status: data.status || 'pending',
      assigned_to: data.assigned_to != null ? Number(data.assigned_to) : null,
      vendor_id: data.vendor_id != null ? Number(data.vendor_id) : null,
      vendor_services: Array.isArray(data.vendor_services) ? data.vendor_services.map((s) => String(s || '').trim()).filter(Boolean) : [],
      payment_required: data.payment_required === true || data.payment_required === 'true',
      due_date: data.due_date || null,
      started_at: null,
      completed_at: null,
      notes: data.notes || '',
      attachments: Array.isArray(data.attachments) ? data.attachments : [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.data.project_steps.push(record);
    db.write();
    return record;
  },
  updateStep(id, updates) {
    const step = (db.data.project_steps || []).find((s) => s.id === Number(id));
    if (!step) return null;
    const allowed = ['name','description','order','status','assigned_to','vendor_id','vendor_services','due_date','started_at','completed_at','notes','attachments','payment_required'];
    for (const k of allowed) {
      if (updates[k] !== undefined) {
        if (k === 'order' || k === 'assigned_to' || k === 'vendor_id') step[k] = updates[k] == null || updates[k] === '' ? null : Number(updates[k]);
        else if (k === 'vendor_services') step[k] = Array.isArray(updates[k]) ? updates[k].map((s) => String(s || '').trim()).filter(Boolean) : [];
        else if (k === 'payment_required') step[k] = updates[k] === true || updates[k] === 'true';
        else step[k] = updates[k];
      }
    }
    if (updates.status === 'in_progress' && !step.started_at) step.started_at = new Date().toISOString();
    if (updates.status === 'completed' && !step.completed_at) step.completed_at = new Date().toISOString();
    step.updated_at = new Date().toISOString();
    db.write();
    return step;
  },
  deleteStep(id) {
    const before = (db.data.project_steps || []).length;
    db.data.project_steps = (db.data.project_steps || []).filter((s) => s.id !== Number(id));
    if (db.data.project_steps.length === before) return false;
    db.write();
    return true;
  },
  reorderSteps(projectId, orderedIds) {
    orderedIds.forEach((id, idx) => {
      const step = (db.data.project_steps || []).find((s) => s.id === Number(id) && Number(s.project_id) === Number(projectId));
      if (step) step.order = idx + 1;
    });
    db.write();
    return this.getStepsByProject(projectId);
  },

  // ===== Project activity =====
  addProjectActivity(data) {
    if (!db.data.project_activity) db.data.project_activity = [];
    const id = Math.max(0, ...(db.data.project_activity || []).map((a) => a.id || 0)) + 1;
    const record = {
      id,
      project_id: Number(data.project_id),
      type: data.type || 'note',
      message: data.message || '',
      actor_id: data.actor_id || null,
      meta: data.meta || null,
      created_at: new Date().toISOString(),
    };
    db.data.project_activity.push(record);
    db.write();
    return record;
  },

  // ===== Client tracking links (read-only public project views) =====
  getClientTrackingLinks(identifier) {
    let key = null;
    const project = identifier != null && identifier !== '' ? this.getProjectById(identifier) : null;
    if (project) key = this.brandKeyForProject(project);
    else {
      const brand = identifier != null && identifier !== '' ? this.getBrandById(identifier) : null;
      if (brand) key = `brand:id:${brand.id}`;
    }
    if (key) return this.getClientTrackingLinksByKey(key);
    let rows = (db.data.project_client_tracking_links || []).slice();
    if (identifier != null && identifier !== '') {
      rows = rows.filter((l) => Number(l.project_id) === Number(identifier));
    }
    return rows.sort((a, b) => new Date(b.created_at) - new Date(a.created_at) || b.id - a.id);
  },

  getClientTrackingLinkById(id) {
    return (db.data.project_client_tracking_links || []).find((l) => l.id === Number(id)) || null;
  },

  getClientTrackingLinkByHash(hash) {
    if (!hash) return null;
    return (db.data.project_client_tracking_links || []).find((l) => l.token_hash === hash) || null;
  },

  getLatestClientTrackingLink(projectId) {
    return this.getClientTrackingLinks(projectId)[0] || null;
  },

  getActiveClientTrackingLink(projectId) {
    return this.getClientTrackingLinks(projectId).find((l) => l.status === 'active') || null;
  },

  brandKeyForProject(project) {
    if (!project) return null;
    if (project.brand_id != null && project.brand_id !== '') return `brand:id:${Number(project.brand_id)}`;
    const name = String(project.brand || '').trim().toLowerCase();
    return name ? `brand:name:${name}` : `project:${project.id}`;
  },

  brandKeyForLink(link) {
    if (!link) return null;
    if (link.brand_id != null && link.brand_id !== '') return `brand:id:${Number(link.brand_id)}`;
    if (link.brand_name) {
      const name = String(link.brand_name).trim().toLowerCase();
      if (name) return `brand:name:${name}`;
    }
    if (link.project_id != null && link.project_id !== '') {
      const project = this.getProjectById(link.project_id);
      if (project) return this.brandKeyForProject(project);
    }
    return null;
  },

    getProjectsForBrandKey(key) {
    if (!key) return [];
    return (db.data.projects || []).filter((project) => !project.is_parent && this.brandKeyForProject(project) === key);
  },

  getClientTrackingLinksByKey(key) {
    if (!key) return [];
    return (db.data.project_client_tracking_links || [])
      .filter((link) => this.brandKeyForLink(link) === key)
      .slice()
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at) || b.id - a.id);
  },

  getLatestClientTrackingLinkByKey(key) {
    return this.getClientTrackingLinksByKey(key)[0] || null;
  },

  getActiveClientTrackingLinkByKey(key) {
    return this.getClientTrackingLinksByKey(key).find((link) => link.status === 'active') || null;
  },

  addClientTrackingLink(data) {
    if (!db.data.project_client_tracking_links) db.data.project_client_tracking_links = [];
    const id = Math.max(0, ...db.data.project_client_tracking_links.map((l) => l.id || 0)) + 1;
    const now = new Date().toISOString();
    let brandId = data.brand_id != null && data.brand_id !== '' ? Number(data.brand_id) : null;
    if (brandId == null && data.project_id != null && data.project_id !== '') {
      brandId = this.getProjectById(data.project_id)?.brand_id ?? null;
      if (brandId == null) {
        const project = this.getProjectById(data.project_id);
        // keep name-based brands addressable even when brand_id is absent
        brandId = null;
      }
    }
    const record = {
      id,
      brand_id: brandId,
      brand_name: data.brand_name != null ? String(data.brand_name).trim() : null,
      project_id: data.project_id != null ? Number(data.project_id) : null,
      token: String(data.token || ''),
      token_hash: String(data.token_hash || ''),
      status: data.status || 'active',
      expires_at: data.expires_at || null,
      created_by: data.created_by ?? null,
      created_at: now,
      updated_at: now,
      revoked_at: null,
      access_count: 0,
      last_accessed_at: null,
      last_user_agent: null,
    };
    db.data.project_client_tracking_links.push(record);
    db.write();
    return record;
  },

  updateClientTrackingLink(id, updates) {
    const link = this.getClientTrackingLinkById(id);
    if (!link) return null;
    const allowed = ['status', 'expires_at', 'revoked_at', 'access_count', 'last_accessed_at', 'last_user_agent'];
    for (const key of allowed) {
      if (updates[key] !== undefined) link[key] = updates[key];
    }
    link.updated_at = new Date().toISOString();
    db.write();
    return link;
  },

  addClientTrackingAccess(data) {
    if (!db.data.client_tracking_access) db.data.client_tracking_access = [];
    const id = Math.max(0, ...db.data.client_tracking_access.map((a) => a.id || 0)) + 1;
    db.data.client_tracking_access.push({
      id,
      tracking_link_id: data.tracking_link_id != null ? Number(data.tracking_link_id) : null,
      project_id: data.project_id != null ? Number(data.project_id) : null,
      accessed_at: data.accessed_at || new Date().toISOString(),
      user_agent: String(data.user_agent || '').slice(0, 200),
    });
    if (db.data.client_tracking_access.length > 1000) {
      db.data.client_tracking_access = db.data.client_tracking_access.slice(-1000);
    }
    db.write();
    return id;
  },
  getProjectActivity(projectId) {
    return (db.data.project_activity || []).filter((a) => Number(a.project_id) === Number(projectId)).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  // ===== Project invoices =====
  getInvoicesByProject(projectId) {
    return (db.data.project_invoices || []).filter((i) => Number(i.project_id) === Number(projectId)).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },
  getInvoiceById(id) {
    return (db.data.project_invoices || []).find((i) => i.id === Number(id)) || null;
  },
  addInvoice(data) {
    if (!db.data.project_invoices) db.data.project_invoices = [];
    const id = Math.max(0, ...(db.data.project_invoices || []).map((i) => i.id || 0)) + 1;
    const record = {
      id,
      invoice_number: data.invoice_number || `INV-${id}`,
      project_id: Number(data.project_id),
      company_id: data.company_id != null ? Number(data.company_id) : null,
      proposal_id: data.proposal_id != null ? Number(data.proposal_id) : null,
      amount: Number(data.amount) || 0,
      tax: Number(data.tax) || 0,
      discount: Number(data.discount) || 0,
      total: Number(data.total) || 0,
      status: data.status || 'draft',
      due_date: data.due_date || null,
      issued_at: data.issued_at || null,
      paid_at: null,
      notes: data.notes || '',
      currency: data.currency || 'INR',
      invoice_date: data.invoice_date || new Date().toISOString().slice(0, 10),
      client_name: data.client_name || '',
      client_email: data.client_email || '',
      client_address: data.client_address || '',
      line_items: Array.isArray(data.line_items) ? data.line_items : [],
      tax_rate: Number(data.tax_rate) || 0,
      terms: data.terms || '',
      created_by: data.created_by || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.data.project_invoices.push(record);
    db.write();
    return record;
  },
  updateInvoice(id, updates) {
    const inv = (db.data.project_invoices || []).find((i) => i.id === Number(id));
    if (!inv) return null;
    const allowed = ['invoice_number','amount','tax','discount','total','status','due_date','issued_at','paid_at','notes','proposal_id','currency','invoice_date','client_name','client_email','client_address','line_items','tax_rate','terms'];
    for (const k of allowed) if (updates[k] !== undefined) {
      if (['amount','tax','discount','total'].includes(k)) inv[k] = Number(updates[k]) || 0;
      else if (k === 'proposal_id') inv[k] = updates[k] == null ? null : Number(updates[k]);
      else inv[k] = updates[k];
    }
    inv.updated_at = new Date().toISOString();
    db.write();
    return inv;
  },

  deleteInvoice(id) {
    if (!db.data.project_invoices) return false;
    const before = db.data.project_invoices.length;
    db.data.project_invoices = db.data.project_invoices.filter((x) => Number(x.id) !== Number(id));
    if (db.data.project_invoices.length === before) return false;
    db.write();
    return true;
  },

  // ===== Project financials =====
  getProjectFinancials(projectId) {
    const project = (db.data.projects || []).find((p) => p.id === Number(projectId));
    const invoices = (db.data.project_invoices || []).filter((i) => Number(i.project_id) === Number(projectId));
    const invoiced = invoices.reduce((s, i) => s + (Number(i.total) || 0), 0);
    const received = (db.data.payments || []).filter((p) => Number(p.project_id) === Number(projectId) && p.direction !== 'out').reduce((s, p) => {
      const amt = Number(p.amount) || 0;
      if (p.status === 'paid' || p.status === 'completed' || p.status === 'success') return s + amt;
      return s;
    }, 0);
    const bills = (db.data.vendor_bills || []).filter((b) => Number(b.project_id) === Number(projectId));
    const vendorCost = bills.reduce((s, b) => s + (Number(b.total || b.amount) || 0), 0);
    const outgoing = this.getProjectOutgoingPayments(projectId);
    const paidOutgoing = outgoing.filter((p) => p.status === 'paid');
    const money = (list) => Math.round(list.reduce((s, p) => s + (Number(p.amount) || 0), 0) * 100) / 100;
    const vendorPaid = money(paidOutgoing);

    const account = paidOutgoing.filter((p) => p.payment_source === 'btlbro_account' || !p.payment_source);
    const team = paidOutgoing.filter((p) => p.payment_source === 'team_member');
    const vendor = paidOutgoing.filter((p) => p.payment_type === 'vendor_payment' || (!p.payment_type && p.vendor_id));
    const direct = paidOutgoing.filter((p) => p.payment_type === 'direct_expense');
    const pendingReimbursement = team.filter((p) => (p.reimbursement_status || 'pending') === 'pending');
    const approvedReimbursement = team.filter((p) => p.reimbursement_status === 'approved');
    const reimbursed = team.filter((p) => p.reimbursement_status === 'paid');

    const byMember = new Map();
    for (const p of team) {
      const key = Number(p.paid_by_member_id);
      if (!byMember.has(key)) {
        const user = this.getUserById(key);
        byMember.set(key, { member_id: key, member_name: p.paid_by_member_name || user?.name || `Member #${key}`, amount: 0 });
      }
      byMember.get(key).amount += Number(p.amount) || 0;
    }
    const teamBreakdown = [...byMember.values()]
      .map((m) => ({ ...m, amount: Math.round(m.amount * 100) / 100 }))
      .sort((a, b) => b.amount - a.amount);

    const totalCost = money(paidOutgoing);
    return {
      project_value: Number(project?.project_value) || 0,
      invoiced,
      revenue: invoiced,
      received,
      outstanding_customer: invoiced - received,
      vendor_cost: vendorCost,
      vendor_paid: vendorPaid,
      outstanding_vendor: vendorCost - vendorPaid,
      btlbro_account_payments: money(account),
      team_member_payments: money(team),
      vendor_payments: money(vendor),
      direct_expenses: money(direct),
      total_cost: totalCost,
      awaiting_payment: money(outgoing.filter((p) => p.status === 'awaiting')),
      outgoing_payments: outgoing.length,
      paid_payments: paidOutgoing.length,
      pending_team_reimbursement: money(pendingReimbursement),
      approved_team_reimbursement: money(approvedReimbursement),
      reimbursed_team_reimbursement: money(reimbursed),
      gross_margin: Math.round((invoiced - totalCost) * 100) / 100,
      payment_breakdown: {
        btlbro_account: money(account),
        team_members: money(team),
        team_members_detail: teamBreakdown,
        by_payment_type: { vendor_payment: money(vendor), direct_expense: money(direct) },
      },
    };
  },

  // ===== Products (website management) =====

  getProducts() {
    return db.data.products || [];
  },

  getProductById(id) {
    return (db.data.products || []).find((p) => p.id === Number(id));
  },

  addProduct(product) {
    if (!db.data.products) db.data.products = [];
    const record = {
      id: Math.max(0, ...db.data.products.map((p) => p.id || 0)) + 1,
      ...product,
      is_active: product.is_active !== false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.data.products.push(record);
    db.write();
    return record;
  },

  updateProduct(id, updates) {
    const product = dbHelpers.getProductById(id);
    if (!product) return null;
    Object.assign(product, updates, { updated_at: new Date().toISOString() });
    db.write();
    return product;
  },

  deleteProduct(id) {
    db.data.products = (db.data.products || []).filter((p) => p.id !== Number(id));
    return db.write();
  },

  // ===== Leads (CRM pipeline) =====

  getLeads() {
    return db.data.leads || [];
  },

  getLeadById(id) {
    return (db.data.leads || []).find((l) => l.id === Number(id));
  },

  addLead(leadData) {
    if (!db.data.leads) db.data.leads = [];
    const id = Math.max(0, ...(db.data.leads || []).map((l) => l.id || 0)) + 1;
    const record = {
      id,
      ...leadData,
      status: leadData.status || 'new',
      cold_flag: leadData.cold_flag || false,
      cold_reason: leadData.cold_reason || '',
      notes: leadData.notes || [],
      activities: leadData.activities || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.data.leads.push(record);
    db.write();
    queueRecordNotification('lead', record);
    return record;
  },

  updateLead(id, updates) {
    const lead = (db.data.leads || []).find((l) => l.id === Number(id));
    if (!lead) return null;
    Object.assign(lead, updates, { updated_at: new Date().toISOString() });
    db.write();
    return lead;
  },

  deleteLead(id) {
    db.data.leads = (db.data.leads || []).filter((l) => l.id !== Number(id));
    return db.write();
  },

  addLeadActivity(leadId, activity) {
    const lead = (db.data.leads || []).find((l) => l.id === Number(leadId));
    if (!lead) return null;
    if (!lead.activities) lead.activities = [];
    lead.activities.push({
      id: lead.activities.length + 1,
      ...activity,
      timestamp: new Date().toISOString(),
    });
    lead.updated_at = new Date().toISOString();
    db.write();
    return lead;
  },

  addLeadNote(leadId, note) {
    const lead = (db.data.leads || []).find((l) => l.id === Number(leadId));
    if (!lead) return null;
    if (!lead.notes) lead.notes = [];
    lead.notes.push({
      id: lead.notes.length + 1,
      ...note,
      timestamp: new Date().toISOString(),
    });
    lead.updated_at = new Date().toISOString();
    db.write();
    return lead;
  },

  // ===== Companies (customer accounts — the spine of the CRM) =====
  //
  // A company is a *customer account*, not the BTLbro agency itself. Leads are
  // the individual enquiries/campaigns a company submits; payments, chat and
  // activity all hang off the company so one drill-down shows the whole story.
  //
  // `name_key` is the dedupe key. Two leads saying "Cafe Coffee House" and
  // "cafe coffee house pvt ltd" are the same account, so the key strips case,
  // punctuation and common legal suffixes. First name seen wins as the display
  // name; we never silently rewrite it.

  getCompanies() {
    if (!db.data.companies) db.data.companies = [];
    return db.data.companies;
  },

  getCompanyById(id) {
    return (db.data.companies || []).find((c) => c.id === Number(id));
  },

  getCompanyByNameKey(key) {
    if (!key) return null;
    return (db.data.companies || []).find((c) => c.name_key === key);
  },

  // Normalized dedupe key. Deliberately conservative: it only removes noise
  // (case, punctuation, spacing, legal suffixes) — it never fuzzy-matches, so
  // "Cafe Coffee" and "Cafe Cofee" stay separate rather than being merged wrong.
  companyKey(name) {
    return String(name || '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\b(pvt|private|ltd|limited|llp|inc|incorporated|co|company|and|the|india|indian)\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  },

  addCompany(companyData) {
    if (!db.data.companies) db.data.companies = [];
    const id = Math.max(0, ...db.data.companies.map((c) => c.id || 0)) + 1;
    const now = new Date().toISOString();
    const record = {
      id,
      name: companyData.name || '',
      name_key: companyData.name_key || dbHelpers.companyKey(companyData.name),
      contact_name: companyData.contact_name || '',
      phone: companyData.phone || '',
      email: companyData.email || '',
      category: companyData.category || '',
      pincode: companyData.pincode || '',
      is_active: companyData.is_active !== false,
      created_at: now,
      updated_at: now,
    };
    db.data.companies.push(record);
    db.write();
    return record;
  },

  updateCompany(id, updates) {
    const company = (db.data.companies || []).find((c) => c.id === Number(id));
    if (!company) return null;
    Object.assign(company, updates, { updated_at: new Date().toISOString() });
    if (updates.name && !('name_key' in updates)) {
      company.name_key = dbHelpers.companyKey(updates.name);
    }
    db.write();
    return company;
  },

  // Resolve a company from a lead-shaped payload. Returns the existing company
  // when the name_key matches, otherwise creates one. Contact details are only
  // filled in when currently blank — the first person who introduced the
  // account stays the representative until someone edits it deliberately.
  findOrCreateCompany({ businessName, contactName, phone, email, category, pincode } = {}) {
    const name = String(businessName || '').trim();
    const key = dbHelpers.companyKey(name);
    if (!key) return null;

    let company = dbHelpers.getCompanyByNameKey(key);
    if (!company) {
      company = dbHelpers.addCompany({
        name,
        name_key: key,
        contact_name: String(contactName || '').trim(),
        phone: String(phone || '').trim(),
        email: String(email || '').trim(),
        category: String(category || '').trim(),
        pincode: String(pincode || '').trim(),
      });
      return company;
    }

    const patch = {};
    if (!company.contact_name && contactName) patch.contact_name = String(contactName).trim();
    if (!company.phone && phone) patch.phone = String(phone).trim();
    if (!company.email && email) patch.email = String(email).trim();
    if (!company.category && category) patch.category = String(category).trim();
    if (Object.keys(patch).length > 0) return dbHelpers.updateCompany(company.id, patch);
    return company;
  },

  // Attach a lead to a company, resolving the company from the lead's own
  // businessName. Safe to call repeatedly — already-linked leads are a no-op
  // unless their company was cleared.
  linkLeadToCompany(leadId) {
    const lead = dbHelpers.getLeadById(leadId);
    if (!lead) return null;
    const company = dbHelpers.findOrCreateCompany({
      businessName: lead.businessName,
      contactName: lead.contactName,
      phone: lead.phone,
      email: lead.email,
      category: lead.category,
      pincode: lead.pincode,
    });
    if (!company) return null;
    if (lead.company_id !== company.id) {
      Object.assign(lead, { company_id: company.id, updated_at: new Date().toISOString() });
      db.write();
    }
    return company;
  },

  getCompaniesForLead(leadId) {
    return (db.data.companies || []).filter((c) =>
      (db.data.leads || []).some((l) => Number(l.company_id) === Number(c.id) && Number(l.id) === Number(leadId))
    );
  },

  // One-shot migration for leads that predate the companies collection.
  backfillCompanies() {
    let linked = 0;
    let created = 0;
    const before = (db.data.companies || []).length;
    for (const lead of db.data.leads || []) {
      if (lead.company_id) continue;
      const company = dbHelpers.linkLeadToCompany(lead.id);
      if (company) {
        linked += 1;
        if ((db.data.companies || []).length > before) created += 1;
      }
    }
    if (linked > 0) db.write();
    return { linked, created, total: (db.data.companies || []).length };
  },

  // ===== Conversations (WhatsApp chat) =====

  getConversations() {
    return db.data.conversations || [];
  },

  getConversationByLeadId(leadId) {
    return (db.data.conversations || []).find((c) => c.lead_id === Number(leadId));
  },

  getConversationByPhone(phone) {
    return (db.data.conversations || []).find((c) => c.customer_phone === phone);
  },

  addConversation(convData) {
    if (!db.data.conversations) db.data.conversations = [];
    const id = Math.max(0, ...(db.data.conversations || []).map((c) => c.id || 0)) + 1;
    const record = {
      id,
      ...convData,
      messages: convData.messages || [],
      last_msg_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    };
    db.data.conversations.push(record);
    db.write();
    return record;
  },

  addMessageToConversation(convId, message) {
    const conv = (db.data.conversations || []).find((c) => c.id === Number(convId));
    if (!conv) return null;
    if (!conv.messages) conv.messages = [];
    conv.messages.push({
      id: conv.messages.length + 1,
      ...message,
      timestamp: new Date().toISOString(),
    });
    conv.last_msg_at = new Date().toISOString();
    db.write();
    return conv;
  },

  // Flip a message's delivery state once the provider actually answers.
  //
  // Without this a message stayed "pending" forever: the row was written before
  // WhatsApp was called, and nothing ever came back to change it. A failed send
  // therefore rendered in the thread exactly like a delivered one.
  updateMessageStatus(convId, messageId, patch = {}) {
    const conv = (db.data.conversations || []).find((c) => c.id === Number(convId));
    if (!conv || !conv.messages) return null;
    const msg = conv.messages.find((m) => m.id === Number(messageId));
    if (!msg) return null;
    Object.assign(msg, patch);
    db.write();
    return msg;
  },

  // ===== Internal team chat (socket.io) =====

  getTeamMessages(room) {
    if (!db.data.team_messages) db.data.team_messages = [];
    return (db.data.team_messages || [])
      .filter((m) => m.room === room)
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  },

  getTeamChatReads() {
    if (!db.data.team_chat_reads) db.data.team_chat_reads = [];
    return db.data.team_chat_reads;
  },
  markTeamChatRead(userId, room, timestamp) {
    if (!db.data.team_chat_reads) db.data.team_chat_reads = [];
    let r = db.data.team_chat_reads.find((x) => Number(x.user_id) === Number(userId) && x.room === room);
    if (!r) {
      r = { user_id: Number(userId), room, last_seen_at: timestamp };
      db.data.team_chat_reads.push(r);
    } else {
      r.last_seen_at = timestamp;
    }
    db.write();
    return r;
  },

  addTeamMessage(msgData) {
    if (!db.data.team_messages) db.data.team_messages = [];
    const id = Math.max(0, ...(db.data.team_messages || []).map((m) => m.id || 0)) + 1;
    const record = { id, ...msgData, timestamp: msgData.timestamp || new Date().toISOString() };
    db.data.team_messages.push(record);
    db.write();
    return record;
  },
  updateTeamMessage(id, patch) {
    if (!db.data.team_messages) db.data.team_messages = [];
    const msg = db.data.team_messages.find((m) => Number(m.id) === Number(id));
    if (!msg) return null;
    Object.assign(msg, patch, { edited_at: new Date().toISOString() });
    db.write();
    return msg;
  },
  deleteTeamMessage(id) {
    if (!db.data.team_messages) db.data.team_messages = [];
    const idx = db.data.team_messages.findIndex((m) => Number(m.id) === Number(id));
    if (idx === -1) return false;
    db.data.team_messages.splice(idx, 1);
    db.write();
    return true;
  },

  // ===== Internal team chat groups =====
  getTeamGroups() {
    if (!db.data.team_groups) db.data.team_groups = [];
    return db.data.team_groups;
  },
  getTeamGroupById(id) {
    return (db.data.team_groups || []).find((g) => Number(g.id) === Number(id)) || null;
  },
  addTeamGroup(groupData) {
    if (!db.data.team_groups) db.data.team_groups = [];
    const id = Math.max(0, ...(db.data.team_groups || []).map((g) => g.id || 0)) + 1;
    const record = { id, ...groupData, created_at: groupData.created_at || new Date().toISOString() };
    db.data.team_groups.push(record);
    db.write();
    return record;
  },

  // ===== Website content (section-by-section managed via admin) =====

  getSiteContent() {
    if (!db.data.site_content) db.data.site_content = {};
    return db.data.site_content;
  },

  getContentBlock(key) {
    return dbHelpers.getSiteContent()[key];
  },

  setContentBlock(key, value) {
    const content = dbHelpers.getSiteContent();
    content[key] = { ...(content[key] || {}), ...value, updated_at: new Date().toISOString() };
    db.write();
    return content[key];
  },

  // ===== Inline record editing (data tab, sheet-style) =====

  getRecordById(id) {
    return (db.data.records || []).find((r) => r.id === Number(id));
  },

  getAllRecords() {
    return (db.data.records || []).filter((r) => r.data && r.data.is_active !== false);
  },

  getAllRecordsRaw() {
    return (db.data.records || []).filter((r) => r.data);
  },

  // Find-or-create a single record by its sheet_id, attached to the connected
  // Google Sheet file. Used to surface a searched location in the Data tab
  // immediately (the sheet remains the source of truth — the next sync
  // reconciles this row). Returns the record.
  upsertRecord(data) {
    const sheetId = String(data?.sheet_id || '').trim();
    const found = (db.data.records || []).find(
      (r) => r.data && String(r.data.sheet_id || '').trim() === sheetId
    );
    if (found) {
      const wasPromotedGoogle = String(found.data.original_source || '').toLowerCase() === 'google';
      const wasInhouse = this.recordSource(found) === 'inhouse';
      const incomingIsGoogle = ['google', 'from google', 'gplace']
        .includes(String(data.source || '').trim().toLowerCase());
      const existingServices = found.data.services && typeof found.data.services === 'object'
        ? found.data.services : {};
      const incomingServices = data.services && typeof data.services === 'object'
        ? data.services : null;
      Object.assign(found.data, data);
      // A completed Google-origin location, or any existing in-house location,
      // must never be downgraded by a later Google search/upsert.
      if (wasPromotedGoogle || (wasInhouse && incomingIsGoogle)) {
        found.data.source = 'inhouse';
        if (wasPromotedGoogle) found.data.original_source = 'google';
        found.data.services = existingServices;
        if (wasPromotedGoogle) {
          found.data.needs_recee = false;
          found.data.recee_status = 'done';
        }
      } else if (incomingServices && Object.keys(incomingServices).length === 0) {
        found.data.services = existingServices;
      }
      found.updated_at = new Date().toISOString();
      db.write();
      return found;
    }
    const file = this.getSheetFile();
    const fileId = file ? file.id : null;
    const record = this.appendRecord(fileId, data);
    db.write();
    return record;
  },

  // A record's source is the single fact the field team cares about: has
  // someone physically been there (inhouse) or are we trusting Google's word
  // (google)? Historically it was written inconsistently ('Inhouse', 'google',
  // 'from google'), so read it through one normaliser.
  recordSource(record) {
    const v = String(record?.data?.source || '').trim().toLowerCase();
    if (v === 'google' || v === 'from google' || v === 'gplace') return 'google';
    if (v === 'inhouse' || v === 'in-house') return 'inhouse';
    return v || 'unknown';
  },

  // Apply a completed survey to the location row it was captured for.
  //
  // Two things happen, and both are wanted:
  //   1. `source` flips google -> inhouse, because someone has now stood there.
  //   2. the recee's per-service prices are written onto the row.
  //
  // Crucially the provenance is NOT thrown away: original_source, who surveyed
  // it and when are all kept, so "how do we know this is inhouse" stays
  // answerable. Without that, an inhouse flag is indistinguishable from a row
  // that was always ours.
  //
  // A price of 0 is not "unknown", it is a deliberate answer: the recee went
  // there and confirmed the service is not offered at that location. The
  // checkout pricer already treats a 0 price as "not offered here, charge
  // nothing", so the two agree.
  applySurveyToRecord(recordId, { services, survey, byName, byId }) {
    const record = this.getRecordById(recordId);
    if (!record) return null;
    const d = record.data;

    const from = this.recordSource(record);
    const patch = {};

    if (services && typeof services === 'object') {
      const existing = (d.services && typeof d.services === 'object' && !Array.isArray(d.services)) ? d.services : {};
      patch.services = { ...existing };
      for (const [name, price] of Object.entries(services)) {
        const key = String(name).trim();
        if (!key) continue;
        patch.services[key] = Math.max(0, Math.round(Number(price) || 0));
      }
    }

    // A submitted service answer is a completed physical verification even
    // when every answer is 0 (zero means the service is unavailable there).
    // An empty/missing service object is not a completed price list.
    const hasSubmittedServices = !!(services && typeof services === 'object'
      && !Array.isArray(services) && Object.keys(services).length > 0);
    if (from === 'google' && hasSubmittedServices) {
      patch.source = 'inhouse';
      patch.original_source = 'google';
    }

    patch.verified = true;
    patch.verification_method = 'site_survey';
    patch.surveyed_by = byName || survey?.submitted_by || null;
    patch.surveyed_by_id = byId || survey?.submitted_by_id || null;
    patch.surveyed_at = survey?.completed_at || new Date().toISOString();
    if (survey?.id) patch.survey_id = survey.id;
    if (survey?.photos?.length) patch.survey_photos = survey.photos.slice(0, 12);
    if (survey?.manager_name || survey?.manager_phone) {
      patch.manager_contact = {
        name: survey.manager_name || d.manager_contact?.name || '',
        phone: survey.manager_phone || d.manager_contact?.phone || '',
      };
    }

    // The row and the recee assignment move together: a promoted row is a done
    // recee, so the Data section stops showing it as pending.
    patch.recee_status = 'done';
    patch.recee_status_at = patch.surveyed_at;
    patch.recee_status_by = byName || survey?.submitted_by || null;
    patch.needs_recee = false;

    return this.updateRecordData(record.id, patch);
  },

  updateRecordData(id, updates) {
    const record = (db.data.records || []).find((r) => r.id === Number(id));
    if (!record) return null;
    if (!record.data) record.data = {};
    Object.assign(record.data, updates, { edited_locally: true, edited_at: new Date().toISOString() });
    record.updated_at = new Date().toISOString();
    db.write();
    return record;
  },

  // Update the inner fields of a record.data object wholesale
  patchRecordData(id, dataPatch) {
    const record = (db.data.records || []).find((r) => r.id === Number(id));
    if (!record) return null;
    record.data = { ...record.data, ...dataPatch, edited_locally: true, edited_at: new Date().toISOString() };
    record.updated_at = new Date().toISOString();
    db.write();
    return record;
  },

  // ===== Expanded settings (transitional: read keeps legacy flat keys) =====

  updateSettingsExtended(updates) {
    if (!db.data.settings) db.data.settings = {};
    const clean = { ...updates };
    delete clean.updated_at;
    Object.assign(db.data.settings, clean, { updated_at: new Date().toISOString() });
    db.write();
    return db.data.settings;
  },

  // Save/write to disk
  write() {
    return db.write();
  },
};

export default db;
