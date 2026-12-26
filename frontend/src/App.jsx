import React, {useState, useEffect } from 'react';
import AuthPage from './pages/AuthPage';
import { tokenStorage } from './services/api';

export default function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        // Перевіряємо токен при завантаженні сторінки
        if (tokenStorage.getAccessToken()) {
            setIsAuthenticated(true);
        }
    }, []);

    const handleLogout = () => {
        tokenStorage.clearTokens();
        setIsAuthenticated(false);
    };

    if (isAuthenticated) {
        return (
            <main className="rg-screen" style={{ textAlign: 'center', justifyContent: 'center', gap: '20px' }}>
                <h1 style={{ color: '#FFC400', fontSize: '24px' }}>
                    Вхід виконано успішно!
                </h1>
                <p style={{ color: '#A9B4C2', fontSize: '14px' }}>
                    JWT Access та Refresh токени збережені в пам'яті браузера.
                </p>
                <button type="button" className="rg-btn rg-btn--primary" onClick={handleLogout}>
                    Вийти з акаунту
                </button>
            </main>
        )
    }

    return <AuthPage onLoginSuccess={() => setIsAuthenticated(true)} />;
}
