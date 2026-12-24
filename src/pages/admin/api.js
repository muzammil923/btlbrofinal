// Staff API client for the admin panel.
// Staff log in through the SAME POST /api/auth/login as customers (Navbar),
// so their token/user live in the same place (btl_shop_token / btl_shop_user).
// This client just attaches that token to the admin endpoints + adds helpers.

import { getToken, getUser, setSession, clearSession, login as apiLogin, logout as apiLogout } from '../../services/shopClient.js';

export { getToken, clearSession };

export const getStaff = () => {
  const u = getUser();
  return u && u.is_team ? u : null;
};

export const isStaff = () => !!getStaff();

export const staffRole = () => getStaff()?.role || null;

export function can(level) {
  const lv = { member: 0, recee: 0, bd_executive: 1, ops_executive: 1, manager: 1, recee_manager: 1, bdm: 2, ops_manager: 2, super_admin: 3 }[staffRole()];
  return lv !== undefined && lv >= level;
}

export async function adminLogin(email, password) {
  const data = await apiLogin(email, password);
  if (!data.user?.is_team) throw new Error('This account is not a staff account');
  return data;
}

export const adminLogout = () => apiLogout().catch(() => {});

export async function api(path, opts = {}) {
  const isFormData = typeof FormData !== 'undefined' && opts.body instanceof FormData;
  const headers = { ...(isFormData ? {} : { 'Content-Type': 'application/json' }), ...(opts.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(path, { ...opts, headers });
  const type = res.headers.get('content-type') || '';
  const isJson = type.includes('application/json');
  const data = isJson ? await res.json().catch(() => ({})) : {};
  if (!res.ok) {
    // An expired or orphaned session used to fail quietly: every panel caught
    // the error, rendered its empty state, and the dashboard just looked like
    // all the data had vanished. Clear the dead token so the next render shows
    // the sign-in screen and says why.
    if (res.status === 401 && getToken() && ['Not signed in', 'Account not found', 'Staff sign-in required'].includes(data.error)) {
      clearSession();
      window.dispatchEvent(new CustomEvent('btl:session-expired'));
    }
    let message = data.error || `Request failed (${res.status})`;
    if (data.details) message += `: ${data.details}`;
    if (!data.error && !isJson) {
      message += ' — the API server may be unreachable. Is it running on the port the dev server proxies to?';
    }
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

// ---------- Team ----------
export const getTeam = () => api('/api/admin/team');
export const createMember = (payload) => api('/api/admin/team', { method: 'POST', body: JSON.stringify(payload) });
export const updateMember = (id, payload) => api(`/api/admin/team/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteMember = (id) => api(`/api/admin/team/${id}`, { method: 'DELETE' });

// ---------- Orders ----------
export const getOrders = () => api('/api/orders');
export const updateOrder = (id, payload) => api(`/api/orders/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteOrder = (id) => api(`/api/orders/${id}`, { method: 'DELETE' });
export const assignOrder = (id, memberId, byId) =>
  api(`/api/orders/${id}`, { method: 'PUT', body: JSON.stringify({ assigned_to: memberId, assigned_by: byId }) });

// ---------- Data records (inline editing) ----------
export const getRecords = (opts = {}) => {
  const qs = new URLSearchParams();
  if (opts.file) qs.set('file', opts.file);
  if (opts.page) qs.set('page', opts.page);
  if (opts.limit) qs.set('limit', opts.limit);
  if (opts.search !== undefined) qs.set('search', opts.search);
  if (opts.include_inactive) qs.set('include_inactive', 'true');
  return api(`/api/admin/records?${qs}`);
};
export const editRecord = (id, field, value) =>
  api(`/api/admin/records/${id}`, { method: 'PUT', body: JSON.stringify({ field, value }) });
export const assignRecords = (ids, memberId) =>
  api(`/api/admin/records/assign`, { method: 'POST', body: JSON.stringify({ ids, member_id: memberId }) });
export const setReceeStatus = (ids, status) =>
  api(`/api/admin/records/recee-status`, { method: 'POST', body: JSON.stringify({ ids, status }) });

// ---------- Website content ----------
export const getContent = () => api('/api/admin/content');
export const getBlock = (key) => api(`/api/admin/content/${key}`);
export const saveBlock = (key, payload) => api(`/api/admin/content/${key}`, { method: 'PUT', body: JSON.stringify(payload) });

// ---------- Products ----------
export const getProducts = (all = false) => api(`/api/admin/products${all ? '?all=1' : ''}`);
export const createProduct = (payload) => api('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) });
export const updateProduct = (id, payload) => api(`/api/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteProduct = (id) => api(`/api/admin/products/${id}`, { method: 'DELETE' });

// ---------- Upload ----------
export const uploadImage = async (file) => {
  const fd = new FormData();
  fd.append('image', file);
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch('/api/admin/upload', { method: 'POST', headers, body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Upload failed');
  return data;
};

// ---------- Settings ----------
export const getSettings = () => api('/api/settings');
export const saveSettings = (payload) => api('/api/settings', { method: 'PUT', body: JSON.stringify(payload) });

// ---------- Leads ----------
export const getLeads = () => api('/api/leads');
export const updateLead = (id, payload) => api(`/api/leads/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteLead = (id) => api(`/api/leads/${id}`, { method: 'DELETE' });
export const convertLead = (id) => api(`/api/leads/${id}/convert`, { method: 'POST' });
export const addLeadNote = (id, text) => api(`/api/leads/${id}/note`, { method: 'POST', body: JSON.stringify({ text }) });

// ---------- Chat ----------
export const getChatInbox = () => api('/api/admin/chat/inbox');
export const getChatMessages = (leadId) => api(`/api/admin/chat/${leadId}`);
export const sendChatMessage = (leadId, text) => api(`/api/admin/chat/${leadId}/send`, { method: 'POST', body: JSON.stringify({ text }) });

// ---------- Telephony ----------
export const clickToCall = (leadId) => api('/api/telephony/call', { method: 'POST', body: JSON.stringify({ lead_id: leadId }) });

// ---------- Departments ----------
export const getDepartments = () => api('/api/admin/departments');
export const createDepartment = (payload) => api('/api/admin/departments', { method: 'POST', body: JSON.stringify(payload) });
export const updateDepartment = (id, payload) => api(`/api/admin/departments/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteDepartment = (id) => api(`/api/admin/departments/${id}`, { method: 'DELETE' });

// ---------- Categories ----------
export const getCategories = (type) => api(`/api/admin/categories${type ? `?type=${encodeURIComponent(type)}` : ''}`);
export const createCategory = (payload) => api('/api/admin/categories', { method: 'POST', body: JSON.stringify(payload) });
export const updateCategory = (id, payload) => api(`/api/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteCategory = (id) => api(`/api/admin/categories/${id}`, { method: 'DELETE' });

// ---------- Site surveys (recee team) ----------
export const getSiteSurveys = () => api('/api/recee/surveys');
export const updateSiteSurveyStatus = (id, status) =>
  api(`/api/recee/surveys/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) });
export const createReceeRequest = (payload) =>
  api('/api/recee/requests', { method: 'POST', body: JSON.stringify(payload) });
export const assignSiteSurvey = (id, assignedToId) =>
  api(`/api/recee/surveys/${id}/assign`, { method: 'PUT', body: JSON.stringify({ assigned_to_id: assignedToId }) });
// Accept a capture that failed the 200m check. Attributed: records who and why.
export const overrideSiteSurvey = (id, reason) =>
  api(`/api/recee/surveys/${id}/override`, { method: 'PUT', body: JSON.stringify({ reason }) });

// ---------- Telephony / call routing ----------
export const getTelephonyStatus = () => api('/api/telephony/status-info');
// Dry run: who would ring for this caller, and in what order. Writes nothing.
export const previewCallRoute = (from) =>
  api('/api/telephony/preview', { method: 'POST', body: JSON.stringify({ from }) });
export const saveTelephony = (telephony) =>
  api('/api/settings', { method: 'PUT', body: JSON.stringify({ telephony }) });

// ---------- Notifications (topbar bell) ----------
export const getNotifications = () => api('/api/admin/notifications');
export const markNotificationRead = (id) =>
  api(`/api/admin/notifications/${id}/read`, { method: 'PUT' });
export const markAllNotificationsRead = () =>
  api('/api/admin/notifications/read-all', { method: 'PUT' });

// ---------- Payments ----------
export const getPaymentConfig = () => api('/api/payments/config');
export const createRazorpayOrder = (amount) => api('/api/payments/create-order', { method: 'POST', body: JSON.stringify({ amount }) });
export const verifyRazorpayPayment = (payload) => api('/api/payments/verify', { method: 'POST', body: JSON.stringify(payload) });

// Admin UPI rail (manager+). MONEY MOVES HERE — keep helpers explicit.
const UPI_API = '/api/admin/payments';
export const getUpiConfig = () => api(`${UPI_API}/config`);
export const saveUpiConfig = (payload) => api(`${UPI_API}/config`, { method: 'PUT', body: JSON.stringify(payload) });
export const decodeUpiPayload = (payload) => api(`${UPI_API}/decode`, { method: 'POST', body: JSON.stringify({ payload }) });
export const validateUpiVpa = (vpa) => api(`${UPI_API}/validate-vpa`, { method: 'POST', body: JSON.stringify({ vpa }) });
export const createUpiCollection = (payload) => api(`${UPI_API}/collect`, { method: 'POST', body: JSON.stringify(payload) });
export const sendUpiPayment = (payload) => api(`${UPI_API}/send`, { method: 'POST', body: JSON.stringify(payload) });
export const getUpiLedger = (opts = {}) => {
  const qs = new URLSearchParams();
  if (opts.direction) qs.set('direction', opts.direction);
  if (opts.status) qs.set('status', opts.status);
  if (opts.limit) qs.set('limit', opts.limit);
  return api(`${UPI_API}/ledger?${qs}`);
};
export const updateUpiPayment = (id, payload) => api(`${UPI_API}/ledger/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const reconcileUpiPayment = (id) => api(`${UPI_API}/ledger/${id}/reconcile`, { method: 'POST' });
export const getUpiSummary = () => api(`${UPI_API}/summary`);

const PROJECT_PAYMENTS_API = '/api/admin/project-payments';
const query = (params = {}) => {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== ''));
  return q.toString() ? `?${q}` : '';
};
export const getProjectPayments = (params = {}) => api(`${PROJECT_PAYMENTS_API}${query(params)}`);
export const getProjectPaymentSummary = (params = {}) => api(`${PROJECT_PAYMENTS_API}/summary${query(params)}`);
export const getProjectPaymentEligible = (projectId) => api(`${PROJECT_PAYMENTS_API}/eligible?project_id=${projectId}`);
export const getProjectPaymentTeamExpenses = (params = {}) => api(`${PROJECT_PAYMENTS_API}/team-expenses${query(params)}`);
export const getProjectPaymentVendorPayments = () => api(`${PROJECT_PAYMENTS_API}/vendor-payments`);
export const getProjectPaymentDirectExpenses = () => api(`${PROJECT_PAYMENTS_API}/direct-expenses`);
export const getProjectPaymentProject = (projectId) => api(`${PROJECT_PAYMENTS_API}/projects/${projectId}`);
export const getProjectPaymentMember = (memberId) => api(`${PROJECT_PAYMENTS_API}/members/${memberId}`);
export const updateProjectPayment = (id, payload) => api(`${PROJECT_PAYMENTS_API}/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const verifyProjectPaymentProof = (id, verified = true) => api(`${PROJECT_PAYMENTS_API}/${id}/verify-proof`, { method: 'POST', body: JSON.stringify({ verified }) });
export const setProjectPaymentReimbursement = (id, reimbursement_status) => api(`${PROJECT_PAYMENTS_API}/${id}/reimbursement`, { method: 'POST', body: JSON.stringify({ reimbursement_status }) });
export const reconcileProjectPayment = (id, status) => api(`${PROJECT_PAYMENTS_API}/${id}/reconcile`, { method: 'POST', body: JSON.stringify({ status }) });
export const getProjectPaymentAudit = (id) => api(`${PROJECT_PAYMENTS_API}/${id}/audit`);

// ---------- Companies / customer accounts (the CRM spine) ----------
const COMPANIES_API = '/api/admin/companies';
export const getCompanies = () => api(COMPANIES_API);
export const getCompany = (id) => api(`${COMPANIES_API}/${id}`);
export const createCompany = (payload) => api(COMPANIES_API, { method: 'POST', body: JSON.stringify(payload) });
export const updateCompany = (id, payload) => api(`${COMPANIES_API}/${id}`, { method: 'PUT', body: JSON.stringify(payload) });

// ---------- Brands / brand store masters ----------
const BRANDS_API = '/api/admin/brands';
export const getBrands = () => api(BRANDS_API);
export const getBrand = (id) => api(`${BRANDS_API}/${id}`);
export const createBrand = (payload) => api(BRANDS_API, { method: 'POST', body: JSON.stringify(payload) });
export const updateBrand = (id, payload) => api(`${BRANDS_API}/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const brandStoreTemplateUrl = (brandId) => `${BRANDS_API}/${brandId}/stores/template`;
export async function downloadBrandStoreTemplate(brandId) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(brandStoreTemplateUrl(brandId), { headers });
  if (!res.ok) throw new Error('Template download failed');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'brand-store-template.xlsx';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
export const getBrandStores = (brandId, params = {}) => {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== ''));
  return api(`${BRANDS_API}/${brandId}/stores${q.toString() ? `?${q}` : ''}`);
};
export const getBrandStore = (brandId, storeId) => api(`${BRANDS_API}/${brandId}/stores/${storeId}`);
export const createBrandStore = (brandId, payload) => api(`${BRANDS_API}/${brandId}/stores`, { method: 'POST', body: JSON.stringify(payload) });
export const updateBrandStore = (brandId, storeId, payload) => api(`${BRANDS_API}/${brandId}/stores/${storeId}`, { method: 'PUT', body: JSON.stringify(payload) });
export const setBrandStoreStatus = (brandId, storeId, status) => api(`${BRANDS_API}/${brandId}/stores/${storeId}/status`, { method: 'POST', body: JSON.stringify({ status }) });
export const resolveBrandStoreLocation = (brandId, storeId) => api(`${BRANDS_API}/${brandId}/stores/${storeId}/resolve-location`, { method: 'POST', body: JSON.stringify({}) });
export const backfillBrandStoreLocations = (brandId) => api(`${BRANDS_API}/${brandId}/stores/backfill-locations`, { method: 'POST', body: JSON.stringify({}) });
export const getBrandStoreHistory = (brandId, storeId) => api(`${BRANDS_API}/${brandId}/stores/${storeId}/history`);
export const getBrandStoreImports = (brandId) => api(`${BRANDS_API}/${brandId}/stores/imports`);
async function brandStoreImportRequest(brandId, file, confirmed = false, resolve = false, acknowledgeNeedsReview = false) {
  const fd = new FormData();
  fd.append('file', file);
  if (confirmed) fd.append('confirmed', 'true');
  if (acknowledgeNeedsReview) fd.append('acknowledge_needs_review', 'true');
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const suffix = resolve ? '/resolve' : confirmed ? '' : '/preview';
  const url = `${BRANDS_API}/${brandId}/stores/import${suffix}`;
  const res = await fetch(url, { method: 'POST', headers, body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && getToken()) {
      clearSession();
      window.dispatchEvent(new CustomEvent('btl:session-expired'));
    }
    const err = new Error(data.error || 'Brand store import failed');
    err.data = data;
    throw err;
  }
  return data;
}
export const previewBrandStoreImport = (brandId, file) => brandStoreImportRequest(brandId, file, false);
export const importBrandStores = (brandId, file, acknowledgeNeedsReview = false) => brandStoreImportRequest(brandId, file, true, false, acknowledgeNeedsReview);
export const resolveBrandStoreImport = (brandId, file) => brandStoreImportRequest(brandId, file, false, true);
export const getVehicles = () => api(`${BRANDS_API}/vehicles`);
export const createVehicle = (payload) => api(`${BRANDS_API}/vehicles`, { method: 'POST', body: JSON.stringify(payload) });
export const updateVehicle = (id, payload) => api(`${BRANDS_API}/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(payload) });

// ---------- Drive / sheet (re-exported convenience) ----------
export const DRIVE_API = '/api/admin/google-drive';
export const getDriveStatus = () => api(`${DRIVE_API}/status`);
export const getDriveFiles = () => api(`${DRIVE_API}/files`);
export const getDriveFileData = (fileId, limit = 1000) => api(`${DRIVE_API}/data/${fileId}?limit=${limit}`);

// ---------- Projects (brand campaigns) ----------
export const getProjects = (params = {}) => {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== ''));
  return api(`/api/admin/projects${q.toString() ? `?${q}` : ''}`);
};
export const getProject = (id) => api(`/api/admin/projects/${id}`);
export const createProject = (payload) => api('/api/admin/projects', { method: 'POST', body: JSON.stringify(payload) });
export const createProjectFromLead = (leadId, payload = {}) => api(`/api/admin/projects/from-lead/${leadId}`, { method: 'POST', body: JSON.stringify(payload) });
export const updateProject = (id, payload) => api(`/api/admin/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteProject = (id) => api(`/api/admin/projects/${id}`, { method: 'DELETE' });
export const updateProjectStatus = (id, status) => api(`/api/admin/projects/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) });
export const updateProjectManagers = (id, payload) => api(`/api/admin/projects/${id}/managers`, { method: 'PUT', body: JSON.stringify(payload) });
export const getProjectTeam = (id) => api(`/api/admin/projects/${id}/team`);
export const saveProjectTeam = (id, member_ids) => api(`/api/admin/projects/${id}/team`, { method: 'PUT', body: JSON.stringify({ member_ids }) });

const CLIENT_TRACKING_API = '/api/admin/projects';
export const getClientTrackingLink = (projectId) => api(`${CLIENT_TRACKING_API}/${projectId}/client-tracking`);
export const getBrandClientTrackingLink = (brandId) => api(`/api/admin/brands/${brandId}/client-tracking`);
export const generateBrandClientTrackingLink = (brandId, payload) =>
  api(`/api/admin/brands/${brandId}/client-tracking`, { method: 'POST', body: JSON.stringify(payload) });
export const regenerateBrandClientTrackingLink = (brandId, payload) =>
  api(`/api/admin/brands/${brandId}/client-tracking/regenerate`, { method: 'POST', body: JSON.stringify(payload) });
export const revokeBrandClientTrackingLink = (brandId) =>
  api(`/api/admin/brands/${brandId}/client-tracking/revoke`, { method: 'POST' });
export const generateClientTrackingLink = (projectId, payload = {}) =>
  api(`${CLIENT_TRACKING_API}/${projectId}/client-tracking`, { method: 'POST', body: JSON.stringify(payload) });
export const regenerateClientTrackingLink = (projectId, payload = {}) =>
  api(`${CLIENT_TRACKING_API}/${projectId}/client-tracking/regenerate`, { method: 'POST', body: JSON.stringify(payload) });
export const revokeClientTrackingLink = (projectId) =>
  api(`${CLIENT_TRACKING_API}/${projectId}/client-tracking/revoke`, { method: 'POST' });

// Project steps
export const getProjectSteps = (id) => api(`/api/admin/projects/${id}/steps`);
export const createProjectStep = (id, payload) => api(`/api/admin/projects/${id}/steps`, { method: 'POST', body: JSON.stringify(payload) });
export const updateProjectStep = (id, stepId, payload) => api(`/api/admin/projects/${id}/steps/${stepId}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteProjectStep = (id, stepId) => api(`/api/admin/projects/${id}/steps/${stepId}`, { method: 'DELETE' });
export const reorderProjectSteps = (id, ordered_ids) => api(`/api/admin/projects/${id}/steps/reorder`, { method: 'PUT', body: JSON.stringify({ ordered_ids }) });

// Project printables
export const getProjectPrintables = (id) => api(`/api/admin/projects/${id}/printables`);
export const createProjectPrintable = (id, formData) => api(`/api/admin/projects/${id}/printables`, { method: 'POST', body: formData });
export const updateProjectPrintable = (id, printableId, payload) => api(`/api/admin/projects/${id}/printables/${printableId}`, {
  method: 'PUT',
  body: payload instanceof FormData ? payload : JSON.stringify(payload),
});
export const deleteProjectPrintable = (id, printableId) => api(`/api/admin/projects/${id}/printables/${printableId}`, { method: 'DELETE' });

// Project proposals
export const getProjectProposals = (id) => api(`/api/admin/projects/${id}/proposals`);
export const createProjectProposal = (id, payload) => api(`/api/admin/projects/${id}/proposals`, { method: 'POST', body: JSON.stringify(payload) });
export const updateProposal = (id, payload) => api(`/api/admin/proposals/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const approveProposal = (id) => api(`/api/admin/proposals/${id}/approve`, { method: 'POST' });
export const deleteProposal = (id) => api(`/api/admin/proposals/${id}`, { method: 'DELETE' });

// Project invoices
export const getProjectInvoices = (id) => api(`/api/admin/projects/${id}/invoices`);
export const createProjectInvoice = (id, payload) => api(`/api/admin/projects/${id}/invoices`, { method: 'POST', body: JSON.stringify(payload) });
export const updateInvoice = (id, payload) => api(`/api/admin/invoices/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const issueInvoice = (id) => api(`/api/admin/invoices/${id}/issue`, { method: 'POST' });
export const deleteInvoice = (id) => api(`/api/admin/invoices/${id}`, { method: 'DELETE' });

// Project activity / financials
export const getProjectActivity = (id) => api(`/api/admin/projects/${id}/activity`);
export const addProjectActivity = (id, payload) => api(`/api/admin/projects/${id}/activity`, { method: 'POST', body: JSON.stringify(payload) });
export const getProjectFinancials = (id) => api(`/api/admin/projects/${id}/financials`);

const DELIVERY_API = '/api/admin';
export const getDeliveryLocations = (search = '') => api(`${DELIVERY_API}/delivery-locations?search=${encodeURIComponent(search || '')}`);
export const createDeliveryLocation = (payload) => api(`${DELIVERY_API}/delivery-locations`, { method: 'POST', body: JSON.stringify(payload) });
export const getProjectDeliveries = (projectId) => api(`${DELIVERY_API}/projects/${projectId}/deliveries`);
export const getProjectDeliveryProgress = (projectId) => api(`${DELIVERY_API}/projects/${projectId}/delivery-progress`);
export const getProjectBrandStores = (projectId, params = {}) => {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== ''));
  return api(`${DELIVERY_API}/projects/${projectId}/brand-stores${q.toString() ? `?${q}` : ''}`);
};
export const createDelivery = (projectId, payload) => api(`${DELIVERY_API}/projects/${projectId}/deliveries`, { method: 'POST', body: JSON.stringify(payload) });
export const getDelivery = (id) => api(`${DELIVERY_API}/deliveries/${id}`);
export const updateDelivery = (id, payload) => api(`${DELIVERY_API}/deliveries/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteDelivery = (id) => api(`${DELIVERY_API}/deliveries/${id}`, { method: 'DELETE' });
export const createDeliveryRoute = (deliveryId, payload) => api(`${DELIVERY_API}/deliveries/${deliveryId}/routes`, { method: 'POST', body: JSON.stringify(payload) });
export const getDeliveryRoute = (id) => api(`${DELIVERY_API}/delivery-routes/${id}`);
export const updateDeliveryRoute = (id, payload) => api(`${DELIVERY_API}/delivery-routes/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const optimizeDeliveryRoute = (id) => api(`${DELIVERY_API}/delivery-routes/${id}/optimize`, { method: 'POST' });
export const reorderDeliveryRoute = (id, ordered_stop_ids) => api(`${DELIVERY_API}/delivery-routes/${id}/reorder`, { method: 'POST', body: JSON.stringify({ ordered_stop_ids }) });
export const updateDeliveryStopStatus = (id, payload) => api(`${DELIVERY_API}/delivery-stops/${id}/status`, { method: 'POST', body: JSON.stringify(payload) });
export async function uploadDeliveryProof(file, stopId) {
  let photo = file;
  let id = stopId;
  if ((typeof file === 'string' || typeof file === 'number') && stopId && typeof stopId !== 'string') { id = file; photo = stopId; }
  if (id == null && photo && typeof photo === 'object') { id = photo.stop_id || photo.delivery_stop_id; }
  if (id == null || !photo) throw new Error('Stop and photo are required');
  const fd = new FormData();
  fd.append('photo', photo.file || photo);
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${DELIVERY_API}/delivery-stops/${id}/proof`, { method: 'POST', headers, body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && getToken()) {
      clearSession();
      window.dispatchEvent(new CustomEvent('btl:session-expired'));
    }
    throw new Error(data.error || 'Upload failed');
  }
  return data;
}
export const getDeliveryStopProof = (id) => api(`${DELIVERY_API}/delivery-stops/${id}/proof`);
export const verifyDeliveryProof = (id, notes) => api(`${DELIVERY_API}/delivery-proofs/${id}/verify`, { method: 'POST', body: JSON.stringify({ notes }) });
export const rejectDeliveryProof = (id, notes) => api(`${DELIVERY_API}/delivery-proofs/${id}/reject`, { method: 'POST', body: JSON.stringify({ notes }) });
export const deleteDeliveryProof = (idOrStopId, byStop = false) => api(byStop ? `${DELIVERY_API}/delivery-stops/${idOrStopId}/proof` : `${DELIVERY_API}/delivery-proofs/${idOrStopId}`, { method: 'DELETE' });

// Session helpers used by the panel shell
export const persistStaff = (user, token) => setSession(user, token);
export const getStaffToken = getToken;
export const getStaffUser = getStaff;
// ---------- Vendors ----------
// A vendor is a supplier we pay, never a customer. Their payouts are ordinary
// ledger rows with direction 'out' and vendor_id set.
export const getVendors = () => api('/api/admin/vendors');
export const createVendor = (payload) => api('/api/admin/vendors', { method: 'POST', body: JSON.stringify(payload) });
export const updateVendor = (id, payload) => api(`/api/admin/vendors/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const getVendorBills = (params = {}) => {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== ''));
  return api(`/api/admin/vendors/bills${q.toString() ? `?${q}` : ''}`);
};
export const createVendorBill = (payload) => api('/api/admin/vendors/bills', { method: 'POST', body: JSON.stringify(payload) });
export const approveVendorBill = (id, payload) => api(`/api/admin/vendors/bills/${id}/approve`, { method: 'PUT', body: JSON.stringify(payload) });
export const rejectVendorBill = (id, reason) => api(`/api/admin/vendors/bills/${id}/reject`, { method: 'PUT', body: JSON.stringify({ reason }) });
export const getNotifyChannels = () => api('/api/admin/notify/channels');

// ---------- Vendor service catalogue ----------
// What a vendor sells and at what rate per unit. Purchase orders are priced
// from this list, so it lives on the vendor (directory) side and is edited
// there.
export const getVendorServices = (vendorId) => api(`/api/admin/vendors/${vendorId}/services`);
export const createVendorService = (vendorId, payload) =>
  api(`/api/admin/vendors/${vendorId}/services`, { method: 'POST', body: JSON.stringify(payload) });
export const updateVendorService = (vendorId, serviceId, payload) =>
  api(`/api/admin/vendors/${vendorId}/services/${serviceId}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteVendorService = (vendorId, serviceId) =>
  api(`/api/admin/vendors/${vendorId}/services/${serviceId}`, { method: 'DELETE' });

// ---------- Purchase Orders ----------
// A PO commits to a vendor before anything is owed. `lines` is only
// {service_id, qty} — the rate, GST and total are computed on the server, so
// there is deliberately no way to send a price from the browser.
export const getPurchaseOrders = (params = {}) => {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== ''));
  return api(`/api/admin/pos${q.toString() ? `?${q}` : ''}`);
};
export const getPurchaseOrder = (id) => api(`/api/admin/pos/${id}`);
export const createPurchaseOrder = (payload) => api('/api/admin/pos', { method: 'POST', body: JSON.stringify(payload) });
export const updatePurchaseOrder = (id, payload) => api(`/api/admin/pos/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const approvePurchaseOrder = (id) => api(`/api/admin/pos/${id}/approve`, { method: 'PUT' });
export const rejectPurchaseOrder = (id, reason) => api(`/api/admin/pos/${id}/reject`, { method: 'PUT', body: JSON.stringify({ reason }) });
export const billPurchaseOrder = (id, payload) => api(`/api/admin/pos/${id}/bills`, { method: 'POST', body: JSON.stringify(payload) });

// ---------- Attributed collection (lead / order) ----------
// Same collect rail as the Accounts tab, but the movement is tagged so
// "money spent vs received on this lead" is a lookup, not a guess.
export const collectFor = (kind, id, payload) =>
  api('/api/admin/payments/collect/for', { method: 'POST', body: JSON.stringify({ kind, id, ...payload }) });
export const getMoneyFor = (kind, id) => api(`/api/admin/payments/for/${kind}/${id}`);

// ---------- Unified booking & campaign workflow ----------
export const WF_API = '/api/admin/workflow';
const wf = (path, opts = {}) => api(`${WF_API}${path}`, opts);
const wfPost = (path, body = {}) => wf(path, { method: 'POST', body: JSON.stringify(body) });

export const getWorkflowDashboard = () => wf('/dashboard');
export const getWorkflowBookings = (params = {}) => {
  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.status) qs.set('status', params.status);
  return wf(`/bookings${qs.toString() ? `?${qs}` : ''}`);
};
export const getWorkflowBooking = (key) => wf(`/bookings/${encodeURIComponent(key)}`);
export const convertWorkflowBooking = (bookingKey) => wfPost('/bookings/convert', { booking_key: bookingKey });
export const saveWorkflowLocations = (projectId, locations) => wf(`/projects/${projectId}/locations`, { method: 'PUT', body: JSON.stringify({ locations }) });
export const saveWorkflowLocation = (projectId, locationId, payload) => wf(`/projects/${projectId}/locations/${locationId}`, { method: 'PUT', body: JSON.stringify(payload) });
export const getWorkflowAssignments = (params = {}) => {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v != null && v !== '') qs.set(k, v);
  return wf(`/assignments${qs.toString() ? `?${qs}` : ''}`);
};
export const getWorkflowWorkloads = () => wf('/assignments/workloads');
export const getWorkflowAssignmentHistory = (projectId) => wf(`/projects/${projectId}/assignments/history`);
export const assignWorkflowPM = (projectId, payload) => wfPost(`/projects/${projectId}/assignments/pm`, payload);
export const assignWorkflowStaff = (projectId, payload) => wfPost(`/projects/${projectId}/assignments`, payload);
export const updateWorkflowAssignmentStatus = (projectId, assignmentId, status) => wf(`/projects/${projectId}/assignments/${assignmentId}`, { method: 'PUT', body: JSON.stringify({ status }) });
export const getWorkflowRecee = (projectId) => wf(`/projects/${projectId}/recee`);
export const createWorkflowRecee = (projectId, payload) => wfPost(`/projects/${projectId}/recee`, payload);
export const assignWorkflowRecee = (projectId, id, payload) => wfPost(`/projects/${projectId}/recee/${id}/assign`, payload);
export const submitWorkflowRecee = (projectId, id, payload) => wfPost(`/projects/${projectId}/recee/${id}/submit`, payload);
export const reviewWorkflowRecee = (projectId, id, payload) => wfPost(`/projects/${projectId}/recee/${id}/review`, payload);
export const getWorkflowExecution = (projectId) => wf(`/projects/${projectId}/execution`);
export const addWorkflowExecution = (projectId, payload) => wfPost(`/projects/${projectId}/execution`, payload);
export const getWorkflowProof = (projectId) => wf(`/projects/${projectId}/proof`);
export const submitWorkflowProof = (projectId, payload) => wfPost(`/projects/${projectId}/proof`, payload);
export const reviewWorkflowProof = (projectId, proofId, payload) => wfPost(`/projects/${projectId}/proof/${proofId}/review`, payload);
export const getWorkflowReport = (projectId) => wf(`/projects/${projectId}/report`);
export const generateWorkflowReport = (projectId) => wfPost(`/projects/${projectId}/report/generate`);
export const publishWorkflowReport = (projectId, payload = {}) => wfPost(`/projects/${projectId}/report/publish`, payload);
export const getWorkflowPayments = () => wf('/payments');
export const confirmWorkflowPayment = (payload) => wfPost('/payments/confirm', payload);
export const processWorkflowReminders = (now) => wfPost('/payments/process-reminders', { now });
export const getWorkflowClosure = (projectId) => wf(`/projects/${projectId}/closure`);
export const closeWorkflowProject = (projectId) => wfPost(`/projects/${projectId}/close`);
export const getWorkflowTeamRoles = () => wf('/team-roles');
export const getWorkflowAudit = () => wf('/audit');
export const uploadWorkflowEvidence = async (files) => {
  const fd = new FormData();
  for (const file of Array.isArray(files) ? files : [files]) fd.append('files', file);
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${WF_API}/evidence/upload`, { method: 'POST', headers, body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Evidence upload failed');
  return data;
};
