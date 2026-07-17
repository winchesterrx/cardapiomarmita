import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Injeta token JWT automaticamente em cada requisição
api.interceptors.request.use(config => {
  const token = localStorage.getItem('marmita_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Redireciona para login se 401
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('marmita_token');
      localStorage.removeItem('marmita_user');
      window.location.href = '/admin/login';
    }
    return Promise.reject(err);
  }
);

export default api;
