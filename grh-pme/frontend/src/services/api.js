// frontend/src/services/api.js
import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
});

// Inject JWT token automatically
API.interceptors.request.use(config => {
  const token = localStorage.getItem('grh_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('grh_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authService = {
  login: (email, password) => API.post('/auth/login', { email, password }),
  getMe: () => API.get('/auth/me'),
};

// ── Employés ──────────────────────────────────────────────────────────────────
export const employeService = {
  getAll: () => API.get('/employes'),
  getById: (id) => API.get(`/employes/${id}`),
  getStats: () => API.get('/employes/stats'),
  create: (data) => API.post('/employes', data),
  update: (id, data) => API.put(`/employes/${id}`, data),
  remove: (id) => API.delete(`/employes/${id}`),
};

// ── Départements ──────────────────────────────────────────────────────────────
export const departementService = {
  getAll: () => API.get('/departements'),
  create: (data) => API.post('/departements', data),
  update: (id, data) => API.put(`/departements/${id}`, data),
  remove: (id) => API.delete(`/departements/${id}`),
};

// ── Congés ────────────────────────────────────────────────────────────────────
export const congeService = {
  getAll: () => API.get('/conges'),
  getByEmploye: (id) => API.get(`/conges/employe/${id}`),
  create: (data) => API.post('/conges', data),
  updateStatut: (id, statut) => API.patch(`/conges/${id}/statut`, { statut }),
  remove: (id) => API.delete(`/conges/${id}`),
};

// ── Grades ────────────────────────────────────────────────────────────────────
export const gradeService = {
  getAll: () => API.get('/grades'),
  getById: (id) => API.get(`/grades/${id}`),
  create: (data) => API.post('/grades', data),
  update: (id, data) => API.put(`/grades/${id}`, data),
  remove: (id) => API.delete(`/grades/${id}`),
};

// ── Paie ──────────────────────────────────────────────────────────────────────
export const paieService = {
  getAll: (mois, annee) => API.get('/paie', { params: { mois, annee } }),
  create: (data) => API.post('/paie', data),
  generer: (mois, annee) => API.post('/paie/generer', { mois, annee }),
  payer: (id) => API.patch(`/paie/${id}/payer`),
};

export default API;
