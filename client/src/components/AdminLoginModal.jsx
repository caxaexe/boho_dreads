import React, { useState, useEffect } from 'react';
import './AdminLoginModal.css';

const API_BASE_URL = 'http://localhost:4000/api';

export const AdminLoginModal = ({ isOpen, onClose, onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setError('');

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanUsername = username.trim();
    if (!cleanUsername || !password) {
      setError('Введите логин и пароль');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: cleanUsername,
          password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.error || 'Неверный логин или пароль');
        return;
      }

      onLoginSuccess?.(data);
      setUsername('');
      setPassword('');
      onClose?.();
    } catch {
      setError('Не удалось связаться с сервером');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="article-modal admin-login-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-title"
      onClick={onClose}
    >
      <div
        className="article-modal__dialog admin-login-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="article-modal__close"
          aria-label="Закрыть окно входа"
          onClick={onClose}
        >
          ✕
        </button>

        <div className="admin-login-modal__body">
          <h2 id="admin-login-title" className="admin-login-modal__title">
            Вход
          </h2>

          {error && <p className="article-form__error">{error}</p>}

          <form className="admin-login-form" onSubmit={handleSubmit} noValidate>
            <div className="article-form__field">
              <label className="article-form__label" htmlFor="admin-login-input">
                Логин
              </label>
              <input
                id="admin-login-input"
                type="text"
                className="article-form__input"
                placeholder="Введите логин"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (error) setError('');
                }}
                autoComplete="username"
              />
            </div>

            <div className="article-form__field">
              <label className="article-form__label" htmlFor="admin-password-input">
                Пароль
              </label>
              <input
                id="admin-password-input"
                type="password"
                className="article-form__input"
                placeholder="Введите пароль"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              className="article-form__submit admin-login-form__submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Входим...' : 'Войти'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};