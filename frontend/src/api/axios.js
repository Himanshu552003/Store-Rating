import axios from 'axios';

export const TOKEN_KEY = 'token';
export const USER_KEY = 'user';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

// attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// if the token is expired/invalid, logout the user
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config && error.config.url.includes('/auth/login');
    if (error.response && error.response.status === 401 && !isLoginRequest) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// uploaded files are served by the backend, so prefix the backend origin when VITE_API_URL is set
export function getFileUrl(path) {
  if (!path) return '';
  const apiUrl = import.meta.env.VITE_API_URL;
  return apiUrl ? new URL(apiUrl).origin + path : path;
}

export function getErrorMessage(error) {
  if (error.response && error.response.data && error.response.data.message) {
    return error.response.data.message;
  }
  return 'Something went wrong. Please try again.';
}

// field level errors sent by the backend validation middleware
export function getFieldErrors(error) {
  if (error.response && error.response.data && error.response.data.errors) {
    return error.response.data.errors;
  }
  return {};
}

export default api;
