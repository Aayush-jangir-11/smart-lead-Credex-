const FORM_KEY = 'spendwise_form_state';
const AUDITS_KEY = 'spendwise_audits';

export function saveFormState(state) {
  try {
    localStorage.setItem(FORM_KEY, JSON.stringify(state));
  } catch {}
}

export function loadFormState() {
  try {
    const raw = localStorage.getItem(FORM_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAudit(id, auditData, formData) {
  try {
    const audits = getAllAudits();
    audits[id] = { auditData, formData, savedAt: new Date().toISOString() };
    localStorage.setItem(AUDITS_KEY, JSON.stringify(audits));
  } catch {}
}

export function getAudit(id) {
  try {
    const audits = getAllAudits();
    return audits[id] || null;
  } catch {
    return null;
  }
}

export function getAllAudits() {
  try {
    const raw = localStorage.getItem(AUDITS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function generateId() {
  return Math.random().toString(36).substring(2, 10) +
    Date.now().toString(36).substring(-4);
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
