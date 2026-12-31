import React, { useState, useEffect } from 'react';
import { UserIcon, ChevronRightIcon, CloseIcon } from '../components/icons';
import { usersApi } from '../services/api';
import './roadguard-auth.css';

export default function ProfilePage({ onLogout }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [trainingConsent, setTrainingConsent] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [saveLoading, setSaveLoading] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const response = await usersApi.getMe();
      if (response.ok) {
        const data = await response.json();
        setUser(data);
        setFullName(data.full_name);
        setEmail(data.email);
        setTrainingConsent(data.training_consent);
      } else {
        onLogout();
      }
    } catch {
      onLogout();
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaveError('');
    setSaveSuccess('');

    const payload = {};

    if (fullName.trim() !== user.full_name) {
      if (fullName.trim().length < 2) {
        setSaveError("Введіть коректне ім'я та прізвище.");
        return;
      }
      payload.full_name = fullName.trim();
    }

    if (email.trim() !== user.email) {
      payload.email = email.trim();
    }

    if (trainingConsent !== user.training_consent) {
      payload.training_consent = trainingConsent;
    }

    if (newPassword) {
      if (!currentPassword) {
        setSaveError('Для зміни пароля вкажіть поточний пароль.');
        return;
      }
      if (newPassword.length < 8) {
        setSaveError('Новий пароль має бути не менше 8 символів.');
        return;
      }
      payload.current_password = currentPassword;
      payload.new_password = newPassword;
    }

    if (Object.keys(payload).length === 0) {
      setSaveError('Жодних змін не внесено.');
      return;
    }

    setSaveLoading(true);

    try {
      const response = await usersApi.updateMe(payload);
      const data = await response.json();

      if (!response.ok) {
        if (typeof data.detail === 'string') {
          setSaveError(data.detail);
        } else if (Array.isArray(data.detail) && data.detail.length > 0) {
          const firstError = data.detail[0];
          const field = firstError.loc[firstError.loc.length - 1];
          if (field === 'email') {
            setSaveError('Введіть коректну адресу пошти.');
          } else if (field === 'new_password') {
            setSaveError('Пароль занадто довгий. Будь ласка, скоротіть його.');
          } else {
            setSaveError(firstError.msg || 'Помилка валідації.');
          }
        } else {
          setSaveError('Не вдалося зберегти зміни.');
        }
        return;
      }

      setUser(data);
      setCurrentPassword('');
      setNewPassword('');
      setSaveSuccess('Зміни успішно збережено!');
      setTimeout(() => {
        setIsSettingsOpen(false);
        setSaveSuccess('');
      }, 1200);
    } catch {
      setSaveError("Не вдалося зв'язатися з сервером.");
    } finally {
      setSaveLoading(false);
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'admin':
        return { text: 'Адміністратор', color: 'var(--rg-danger)' };
      case 'worker':
        return { text: 'Співробітник', color: 'var(--rg-accent)' };
      default:
        return { text: 'Громадянин', color: 'var(--rg-fixed)' };
    }
  };

  if (loading) {
    return (
      <main className="rg-screen" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <p style={{ color: 'var(--rg-text-muted)' }}>Завантаження даних профілю...</p>
      </main>
    );
  }

  const roleInfo = getRoleLabel(user?.role);

  return (
    <main className="rg-screen">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: '24px', borderBottom: '1px solid var(--rg-border)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <h1 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>{user?.full_name}</h1>
          <span style={{ fontSize: '13px', color: 'var(--rg-text-muted)' }}>{user?.email}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: 'var(--rg-surface)', borderRadius: '20px', border: '1px solid var(--rg-border)' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: roleInfo.color }} />
          <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--rg-text)' }}>{roleInfo.text}</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '24px' }}>
        <button
          type="button"
          onClick={() => {
            setSaveError('');
            setSaveSuccess('');
            setIsSettingsOpen(true);
          }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: 'var(--rg-surface)', border: '1px solid var(--rg-border)', borderRadius: '14px', color: 'var(--rg-text)', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '18px' }}>⚙️</span>
            <span style={{ fontSize: '15px', fontWeight: '600' }}>Налаштування профілю</span>
          </div>
          <ChevronRightIcon size={18} />
        </button>

        <button
          type="button"
          onClick={() => setIsLogoutOpen(true)}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: 'var(--rg-surface)', border: '1px solid var(--rg-border)', borderRadius: '14px', color: 'var(--rg-danger)', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '18px' }}>🚪</span>
            <span style={{ fontSize: '15px', fontWeight: '600' }}>Вийти з акаунту</span>
          </div>
          <ChevronRightIcon size={18} />
        </button>
      </div>

      {isSettingsOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px', zIndex: 1000 }}>
          <div style={{ width: '100%', maxWidth: '400px', backgroundColor: 'var(--rg-surface)', border: '1px solid var(--rg-border)', borderRadius: '20px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>Налаштування профілю</h2>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                style={{ background: 'transparent', border: 0, color: 'var(--rg-text-muted)', cursor: 'pointer', padding: '4px' }}
              >
                <CloseIcon size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="rg-field">
                <label className="rg-label">Ім'я та Прізвище</label>
                <input className="rg-input" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              </div>

              <div className="rg-field">
                <label className="rg-label">Електронна пошта</label>
                <input className="rg-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>

              <div style={{ borderTop: '1px solid var(--rg-border)', paddingTop: '10px', marginTop: '4px' }}>
                <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--rg-text-muted)' }}>Зміна пароля (необов'язково)</span>
              </div>

              <div className="rg-field">
                <input className="rg-input" type="password" placeholder="Поточний пароль" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
              </div>

              <div className="rg-field">
                <input className="rg-input" type="password" placeholder="Новий пароль (від 8 символів)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              </div>

              <label className="rg-consent" style={{ marginTop: '4px' }}>
                <input type="checkbox" checked={trainingConsent} onChange={(e) => setTrainingConsent(e.target.checked)} />
                <span className="rg-consent__text">
                  <span className="rg-consent__title">Дозволяю використовувати фото для донавчання ШІ</span>
                </span>
              </label>

              {saveError && (
                <div style={{ padding: '10px', backgroundColor: '#3d1414', border: '1px solid #ff6b5e', borderRadius: '10px', color: '#ff8577', fontSize: '12px' }}>
                  {saveError}
                </div>
              )}

              {saveSuccess && (
                <div style={{ padding: '10px', backgroundColor: '#103322', border: '1px solid #3ddc84', borderRadius: '10px', color: '#5ce896', fontSize: '12px' }}>
                  {saveSuccess}
                </div>
              )}

              <button type="submit" className="rg-btn rg-btn--primary" disabled={saveLoading} style={{ marginTop: '8px', height: '48px' }}>
                {saveLoading ? 'Збереження...' : 'Зберегти зміни'}
              </button>
            </form>
          </div>
        </div>
      )}

      {isLogoutOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px', zIndex: 1000 }}>
          <div style={{ width: '100%', maxWidth: '340px', backgroundColor: 'var(--rg-surface)', border: '1px solid var(--rg-border)', borderRadius: '20px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'center' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>Вийти з акаунту?</h3>
            <p style={{ fontSize: '13px', color: 'var(--rg-text-muted)', margin: 0 }}>
              Вам доведеться знову вводити пошту та пароль для входу в систему RoadGuard.
            </p>
            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <button
                type="button"
                onClick={() => setIsLogoutOpen(false)}
                className="rg-btn rg-btn--ghost"
                style={{ flex: 1, margin: 0, height: '44px' }}
              >
                Скасувати
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="rg-btn rg-btn--primary"
                style={{ flex: 1, margin: 0, height: '44px', backgroundColor: 'var(--rg-danger)', color: '#ffffff' }}
              >
                Вийти
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}