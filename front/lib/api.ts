import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// Intercepteur REQUEST — Ajoute le token JWT
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('ventes_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur RESPONSE — Redirige vers login si 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('ventes_token');
        localStorage.removeItem('ventes_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth ────────────────────────────────────────────────
export const loginApi = (data: { email: string; password: string }) =>
  api.post('/login', data);

export const registerApi = (data: { email: string; password: string; role?: string }) =>
  api.post('/register', data);

export const updateProfileApi = (data: { email: string; password?: string }) =>
  api.put('/profile', data);

// ─── Ventes ──────────────────────────────────────────────
export const getVentes = () => api.get('/ventes');
export const getBilan  = () => api.get('/ventes/bilan');

export const createVente = (data: {
  num_produit: string;
  design: string;
  prix: number;
  quantite: number;
}) => api.post('/ventes', data);

export const updateVente = (id: number, data: {
  num_produit: string;
  design: string;
  prix: number;
  quantite: number;
}) => api.put(`/ventes/${id}`, data);

export const deleteVente = (id: number) => api.delete(`/ventes/${id}`);

export default api;
