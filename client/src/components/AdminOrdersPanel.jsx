import React, { useEffect, useState } from 'react';
import './AdminOrdersPanel.css';

const API_BASE_URL = 'http://localhost:4000/api';
const ADMIN_TOKEN_KEY = 'boho_admin_token';

const STATUS_LABELS = {
  new: 'Новый',
  confirmed: 'Подтверждён',
  completed: 'Выполнен',
  cancelled: 'Отменён',
};

export const AdminOrdersPanel = ({ onNotify }) => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isExpanded, setIsExpanded] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  const fetchOrders = async () => {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) return;

    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setOrders(data);
      }
    } catch {
      onNotify?.('Не удалось загрузить список заказов');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) return;

    try {
      const res = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        onNotify?.('Ошибка при смене статуса');
        return;
      }

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      );
      onNotify?.(`Заказ №${orderId}: ${STATUS_LABELS[newStatus]}`);
    } catch {
      onNotify?.('Сервер недоступен');
    }
  };

  const newCount = orders.filter((o) => o.status === 'new').length;
  const visibleOrders =
    filterStatus === 'all'
      ? orders
      : orders.filter((o) => o.status === filterStatus);

  return (
    <section className="admin-orders" aria-label="Заказы магазина">
      <div className="admin-orders__top">
        <div className="admin-orders__heading">
          <h2 className="admin-orders__title">ЗАКАЗЫ КЛИЕНТОВ</h2>
          {newCount > 0 && (
            <span className="admin-orders__badge">Новых: {newCount}</span>
          )}
        </div>

        <div className="admin-orders__controls">
          <button
            type="button"
            className="admin-orders__btn"
            onClick={fetchOrders}
          >
            Обновить
          </button>
          <button
            type="button"
            className="admin-orders__btn"
            onClick={() => setIsExpanded((prev) => !prev)}
          >
            {isExpanded ? 'Свернуть' : `Показать (${orders.length})`}
          </button>
        </div>
      </div>

      {isExpanded && (
        <>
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
                  filterStatus === tab.id ? 'admin-orders__filter--active' : ''
                }`}
                onClick={() => setFilterStatus(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {isLoading ? (
            <p className="admin-orders__empty">Загружаем заказы...</p>
          ) : visibleOrders.length === 0 ? (
            <p className="admin-orders__empty">Заказов в этой категории пока нет.</p>
          ) : (
            <div className="admin-orders__list">
              {visibleOrders.map((order) => (
                <article key={order.id} className="order-card">
                  <div className="order-card__header">
                    <div>
                      <span className="order-card__id">Заказ №{order.id}</span>
                      <span className="order-card__date">
                        {new Date(order.created_at).toLocaleString('ru-RU', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <select
                      className={`order-card__status order-card__status--${order.status}`}
                      value={order.status || 'new'}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      aria-label={`Статус заказа №${order.id}`}
                    >
                      {Object.entries(STATUS_LABELS).map(([val, label]) => (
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
                        {order.confirm_method === 'email' ? 'Письмо на почту' : 'Звонок'}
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
                        {item.title} — {item.quantity} шт. × {item.price} л
                      </li>
                    ))}
                  </ul>

                  <div className="order-card__total">
                    Итого: <strong>{order.total_amount} л</strong>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
};
