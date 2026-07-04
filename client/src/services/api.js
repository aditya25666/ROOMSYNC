import axios from 'axios';
import { toast } from 'react-hot-toast';

// Base API configuration
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor - Add auth token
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

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      toast.error('Session expired. Please login again.');
      window.location.href = '/login';
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again.');
    }
    return Promise.reject(error);
  }
);

// 🔥 AUTH API
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
};

// 🔥 LISTINGS API
export const listingsAPI = {
  // Get listings with filters
  getAll: (params = {}) => api.get(localStorage.getItem('token') ? '/listings' : '/listings/public', { params }),
  getPublic: (params = {}) => api.get('/listings/public', { params }),
  getOne: (id) => api.get(localStorage.getItem('token') ? `/listings/${id}` : `/listings/public/${id}`),
  create: (data) => api.post('/listings', data),
  update: (id, data) => api.patch(`/listings/${id}`, data),
  delete: (id) => api.delete(`/listings/${id}`),
  myListings: () => api.get('/listings/my'),
};

// 🔥 APPLICATIONS API
export const applicationsAPI = {
  // Apply to listing
  apply: (listingId) => api.post('/applications/apply', { listingId }),
  
  // Get applications
  getAll: (params = {}) => api.get('/applications', { params }),
  getMyApplications: () => api.get('/applications?type=tenant'),
  
  // Owner actions
  selectApplicant: (applicationId) => api.patch(`/applications/${applicationId}/select`),
  rejectApplicant: (applicationId) => api.patch(`/applications/${applicationId}/reject`),
  ownerConfirm: (applicationId, data) => api.post(`/applications/${applicationId}/owner-confirm`, data),
  
  // Tenant OTP verification
  verifyOtp: (applicationId, otp) => api.post(`/applications/${applicationId}/verify`, { otp }),
};

// 🔥 AGREEMENTS API
export const agreementsAPI = {
  create: (data) => api.post('/agreements', data),
  getAll: () => api.get('/agreements'),
  getMyAgreements: (params = {}) => api.get('/agreements/my', { params }),
  getOne: (id) => api.get(`/agreements/${id}`),
  download: (id) => api.get(`/agreements/${id}/download`, { responseType: 'blob' }),
  sign: (agreementId, otp = '') => api.post(`/agreements/${agreementId}/sign`, { otp }),
};

// Monetization API
export const paymentsAPI = {
  plans: () => api.get('/payments/plans'),
  purchasePlan: (planId) => api.post('/payments/upgrade', { planId }),
  payAgreement: (agreementId) => api.post(`/payments/agreements/${agreementId}/pay`),
};

export const ratingsAPI = {
  createOrUpdate: (data) => api.post('/ratings', data),
  getUserRatings: (userId) => api.get(`/ratings/user/${userId}`),
};

// 🔥 USERS API (Future expansion)
export const usersAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.patch('/users/profile', data),
};

// 🔥 Default export for direct usage
export default api;

// 🔥 API Health Check
export const healthCheck = () => api.get('/health');
