import React, { useState } from 'react';

export default function App() {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [trainingConsent, setTrainingConsent] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
        if (fullName.length < 2) {
            setError("Введіть коректне ім'я та прізвище.");
            return;
        }
        if (password.length < 8) {
            setError('Пароль має містити щонайменше 8 символів.');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch('http://localhost:8001/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    full_name: fullName,
                    email: email,
                    password: password,
                    training_consent: trainingConsent,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                if (typeof data.detail === 'string') {
                    setError(data.detail);
                    return;
                }

                if (Array.isArray(data.detail) && data.detail.length > 0) {
                    const firstError = data.detail[0];
                    const field = firstError.loc[firstError.loc.length - 1];

                    if (field === 'email') {
                        setError('Введіть коректну адресу електронної пошти.');
                    } else if (field === 'password') {
                        if (firstError.type === 'string_too_short') {
                            setError('Пароль має містити щонайменше 8 символів.');
                        } else {
                            setError('Пароль занадто довгий. Будь ласка, скоротіть його.');
                        }
                    } else if (field === 'full_name') {
                        setError("Введіть коректне ім'я та прізвище.");
                    } else {
                        setError(firstError.msg || 'Помилка валідації форми.');
                    }
                    return;
                }

                setError('Невідома помилка сервера.');
                return;
            }

            setSuccess('Акаунт успішно створено!');
            setFirstName('');
            setLastName('');
            setEmail('');
            setPassword('');
            setTrainingConsent(false);
        } catch (err) {
            setError("Не вдалося зв'язатися з сервером.")
        } finally {
            setLoading(false);
        }
    };

    const inputStyle = {
        width: '100%',
        padding: '14px',
        backgroundColor: '#161b22',
        border: '1px solid #30363d',
        borderRadius: '8px',
        color: '#fff',
        fontSize: '15px',
        outline: 'none',
        boxSizing: 'border-box'
    };

    const labelStyle = {
        display: 'block',
        fontSize: '13px',
        color: '#d1d5db',
        marginBottom: '6px'
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '44px', height: '44px', backgroundColor: '#f59e0b', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#000' }}>
                    RG
                </div>
                <h1 style={{ fontSize: '24px', margin: 0 }}>RoadGuard</h1>
            </div>

            <p style={{ color: '#8b949e', fontSize: '14px', margin: 0 }}>
                Допоможіть зробити дороги безпечнішими
            </p>

            {/* Tabs */}
            <div style={{ display: 'flex', backgroundColor: '#161b22', borderRadius: '8px', padding: '4px' }}>
                <button type="button" style={{ flex: 1, padding: '10px', background: 'transparent', color: '#8b949e', border: 'none', borderRadius: '6px', cursor: 'pointer'}}>
                    Вхід
                </button>
                <button type="button" style={{ flex: 1, padding: '10px', backgroundColor: '#f59e0b', color: '#000', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer'}}>
                    Реєстрація
                </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ flex: 1 }}>
                        <label style={labelStyle}>
                            Ім'я
                        </label>
                        <input 
                            type="text"
                            placeholder="Назарій"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            style={inputStyle} 
                        />
                    </div>
                    <div style={{ flex: 1 }}>
                        <label style={labelStyle}>
                            Прізвище
                        </label>
                        <input 
                            type="text"
                            placeholder="Греб"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            style={inputStyle} 
                        />
                    </div>
                </div>
                

                <div>
                    <label style={labelStyle}>
                        Електронна пошта
                    </label>
                    <input 
                        type="email"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        style={inputStyle}
                    /> 
                </div>

                <div>
                    <label style={labelStyle}>
                        Пароль
                    </label>
                    <div style={{ position: 'relative' }}>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Щонайменше 8 символів"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={{ ...inputStyle, paddingRight: '44px' }}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#8b949e', cursor: 'pointer', fontSize: '13px' }}
                        >
                            {showPassword ? 'Сховати' : 'Показати'}
                        </button>
                    </div>
                </div>

                {/* Consent Checkbox */}
                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', padding: '12px', backgroundColor: '#161b22', borderRadius: '8px', border: '1px solid #30363d' }}>
                    <input
                        type="checkbox"
                        id="consent"
                        checked={trainingConsent}
                        onChange={(e) => setTrainingConsent(e.target.checked)}
                        style={{ marginTop: '3px', cursor: 'pointer' }}
                    />
                    <label htmlFor="consent" style={{ fontSize: '12px', color: '#c9d1d9', cursor: 'pointer', lineHeight: '1.4' }}>
                        <strong>
                            Дозволяю використовувати мої фото для донавчання моделі ШІ
                        </strong>
                        <span style={{ display: 'block', color: '#8b949e', marginTop: '2px' }}>
                            Необов'язково. Згоду можна змінити в налаштуваннях акаунту.
                        </span>
                    </label>
                </div>

                {error && (
                    <div style={{ padding: '10px', backgroundColor: '#451212', border: '1px solid #f85149', borderRadius: '8px', color: '#ff7b72', fontSize: '13px' }}>
                        {error}
                    </div>
                )}

                {success && (
                    <div style={{ padding: '10px', backgroundColor: '#0f2d1a', border: '1px solid #2ea043', borderRadius: '8px', color: '#56d364', fontSize: '13px' }}>
                        {success}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    style={{ width: '100%', padding: '14px', backgroundColor: '#f59e0b', color: '#000', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '6px' }}
                >
                    {loading ? 'Реєстрація...' : 'Зареєструватися'}
                </button>

                <button
                    type="button"
                    style={{ width: '100%', padding: '12px', backgroundColor: 'transparent', color: '#fff', border: '1px solid #30363d', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' }}
                >
                    Спробувати без реєстрації
                </button>
            </form>

            <p style={{ textAlign: 'center', fontSize: '11px', color: '#8b949e', margin: 0 }}>
                Реєструючись, ви погоджуєтесь з умовами використання та політикою конфіденційності.
            </p>
        </div>
    );
}
