import React, { useEffect, useState } from 'react';
import './CartDrawer.css';

const API_BASE_URL = 'http://localhost:4000/api';

export const CartDrawer = ({
  isOpen,
  onClose,
  items = [],
  onIncrease,
  onDecrease,
  onRemove,
  onClearCart,
  onGoToShop,
  onNotify,
}) => {
  const [step, setStep] = useState('cart'); // 'cart' | 'checkout' | 'success'
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [confirmMethod, setConfirmMethod] = useState('call'); // 'call' | 'email'
  const [deliveryType, setDeliveryType] = useState('delivery'); // 'delivery' | 'pickup'
  const [address, setAddress] = useState('');
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);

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

  useEffect(() => {
    if (!isOpen) {
      setStep('cart');
      setFormError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const totalPrice = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!customerName.trim()) {
      setFormError('Введите ваше имя.');
      return;
    }
    if (!phone.trim()) {
      setFormError('Укажите номер телефона для связи.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Укажите корректный email.');
      return;
    }
    if (deliveryType === 'delivery' && !address.trim()) {
      setFormError('Укажите адрес доставки.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          confirmMethod,
          deliveryType,
          address: address.trim(),
          comment: comment.trim(),
          items,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data.error || 'Не удалось оформить заказ. Попробуйте ещё раз.');
        return;
      }

      setCreatedOrder({
        id: data.id,
        confirmMethod,
        email: email.trim(),
        phone: phone.trim(),
      });
      onClearCart?.();
      setStep('success');
      onNotify?.(`Заказ №${data.id} отправлен Ким!`);
    } catch {
      setFormError('Не удалось связаться с сервером.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const drawerTitle =
    step === 'checkout'
      ? 'ОФОРМЛЕНИЕ ЗАКАЗА'
      : step === 'success'
      ? 'ЗАКАЗ ПРИНЯТ'
      : 'ВАША КОРЗИНА';

  return (
    <div
      className="cart-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={onClose}
    >
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="cart-drawer__header">
          <div className="cart-drawer__title-wrap">
            <span className="cart-drawer__icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18 6h-2c0-2.21-1.79-4-4-4S8 3.79 8 6H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6-2c1.1 0 2 .9 2 2h-4c0-1.1.9-2 2-2zm6 16H6V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h4v2c0 .55.45 1 1 1s1-.45 1-1V8h2v12z" />
              </svg>
            </span>
            <h2 id="cart-drawer-title" className="cart-drawer__title">
              {drawerTitle}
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

        {step === 'success' && createdOrder ? (
          <div className="cart-drawer__empty">
            <p className="cart-drawer__empty-title">
              Спасибо! Заказ №{createdOrder.id} отправлен Ким
            </p>
            <p className="cart-drawer__empty-hint">
              {createdOrder.confirmMethod === 'email'
                ? `Ким проверит наличие и отправит письменное подтверждение и детали оплаты на ${createdOrder.email}.`
                : `Ким свяжется с вами по телефону ${createdOrder.phone} для подтверждения заказа и оплаты.`}
            </p>
            <button
              type="button"
              className="cart-drawer__shop-btn"
              onClick={() => {
                setStep('cart');
                onClose?.();
              }}
            >
              Вернуться на сайт
            </button>
          </div>
        ) : step === 'checkout' ? (
          <form className="cart-checkout" onSubmit={handleCheckoutSubmit} noValidate>
            <button
              type="button"
              className="cart-checkout__back"
              onClick={() => {
                setStep('cart');
                setFormError('');
              }}
            >
              ← Назад к товарам
            </button>

            {formError && <p className="cart-checkout__error">{formError}</p>}

            <div className="cart-checkout__field">
              <label className="cart-checkout__label" htmlFor="order-name">
                Ваше имя
              </label>
              <input
                id="order-name"
                type="text"
                className="cart-checkout__input"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Например, Анна"
              />
            </div>

            <div className="cart-checkout__field">
              <label className="cart-checkout__label" htmlFor="order-phone">
                Телефон
              </label>
              <input
                id="order-phone"
                type="tel"
                className="cart-checkout__input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+373 ..."
              />
            </div>

            <div className="cart-checkout__field">
              <label className="cart-checkout__label" htmlFor="order-email">
                Email
              </label>
              <input
                id="order-email"
                type="email"
                className="cart-checkout__input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className="cart-checkout__field">
              <span className="cart-checkout__label">Как подтвердить заказ?</span>
              <div className="cart-checkout__toggle-row">
                <button
                  type="button"
                  className={`cart-checkout__toggle-btn ${
                    confirmMethod === 'call' ? 'cart-checkout__toggle-btn--active' : ''
                  }`}
                  onClick={() => setConfirmMethod('call')}
                >
                  Звонок от Ким
                </button>
                <button
                  type="button"
                  className={`cart-checkout__toggle-btn ${
                    confirmMethod === 'email' ? 'cart-checkout__toggle-btn--active' : ''
                  }`}
                  onClick={() => setConfirmMethod('email')}
                >
                  Письмо на почту
                </button>
              </div>
            </div>

            <div className="cart-checkout__field">
              <span className="cart-checkout__label">Способ получения</span>
              <div className="cart-checkout__toggle-row">
                <button
                  type="button"
                  className={`cart-checkout__toggle-btn ${
                    deliveryType === 'delivery' ? 'cart-checkout__toggle-btn--active' : ''
                  }`}
                  onClick={() => setDeliveryType('delivery')}
                >
                  Доставка
                </button>
                <button
                  type="button"
                  className={`cart-checkout__toggle-btn ${
                    deliveryType === 'pickup' ? 'cart-checkout__toggle-btn--active' : ''
                  }`}
                  onClick={() => setDeliveryType('pickup')}
                >
                  Самовывоз
                </button>
              </div>
            </div>

            {deliveryType === 'delivery' && (
              <div className="cart-checkout__field">
                <label className="cart-checkout__label" htmlFor="order-address">
                  Адрес доставки
                </label>
                <input
                  id="order-address"
                  type="text"
                  className="cart-checkout__input"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Город, улица, дом / отделение почты"
                />
              </div>
            )}

            <div className="cart-checkout__field">
              <label className="cart-checkout__label" htmlFor="order-comment">
                Комментарий к заказу (необязательно)
              </label>
              <textarea
                id="order-comment"
                rows="2"
                className="cart-checkout__textarea"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Удобное время для звонка, пожелания по оплате и т.д."
              />
            </div>

            <div className="cart-drawer__footer">
              <div className="cart-drawer__total">
                <span>К оплате:</span>
                <strong className="cart-drawer__total-sum">{totalPrice}л</strong>
              </div>
              <button
                type="submit"
                className="cart-drawer__checkout-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Отправляем заказ...' : 'Подтвердить заказ'}
              </button>
            </div>
          </form>
        ) : items.length === 0 ? (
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
              <button
                type="button"
                className="cart-drawer__checkout-btn"
                onClick={() => setStep('checkout')}
              >
                Оформить заказ
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};