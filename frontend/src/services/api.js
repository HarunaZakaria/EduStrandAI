import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance with defaults
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor — attach JWT token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor — handle 401 (token expired)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            // Redirect to login if not already there
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// ─── Auth API ────────────────────────────────────────
export const registerUser = async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
};

export const loginUser = async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
};

export const getMe = async () => {
    const response = await api.get('/auth/me');
    return response.data;
};

// ─── Lesson API ──────────────────────────────────────
export const generateLesson = async (lessonData) => {
    const response = await api.post('/generate-lesson', lessonData);
    return response.data;
};

export const getLessonHistory = async (page = 1, limit = 10) => {
    const response = await api.get(`/lessons/history?page=${page}&limit=${limit}`);
    return response.data;
};

export const deleteLesson = async (id) => {
    const response = await api.delete(`/lessons/${id}`);
    return response.data;
};

// ─── Payment API ─────────────────────────────────────
export const createCheckoutSession = async () => {
    const response = await api.post('/payments/create-checkout-session');
    return response.data;
};

export const getSubscriptionStatus = async () => {
    const response = await api.get('/payments/status');
    return response.data;
};

export default api;
