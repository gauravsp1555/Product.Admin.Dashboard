import axios from 'axios';

const axiosInstance = axios.create({
    baseURL: 'https://dummyjson.com',
    timeout: 15000,
});

export function isRequestCanceled(error) {
    return axios.isCancel(error) || error?.code === 'ERR_CANCELED';
}

axiosInstance.interceptors.request.use(
    (config) => {
        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (isRequestCanceled(error)) {
            return Promise.reject(error);
        }

        const status = error?.response?.status;
        const requestUrl = error?.config?.url || '';
        const isAuthEndpoint = requestUrl.includes('/auth/login');

        // Clear stale token and redirect on 401 for protected API calls
        if (status === 401 && !isAuthEndpoint && typeof window !== 'undefined') {
            localStorage.removeItem('token');
            if (window.location.pathname !== '/login') {
                window.location.replace('/login');
            }
        }

        let userMessage = 'Something went wrong. Please try again.';
        if (error?.response?.data?.message) {
            userMessage = error.response.data.message;
        } else if (error?.code === 'ECONNABORTED') {
            userMessage = 'Request timed out. Please try again.';
        } else if (!error?.response) {
            userMessage = 'Network error. Please check your connection and retry.';
        } else if (status === 404) {
            userMessage = 'Requested resource was not found.';
        }

        error.userMessage = userMessage;
        return Promise.reject(error);
    }
);

export default axiosInstance;
