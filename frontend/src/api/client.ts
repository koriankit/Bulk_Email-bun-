import axios from 'axios';

// Backend runs on port 3000, Vite proxies all requests
const API = axios.create({
  baseURL: '',
  withCredentials: true, // send session_token cookie
  headers: { 'Content-Type': 'application/json' },
});

API.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401 && !window.location.pathname.includes('/login')) {
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── AUTH (/auth/...) ──────────────────────────────────
export const authApi = {
  register: (name: string, email: string, password: string) =>
    API.post('/auth/register', { name, email, password }),
  login: (email: string, password: string) =>
    API.post('/auth/login', { email, password }),
  logout: () => API.post('/auth/logout'),
  me: () => API.get('/auth/me'),
};

// ── SMTP CONFIG (/config/smtp/...) ───────────────────
export const configApi = {
  // Returns { success, userConfigs: [{id,name,host,port,...}] }
  getAll: () => API.get('/config/smtp'),
  create: (data: object) => API.post('/config/smtp', data),
  update: (id: string, data: object) => API.put(`/config/smtp/${id}`, data),
  delete: (id: string) => API.delete(`/config/smtp/${id}`),
  setDefault: (id: string) => API.post(`/config/smtp/${id}/default`),
  test: (data: object) => API.post('/config/smtp/test', data),
};

// ── SEND (/send, /batch-*, /scheduled-jobs, /parse-excel) ──
export const sendApi = {
  // FormData POST — contacts as excel file
  send: (formData: FormData) =>
    API.post('/send', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  parseExcel: (formData: FormData) =>
    API.post('/parse-excel', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getBatchStatus: () => API.get('/batch-status'),
  pauseBatch: () => API.post('/batch-pause'),
  resumeBatch: () => API.post('/batch-resume'),
  cancelBatch: () => API.delete('/batch-cancel'),
};

// ── DASHBOARD (/dashboard/...) ───────────────────────
export const dashboardApi = {
  pollStatus: () => API.get('/dashboard/poll-status'),
  getData: () => API.get('/dashboard/data'),
};

// ── REPORTS (/report/...) ────────────────────────────
export const reportApi = {
  getLogs: () => API.get('/report'),
  exportCsv: () => API.get('/report/export/csv', { responseType: 'blob' }),
  exportJson: () => API.get('/report/export/json', { responseType: 'blob' }),
  clearLogs: () => API.delete('/report/clear'),
};

// ── SCHEDULED JOBS (/scheduled-jobs/...) ─────────────
export const scheduleApi = {
  getJobs: () => API.get('/scheduled-jobs'),
  cancelJob: (id: string) => API.delete(`/scheduled-jobs/${id}`),
};

export default API;
