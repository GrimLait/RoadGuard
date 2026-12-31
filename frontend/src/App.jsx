import React, { useState, useEffect } from 'react';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import { tokenStorage } from './services/api';

export default function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        if (tokenStorage.getAccessToken()) {
            setIsAuthenticated(true);
        }
    }, []);

    const handleLogout = () => {
        tokenStorage.clearTokens();
        setIsAuthenticated(false);
    };

    if (isAuthenticated) {
        return <ProfilePage onLogout={handleLogout} />;
    }

    return <AuthPage onLoginSuccess={() => setIsAuthenticated(true)} />;
}
