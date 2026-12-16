import React, { useEffect, useMemo, useState } from 'react';
import { AdminOrdersPanel } from '../../components/AdminOrdersPanel';

const API_BASE_URL = 'http://localhost:4000/api';
const ADMIN_TOKEN_KEY = 'boho_admin_token';

const ORDER_STATUS_LABELS = {
  new: 'Новый',
  confirmed: 'Подтверждён',
  completed: 'Выполнен',
  cancelled: 'Отменён',
};

export const AdminOrdersPage = ({ onBackToShop, onLogout, onNotify }) => {
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  const loadOrders = async () => {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) {
      setOrdersLoading(false);
      return;
    }

    setOrdersLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => []);
      if (res.ok && Array.isArray(data)) {
        setOrders(data);
      }
    } catch {
      onNotify?.('Не удалось загрузить заказы');
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleOrderStatusChange = async (orderId, nextStatus) => {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) return;

    try {
      const res = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!res.ok) {
        onNotify?.('Не удалось обновить статус заказа');
        return;
      }

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: nextStatus } : order
        )
      );
      onNotify?.(`Заказ №${orderId}: ${ORDER_STATUS_LABELS[nextStatus]}`);
    } catch {
      onNotify?.('Сервер недоступен при обновлении статуса');
    }
  };

  const visibleOrders = useMemo(() => {
    if (orderStatusFilter === 'all') return orders;
    return orders.filter((order) => (order.status || 'new') === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const newOrdersCount = useMemo(
    () => orders.filter((order) => (order.status || 'new') === 'new').length,
    [orders]
  );

  return (
    <section className="shop-page" id="admin-orders">
      <div className="container shop-page__container">
        <header className="shop-page__header">
          <h1 className="shop-page__title">ЗАКАЗЫ</h1>
          <span className="shop-page__underline" aria-hidden="true" />
          <p className="shop-page__subtitle">
            Оформленные заказы клиентов из магазина Boho Dreads.
          </p>
        </header>

        <section className="admin-orders" aria-label="Заказы клиентов">
          <div className="admin-orders__top">
            <div className="admin-orders__heading">
              <h2 className="admin-orders__title">СПИСОК ЗАКАЗОВ</h2>
              {newOrdersCount > 0 && (
                <span className="admin-orders__badge">Новых: {newOrdersCount}</span>
              )}
            </div>

            <div className="admin-orders__controls">
              {onBackToShop && (
                <button
                  type="button"
                  className="admin-orders__btn"
                  onClick={onBackToShop}
                >
                  ← В магазин
                </button>
              )}
              <button
                type="button"
                className="admin-orders__btn"
                onClick={loadOrders}
              >
                Обновить
              </button>
              {onLogout && (
                <button
                  type="button"
                  className="admin-orders__btn"
                  onClick={onLogout}
                >
                  Выйти
                </button>
              )}
            </div>
          </div>

          <div className="admin-orders__filters">
            {[
              { id: 'all', label: `Все (${orders.length})` },
              { id: 'new', label: 'Новые' },
              { id: 'confirmed', label: 'Подтверждённые' },
              { id: 'completed', label: 'Выполненные' },
              { id: 'cancelled', label: 'Отменённые' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`admin-orders__filter ${
                  orderStatusFilter === tab.id ? 'admin-orders__filter--active' : ''
                }`}
                onClick={() => setOrderStatusFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {ordersLoading ? (
            <p className="admin-orders__empty">Загружаем заказы...</p>
          ) : visibleOrders.length === 0 ? (
            <p className="admin-orders__empty">Заказов в этом статусе пока нет.</p>
          ) : (
            <div className="admin-orders__list">
              {visibleOrders.map((order) => {
                const currentStatus = order.status || 'new';
                return (
                  <article key={order.id} className="order-card">
                    <div className="order-card__header">
                      <div>
                        <span className="order-card__id">Заказ №{order.id}</span>
                        {order.created_at && (
                          <span className="order-card__date">
                            {new Date(order.created_at).toLocaleString('ru-RU', {
                              day: '2-digit',
                              month: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        )}
                      </div>

                      <select
                        className={`order-card__status order-card__status--${currentStatus}`}
                        value={currentStatus}
                        onChange={(e) =>
                          handleOrderStatusChange(order.id, e.target.value)
                        }
                        aria-label={`Статус заказа №${order.id}`}
                      >
                        {Object.entries(ORDER_STATUS_LABELS).map(([val, label]) => (
                          <option key={val} value={val}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="order-card__customer">
                      <strong>{order.customer_name}</strong> ·{' '}
                      <a href={`tel:${order.phone}`}>{order.phone}</a> ·{' '}
                      <a href={`mailto:${order.email}`}>{order.email}</a>
                    </div>

                    <div className="order-card__meta">
                      <span>
                        Связь:{' '}
                        <b>
                          {order.confirm_method === 'email'
                            ? 'Письмо на почту'
                            : 'Звонок'}
                        </b>
                      </span>
                      <span> · </span>
                      <span>
                        Получение: <b>{order.address}</b>
                      </span>
                    </div>

                    {order.comment && (
                      <p className="order-card__comment">«{order.comment}»</p>
                    )}

                    <ul className="order-card__items">
                      {(order.items || []).map((item) => (
                        <li key={item.id}>
                          {item.title} — {item.quantity} шт. × {item.price} mdl
                        </li>
                      ))}
                    </ul>

                    <div className="order-card__total">
                      Итого: <strong>{order.total_amount} mdl</strong>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </section>
  );
};
