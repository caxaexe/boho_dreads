import React, { useEffect, useState } from 'react';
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
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false);

  useEffect(() => {
    setIsMenuOpen(false);
    setIsAdminMenuOpen(false);
  }, [activePage]);

  useEffect(() => {
    if (!isAdmin) {
      setIsAdminMenuOpen(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isMenuOpen && !isAdminMenuOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false);
        setIsAdminMenuOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth > 992) {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [isMenuOpen, isAdminMenuOpen]);

  const handleLinkClick = (e, pageId) => {
    setIsMenuOpen(false);
    setIsAdminMenuOpen(false);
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

        <nav className="nav header__nav" aria-label="Основная навигация">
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
            onClick={() => {
              setIsMenuOpen(false);
              setIsAdminMenuOpen(false);
              onOpenCart?.();
            }}
          >
            <svg
              className="cart-btn__icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M18 6h-2c0-2.21-1.79-4-4-4S8 3.79 8 6H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6-2c1.1 0 2 .9 2 2h-4c0-1.1.9-2 2-2zm6 16H6V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h4v2c0 .55.45 1 1 1s1-.45 1-1V8h2v12z" />
            </svg>
            <span className="cart-btn__count">{cartCount}</span>
          </button>

          <button className="lang-switch" type="button" onClick={onToggleLang}>
            {lang}
          </button>

          {isAdmin && (
            <div className="header__admin-menu-wrap">
              <button
                type="button"
                className="header__admin-badge"
                aria-expanded={isAdminMenuOpen}
                aria-haspopup="menu"
                onClick={() => setIsAdminMenuOpen((prev) => !prev)}
                title="Режим администратора активен"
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
                <span className="header__admin-label">Admin</span>
              </button>

              {isAdminMenuOpen && (
                <div className="admin-dropdown" role="menu">
                  <button
                    type="button"
                    role="menuitem"
                    className={`admin-dropdown__item ${
                      activePage === 'admin-orders' ? 'admin-dropdown__item--active' : ''
                    }`}
                    onClick={() => {
                      setIsAdminMenuOpen(false);
                      onNavigate?.('admin-orders');
                    }}
                  >
                    Заказы
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="admin-dropdown__item admin-dropdown__item--logout"
                    onClick={() => {
                      setIsAdminMenuOpen(false);
                      onLogout?.();
                    }}
                  >
                    Выйти
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            className={`burger-btn ${isMenuOpen ? 'burger-btn--open' : ''}`}
            aria-label={isMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => {
              setIsAdminMenuOpen(false);
              setIsMenuOpen((prev) => !prev);
            }}
          >
            <span className="burger-btn__line" />
            <span className="burger-btn__line" />
            <span className="burger-btn__line" />
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div
          className="mobile-menu-backdrop"
          onClick={() => setIsMenuOpen(false)}
        >
          <nav
            id="mobile-nav-drawer"
            className="mobile-menu"
            aria-label="Мобильная навигация"
            onClick={(e) => e.stopPropagation()}
          >
            <ul className="mobile-menu__list">
              {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <li key={item.id} className="mobile-menu__item">
                    <a
                      href={item.href}
                      className={`mobile-menu__link ${
                        isActive ? 'mobile-menu__link--active' : ''
                      }`}
                      onClick={(e) => handleLinkClick(e, item.id)}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
};
