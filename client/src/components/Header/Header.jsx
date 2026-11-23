import React from 'react';
import './Header.css';

const NAV_ITEMS = [
  { id: 'home', label: 'ГЛАВНАЯ', href: '#top' },
  { id: 'services', label: 'УСЛУГИ', href: '#services' },
  { id: 'about', label: 'О ДРЕДАХ', href: '#about' },
  { id: 'news', label: 'НОВОСТИ', href: '#news' },
  { id: 'shop', label: 'МАГАЗИН', href: '#shop' },
  { id: 'contacts', label: 'КОНТАКТЫ', href: '#contacts' },
];

export const Header = ({
  activePage = 'home',
  onNavigate,
  cartCount = 0,
  onOpenCart,
  lang = 'RU',
  onToggleLang,
  isAdmin = false,
  onLogout,
}) => {
  const handleLinkClick = (e, pageId) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(pageId);
    }
  };

  return (
    <header className="header">
      <div className="container header__container">
        <a
          href="#top"
          className="logo header__logo"
          onClick={(e) => handleLinkClick(e, 'home')}
        >
          <span className="logo__text">
            BOHO<br />DREADS
          </span>
          <img
            src="/images/logo-girl.png"
            alt="Логотип Boho Dreads"
            className="logo__image"
          />
        </a>

        <nav className="nav header__nav">
          <ul className="nav__list">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <li key={item.id} className="nav__item">
                  <a
                    href={item.href}
                    className={`nav__link ${isActive ? 'nav__link--active' : ''}`}
                    onClick={(e) => handleLinkClick(e, item.id)}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="header__actions">
          <button
            className="cart-btn"
            type="button"
            aria-label="Корзина"
            onClick={onOpenCart}
          >
            <svg className="cart-btn__icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18 6h-2c0-2.21-1.79-4-4-4S8 3.79 8 6H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6-2c1.1 0 2 .9 2 2h-4c0-1.1.9-2 2-2zm6 16H6V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h4v2c0 .55.45 1 1 1s1-.45 1-1V8h2v12z" />
            </svg>
            <span className="cart-btn__count">{cartCount}</span>
          </button>

          <button className="lang-switch" type="button" onClick={onToggleLang}>
            {lang}
          </button>

          {isAdmin && (
            <button
              type="button"
              className="header__admin-badge"
              onClick={onLogout}
              title="Режим администратора активен. Нажмите, чтобы выйти"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <polyline points="9 12 11 14 15 10" />
              </svg>
              <span>Admin</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};