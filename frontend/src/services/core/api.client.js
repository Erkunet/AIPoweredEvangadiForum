/**
 * Api Client Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import axios from 'axios';
const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3777',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});
apiClient.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    if (config.data instanceof FormData) {
        delete config.headers["Content-Type"];
    }
    return config;
}, error => {
    return Promise.reject(error);
});
apiClient.interceptors.response.use(response => {
    return response;
}, error => {
    const isAuthEndpoint = error.config?.url?.includes('/api/auth/login') ||
        error.config?.url?.includes('/api/auth/register');
    if (error.response?.status === 401 && !isAuthEndpoint) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/auth';
    }
    return Promise.reject(error);
});
export { apiClient };
