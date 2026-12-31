import React, { useState } from 'react';
import { Logo, EyeIcon, EyeOffIcon, CameraIcon } from '../components/icons';
import { authApi, tokenStorage } from '../services/api';
import './roadguard-auth.css';

export default function AuthPage({ onLoginSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' або 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const [values, setValues] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    trainingConsent: false,
  });

  const isRegister = mode === 'register';

  const change = (key) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues((prev) => ({ ...prev, [key]: val }));
  };

  const handleTabChange = (newMode) => {
    setMode(newMode);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Валідація на клієнті перед відправкою
    if (isRegister) {
      const fullName = `${values.firstName.trim()} ${values.lastName.trim()}`.trim();
      if (fullName.length < 2) {
        setError("Введіть коректне ім'я та прізвище.");
        return;
      }
    }

    if (values.password.length < 8) {
      setError('Пароль має містити щонайменше 8 символів.');
      return;
    }

    setLoading(true);

    try {
      let response;

      if (isRegister) {
        const fullName = `${values.firstName.trim()} ${values.lastName.trim()}`.trim();
        response = await authApi.register({
          full_name: fullName,
          email: values.email,
          password: values.password,
          training_consent: values.trainingConsent,
        });
      } else {
        response = await authApi.login({
          email: values.email,
          password: values.password,
        });
      }

      const data = await response.json();

      if (!response.ok) {
        // Обробка помилок рядком (наприклад, 401 або 409)
        if (typeof data.detail === 'string') {
          setError(data.detail);
          return;
        }

        // Обробка помилок валідації Pydantic (код 422)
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
          } else {
            setError(firstError.msg || 'Помилка валідації форми.');
          }
          return;
        }

        setError('Невідома помилка сервера.');
        return;
      }

      if (isRegister) {
        const loginResponse = await authApi.login({
          email: values.email,
          password: values.password,
        });
        const loginData = await loginResponse.json();

        if (loginResponse.ok) {
          tokenStorage.setTokens(loginData.access_token, loginData.refresh_token);
          onLoginSuccess?.(loginData);
        } else {
          setSuccess('Акаунт успішно створено! Тепер ви можете увійти.');
          setMode('login');
        }
      } else {
        tokenStorage.setTokens(data.access_token, data.refresh_token);
        onLoginSuccess?.(data);
      }
    } catch (err) {
      setError("Не вдалося зв'язатися з сервером.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={`rg-screen ${isRegister ? '' : 'rg-screen--login'}`}>
      <div className="rg-brand">
        <Logo />
        <span className="rg-brand__name">RoadGuard</span>
      </div>

      <p className="rg-tagline">
        {isRegister
          ? 'Допоможіть зробити дороги безпечнішими.'
          : 'З поверненням! Увійдіть, щоб повідомляти про дефекти доріг.'}
      </p>

      {/* Вкладки Вхід / Реєстрація */}
      <div className="rg-tabs" role="tablist">
        <button
          type="button"
          className="rg-tab"
          aria-selected={!isRegister}
          onClick={() => handleTabChange('login')}
        >
          Вхід
        </button>
        <button
          type="button"
          className="rg-tab"
          aria-selected={isRegister}
          onClick={() => handleTabChange('register')}
        >
          Реєстрація
        </button>
      </div>

      <form className="rg-form" onSubmit={handleSubmit}>
        {isRegister && (
          <div className="rg-row">
            <div className="rg-field">
              <label className="rg-label" htmlFor="firstName">Ім'я</label>
              <input
                id="firstName"
                className="rg-input"
                type="text"
                placeholder="Олена"
                required
                value={values.firstName}
                onChange={change('firstName')}
              />
            </div>
            <div className="rg-field">
              <label className="rg-label" htmlFor="lastName">
                Прізвище
              </label>
              <input
                id="lastName"
                className="rg-input"
                type="text"
                placeholder="Ковальчук"
                required
                value={values.lastName}
                onChange={change('lastName')}
              />
            </div>
          </div>
        )}

        <div className="rg-field">
          <label className="rg-label" htmlFor="email">
            Електронна пошта
          </label>
          <input
            id="email"
            className="rg-input"
            type="email"
            placeholder="name@example.com"
            required
            value={values.email}
            onChange={change('email')}
          />
        </div>

        <div className="rg-field">
          <label className="rg-label" htmlFor="password">
            Пароль
          </label>
          <div className="rg-input-wrap">
            <input
              id="password"
              className="rg-input"
              type={showPassword ? 'text' : 'password'}
              placeholder={isRegister ? 'Щонайменше 8 символів' : 'Ваш пароль'}
              required
              value={values.password}
              onChange={change('password')}
            />
            <button
              type="button"
              className="rg-eye"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
        </div>

        {/* Блоки повідомлень */}
        {error && (
          <div style={{ padding: '12px', backgroundColor: '#3d1414', border: '1px solid #ff6b5e', borderRadius: '12px', color: '#ff8577', fontSize: '13px' }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{ padding: '12px', backgroundColor: '#103322', border: '1px solid #3ddc84', borderRadius: '12px', color: '#5ce896', fontSize: '13px' }}>
            {success}
          </div>
        )}

        {isRegister && (
          <label className="rg-consent" htmlFor="consent">
            <input
              id="consent"
              type="checkbox"
              checked={values.trainingConsent}
              onChange={change('trainingConsent')}
            />
            <span className="rg-consent__text">
              <span className="rg-consent__title">
                Дозволяю використовувати мої фото для донавчання моделі ШІ
              </span>
              <span className="rg-consent__hint">
                Необов'язково. Згоду можна змінити в налаштуваннях акаунту.
              </span>
            </span>
          </label>
        )}

        {!isRegister && (
          <button type="button" className="rg-link">
            Забули пароль?
          </button>
        )}

        <button
          type="submit"
          className="rg-btn rg-btn--primary"
          disabled={loading}
        >
          {loading ? 'Обробка...' : isRegister ? 'Зареєструватися' : 'Увійти'}
        </button>

        {!isRegister && <div className="rg-divider">або</div>}

        <button type="button" className="rg-btn rg-btn--ghost">
          <CameraIcon />
          Спробувати без реєстрації
        </button>
      </form>

      <div className="rg-spacer" />

      {isRegister ? (
        <p className="rg-terms">
          Натискаючи «Зареєструватися», ви погоджуєтесь з умовами використання та політикою конфіденційності.
        </p>
      ) : (
        <p className="rg-switch">
          Ще не маєте акаунта?{' '}
          <button type="button" onClick={() => handleTabChange('register')}>
            Зареєструватися
          </button>
        </p>
      )}
    </main>
  );
}