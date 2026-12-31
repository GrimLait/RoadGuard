const API_BASE_URL = 'http://localhost:8001';

// 1. Робота зі сховищем токенів (localStorage)
export const tokenStorage = {
    getAccessToken: () => localStorage.getItem('access_token'),
    getRefreshToken: () => localStorage.getItem('refresh_token'),
    setTokens: (accessToken, refreshToken) => {
        localStorage.setItem('access_token', accessToken);
        localStorage.setItem('refresh_token', refreshToken);
    },
    clearTokens: () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
    },
};

// 2. Універсальна обгортка над fetch з автоматичним Bearer-токеном
export async function apiRequest(endpoint, options = {}) {
    const token = tokenStorage.getAccessToken();

    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    // Якщо токен є - автоматично додаємо заголовок Authorization: Bearer <token>
    if (token) {
        headers['Authorization'] = `Bearer ${token}`
    }
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    return response;
}

// 3. Функції авторизації (API)
export const authApi = {
    register: (data) =>
        apiRequest('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify(data),
        }),
    
    login: (credentials) =>
        apiRequest('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials),
        }),
};

export const usersApi = {
    getMe: () => apiRequest('/api/users/me'),

    updateMe: (data) =>
        apiRequest('/api/users/me', {
            method: 'PATCH',
            body: JSON.stringify(data),
        }),
};
