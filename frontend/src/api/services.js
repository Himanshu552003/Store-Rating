import api from './axios';

// removes empty values so the url stays clean
function cleanParams(params) {
  const result = {};
  Object.keys(params).forEach((key) => {
    if (params[key] !== '' && params[key] !== null && params[key] !== undefined) {
      result[key] = params[key];
    }
  });
  return result;
}

export const authService = {
  login: (data) => api.post('/auth/login', data),
  signup: (data) => api.post('/auth/signup', data),
  getProfile: () => api.get('/auth/me'),
  changePassword: (data) => api.put('/auth/password', data),
  updateProfile: (data) => api.put('/auth/profile', data),
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return api.post('/auth/avatar', formData);
  },
  removeAvatar: () => api.delete('/auth/avatar'),
};

export const adminService = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params: cleanParams(params) }),
  getUser: (id) => api.get(`/admin/users/${id}`),
  createUser: (data) => api.post('/admin/users', data),
  getStores: (params) => api.get('/admin/stores', { params: cleanParams(params) }),
  createStore: (data) => api.post('/admin/stores', data),
  getAvailableOwners: () => api.get('/admin/store-owners/available'),
};

export const storeService = {
  getStores: (params) => api.get('/stores', { params: cleanParams(params) }),
  submitRating: (storeId, value) => api.put(`/stores/${storeId}/rating`, { value }),
};

export const ownerService = {
  getDashboard: (params) => api.get('/owner/dashboard', { params: cleanParams(params) }),
};
