import axios from 'axios';
import Cookie from 'js-cookie';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
});

api.interceptors.request.use(
    (config) => {
        const token = Cookie.get('token');

        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            Cookie.remove('token');
            Cookie.remove('isAdmin');
            localStorage.removeItem('user');
            localStorage.removeItem('token');

            // if (typeof window !== 'undefined') {
            //     window.location.href = '/';
            // }
        }

        return Promise.reject(error);
    }
);

export default api;