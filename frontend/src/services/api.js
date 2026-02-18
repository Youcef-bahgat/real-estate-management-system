import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Set up axios interceptor for authentication
axios.interceptors.request.use(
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

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Dashboard API
export const getDashboardStats = async () => {
  const response = await axios.get(`${API_URL}/dashboard/stats`);
  return response.data;
};

// Properties API
export const getProperties = async (params) => {
  const response = await axios.get(`${API_URL}/properties`, { params });
  return response.data;
};

export const getProperty = async (id) => {
  const response = await axios.get(`${API_URL}/properties/${id}`);
  return response.data;
};

export const createProperty = async (data) => {
  const response = await axios.post(`${API_URL}/properties`, data);
  return response.data;
};

export const updateProperty = async (id, data) => {
  const response = await axios.put(`${API_URL}/properties/${id}`, data);
  return response.data;
};

export const deleteProperty = async (id) => {
  const response = await axios.delete(`${API_URL}/properties/${id}`);
  return response.data;
};

// Units API
export const getUnits = async (params) => {
  const response = await axios.get(`${API_URL}/units`, { params });
  return response.data;
};

export const getUnit = async (id) => {
  const response = await axios.get(`${API_URL}/units/${id}`);
  return response.data;
};

export const createUnit = async (data) => {
  const response = await axios.post(`${API_URL}/units`, data);
  return response.data;
};

export const updateUnit = async (id, data) => {
  const response = await axios.put(`${API_URL}/units/${id}`, data);
  return response.data;
};

export const deleteUnit = async (id) => {
  const response = await axios.delete(`${API_URL}/units/${id}`);
  return response.data;
};

// Tenants API
export const getTenants = async (params) => {
  const response = await axios.get(`${API_URL}/tenants`, { params });
  return response.data;
};

export const getTenant = async (id) => {
  const response = await axios.get(`${API_URL}/tenants/${id}`);
  return response.data;
};

export const createTenant = async (data) => {
  const response = await axios.post(`${API_URL}/tenants`, data);
  return response.data;
};

export const updateTenant = async (id, data) => {
  const response = await axios.put(`${API_URL}/tenants/${id}`, data);
  return response.data;
};

export const deleteTenant = async (id) => {
  const response = await axios.delete(`${API_URL}/tenants/${id}`);
  return response.data;
};

// Payments API
export const getPayments = async (params) => {
  const response = await axios.get(`${API_URL}/payments`, { params });
  return response.data;
};

export const getPayment = async (id) => {
  const response = await axios.get(`${API_URL}/payments/${id}`);
  return response.data;
};

export const createPayment = async (data) => {
  const response = await axios.post(`${API_URL}/payments`, data);
  return response.data;
};

export const updatePayment = async (id, data) => {
  const response = await axios.put(`${API_URL}/payments/${id}`, data);
  return response.data;
};

export const deletePayment = async (id) => {
  const response = await axios.delete(`${API_URL}/payments/${id}`);
  return response.data;
};

// Reports API
export const getMonthlyReport = async (year, month) => {
  const response = await axios.get(`${API_URL}/reports/monthly`, {
    params: { year, month }
  });
  return response.data;
};

export const getAnnualReport = async (year) => {
  const response = await axios.get(`${API_URL}/reports/annual`, {
    params: { year }
  });
  return response.data;
};

export const getTenantReport = async (tenantId) => {
  const response = await axios.get(`${API_URL}/reports/tenant/${tenantId}`);
  return response.data;
};

export const getPropertyReport = async (propertyId) => {
  const response = await axios.get(`${API_URL}/reports/property/${propertyId}`);
  return response.data;
};

export const exportReport = async (type, params, format = 'pdf') => {
  const response = await axios.get(`${API_URL}/reports/export/${type}`, {
    params: { ...params, format },
    responseType: 'blob'
  });
  return response.data;
};

// Auth API
export const login = async (email, password) => {
  const response = await axios.post(`${API_URL}/auth/login`, { email, password });
  return response.data;
};

export const logout = async () => {
  const response = await axios.post(`${API_URL}/auth/logout`);
  return response.data;
};

export const verifyToken = async () => {
  const response = await axios.get(`${API_URL}/auth/verify`);
  return response.data;
};

export const changePassword = async (currentPassword, newPassword) => {
  const response = await axios.post(`${API_URL}/auth/change-password`, {
    current_password: currentPassword,
    new_password: newPassword
  });
  return response.data;
};