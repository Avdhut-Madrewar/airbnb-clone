import axios from 'axios';

const api = axios.create({ baseURL: (import.meta.env.VITE_API_URL || '').replace(/\/$/, '') + '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;

export const errMsg = (e) => e.response?.data?.message || e.message || 'Something went wrong.';
export const money = (n) => '₹' + Number(n).toLocaleString('en-IN');
export const today = () => new Date().toISOString().slice(0, 10);
export const nightsBetween = (a, b) => (a && b ? Math.round((new Date(b) - new Date(a)) / 864e5) : 0);
export const day = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const PROPERTY_TYPES = ['Apartment', 'Villa', 'Cabin', 'Beach house', 'Farm stay'];
