import React from 'react';
import './Footer.css';

export const Footer = ({ onNavigate, onSecretTap }) => {
  return (
    <footer className="footer">
      <div className="container footer__container">
        <div className="footer__brand">
          <span className="footer__logo">BOHO DREADS</span>
          <span className="footer__tagline">Студия дредов и бохо-украшений · Кишинёв</span>
        </div>

        {onNavigate && (
          <nav className="footer__nav" aria-label="Навигация в подвале">
            <button type="button" className="footer__link" onClick={() => onNavigate('home')}>
              Главная
            </button>
            <button type="button" className="footer__link" onClick={() => onNavigate('services')}>
              Услуги
            </button>
            <button type="button" className="footer__link" onClick={() => onNavigate('about')}>
              О дредах
            </button>
            <button type="button" className="footer__link" onClick={() => onNavigate('news')}>
              Новости
            </button>
            <button type="button" className="footer__link" onClick={() => onNavigate('contacts')}>
              Контакты
            </button>
          </nav>
        )}

        <p className="footer__copy" onClick={onSecretTap}>
          © 2026 Boho Dreads · Chișinău
        </p>
      </div>
    </footer>
  );
};