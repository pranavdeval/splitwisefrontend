import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  health: () => api.get('/api/auth/health'),
};

// Group APIs
export const groupAPI = {
  createGroup: (data) => api.post('/group', data),
  getGroups: () => api.get('/groups'),
  getGroup: (groupId) => api.get(`/group/${groupId}`),
  joinGroup: (groupId) => api.post(`/group/${groupId}/member`),
  addExpense: (groupId, data) => api.post(`/group/${groupId}/expense`, data),
};

export default api;
