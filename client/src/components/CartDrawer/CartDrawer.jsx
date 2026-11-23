import React, { useEffect } from 'react';
import './CartDrawer.css';

export const CartDrawer = ({
  isOpen,
  onClose,
  items = [],
  onIncrease,
  onDecrease,
  onRemove,
  onGoToShop,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalPrice = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );

  return (
    <div
      className="cart-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={onClose}
    >
      <aside
        className="cart-drawer"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cart-drawer__header">
          <div className="cart-drawer__title-wrap">
            <span className="cart-drawer__icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18 6h-2c0-2.21-1.79-4-4-4S8 3.79 8 6H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6-2c1.1 0 2 .9 2 2h-4c0-1.1.9-2 2-2zm6 16H6V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h4v2c0 .55.45 1 1 1s1-.45 1-1V8h2v12z" />
              </svg>
            </span>
            <h2 id="cart-drawer-title" className="cart-drawer__title">
              ВАША КОРЗИНА
            </h2>
          </div>

          <button
            type="button"
            className="cart-drawer__close"
            aria-label="Закрыть корзину"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <hr className="cart-drawer__divider" />

        {items.length === 0 ? (
          <div className="cart-drawer__empty">
            <div className="cart-drawer__empty-icon" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18 6h-2c0-2.21-1.79-4-4-4S8 3.79 8 6H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6-2c1.1 0 2 .9 2 2h-4c0-1.1.9-2 2-2zm6 16H6V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h4v2c0 .55.45 1 1 1s1-.45 1-1V8h2v12z" />
              </svg>
            </div>
            <p className="cart-drawer__empty-title">Корзина пока пуста</p>
            <p className="cart-drawer__empty-hint">
              Выберите украшения для дред из каталога магазина
            </p>
            {onGoToShop && (
              <button
                type="button"
                className="cart-drawer__shop-btn"
                onClick={() => {
                  onClose?.();
                  onGoToShop();
                }}
              >
                Перейти в магазин
              </button>
            )}
          </div>
        ) : (
          <>
            <ul className="cart-drawer__list">
              {items.map((item) => {
                const qty = item.quantity || 1;
                return (
                  <li key={item.id} className="cart-item">
                    <div className="cart-item__thumb-wrap">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="cart-item__thumb"
                        />
                      ) : (
                        <div className="cart-item__thumb cart-item__thumb--placeholder" />
                      )}
                    </div>

                    <div className="cart-item__info">
                      <p className="cart-item__title">{item.title}</p>
                      <p className="cart-item__price">{item.price}л</p>

                      <div className="cart-item__qty">
                        <button
                          type="button"
                          className="cart-item__qty-btn"
                          aria-label="Уменьшить количество"
                          onClick={() => onDecrease?.(item.id)}
                        >
                          −
                        </button>
                        <span className="cart-item__qty-value">{qty}</span>
                        <button
                          type="button"
                          className="cart-item__qty-btn"
                          aria-label="Увеличить количество"
                          onClick={() => onIncrease?.(item.id)}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="cart-item__remove"
                      aria-label={`Удалить ${item.title}`}
                      onClick={() => onRemove?.(item.id)}
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        <path d="M10 11v6" />
                        <path d="M14 11v6" />
                        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                      </svg>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="cart-drawer__footer">
              <div className="cart-drawer__total">
                <span>Итого:</span>
                <strong className="cart-drawer__total-sum">{totalPrice}л</strong>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};