import React, { useEffect, useMemo, useState } from 'react';
import './ShopPage.css';
import { AdminOrdersPanel } from '../../components/AdminOrdersPanel';

const API_BASE_URL = 'http://localhost:4000/api';
const ADMIN_TOKEN_KEY = 'boho_admin_token';

const ORDER_STATUS_LABELS = {
  new: 'Новый',
  confirmed: 'Подтверждён',
  completed: 'Выполнен',
  cancelled: 'Отменён',
};

const SHOP_CATEGORIES = [
  { id: 'all', label: 'Все товары' },
  { id: 'Бусины', label: 'Бусины' },
  { id: 'Дредорезинки', label: 'Дредорезинки' },
  { id: 'Луны и повязки', label: 'Луны и повязки' },
  { id: 'Лулы/расты', label: 'Лулы/расты' },
  { id: 'Головные уборы', label: 'Головные уборы' },
  { id: 'Бохорезинки', label: 'Бохорезинки' },
];

const INITIAL_PRODUCTS = [
  {
    id: 'bead-dog-nose',
    title: 'Бусина собачий нос',
    category: 'Бусины',
    description: 'Бусины ручной работы из полимерной глины. Диаметр ~6mm.',
    priceText: '50 mdl',
    basePrice: 50,
    image: '/images/shop/bead-dog-nose.jpg',
    variants: [],
  },
  {
    id: 'bead-dragon-eye',
    title: 'Бусина драконий глаз',
    category: 'Бусины',
    description: 'Бусины ручной работы из полимерной глины. Диаметр ~5mm.',
    priceText: '100-120 mdl',
    basePrice: 100,
    image: '/images/shop/bead-dragon-eye.jpg',
    variants: [
      {
        id: 'dragon-red',
        name: 'Красный глаз (тёмная основа)',
        price: 110,
        image: '/images/shop/bead-dragon-eye-red.jpg',
      },
      {
        id: 'dragon-gold',
        name: 'Золотистый глаз (с узором)',
        price: 120,
        image: '/images/shop/bead-dragon-eye-gold.jpg',
      },
    ],
  },
  {
    id: 'lulu-peace',
    title: 'Лулы пис',
    category: 'Лулы/расты',
    description:
      'Лула, состоящая из бусин из натуральных камней, дерева, светящихся и меняющих цвет. Длина 55см.',
    priceText: '160-170 mdl',
    basePrice: 160,
    image: '/images/shop/lulu-peace.jpg',
    variants: [
      {
        id: 'lulu-peace-classic',
        name: 'Классический набор (натуральные камни и дерево)',
        price: 160,
        image: '/images/shop/lulu-peace.jpg',
      },
      {
        id: 'lulu-peace-glow',
        name: 'С добавлением светящихся элементов',
        price: 170,
        image: '/images/shop/lulu-peace.jpg',
      },
    ],
  },
  {
    id: 'boho-tie-gold',
    title: 'Золотистая бохорезинка',
    category: 'Бохорезинки',
    description: 'Бохорезинка из канекалона, состоит из 20 кончиков. Длина 65см.',
    priceText: '350 mdl',
    basePrice: 350,
    image: '/images/shop/boho-tie-gold.jpg',
    variants: [],
  },
  {
    id: 'moons-multicolor',
    title: 'Разноцветные луны',
    category: 'Луны и повязки',
    description:
      'Луны для причёсок с дредами и косами. Из эпоксидной смолы, размер 13х10см.',
    priceText: '150 mdl',
    basePrice: 150,
    image: '/images/shop/moons-multicolor.jpg',
    variants: [],
  },
  {
    id: 'boho-growth',
    title: 'Бохо расты',
    category: 'Лулы/расты',
    description: 'Украшения-расты на дреды, косы или волосы. Длина 65см.',
    priceText: '150 mdl',
    basePrice: 150,
    image: '/images/shop/boho-growth.jpg',
    variants: [],
  },
  {
    id: 'button-ties',
    title: 'Резинки-пуговки',
    category: 'Дредорезинки',
    description:
      'Резинка для дредов и кос, также подойдут на очень кудрявые волосы/афрокудри.',
    priceText: '80-100 mdl',
    basePrice: 80,
    image: '/images/shop/button-ties.jpg',
    variants: [
      {
        id: 'button-tie-80',
        name: 'Однотонная пуговка',
        price: 80,
        image: '/images/shop/button-ties.jpg',
      },
      {
        id: 'button-tie-100',
        name: 'Пятнистый / мраморный узор',
        price: 100,
        image: '/images/shop/button-ties.jpg',
      },
    ],
  },
  {
    id: 'elastic-ties',
    title: 'Эластичные резинки',
    category: 'Дредорезинки',
    description: 'Эластичные резинки для хвостов из дредов, кос и кудрей.',
    priceText: '30 mdl',
    basePrice: 30,
    image: '/images/shop/elastic-ties.jpg',
    variants: [],
  },
];

const EMPTY_FORM = {
  title: '',
  category: 'Бусины',
  description: '',
  priceText: '',
  image: '',
  variants: [],
};

function getAuthHeaders() {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function createEmptyVariant() {
  return {
    id: `var-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: '',
    price: '',
    image: '',
  };
}

function extractBasePrice(priceText, variants) {
  if (Array.isArray(variants) && variants.length > 0) {
    const prices = variants.map((v) => Number(v.price)).filter((n) => n > 0);
    if (prices.length > 0) return Math.min(...prices);
  }
  const match = String(priceText || '').match(/\d+/);
  return match ? Number(match[0]) : 0;
}

export const ShopPage = ({ onAddToCart, isAdmin = false, onNotify }) => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const [activeCategory, setActiveCategory] = useState('all');

  // Заказы для админа (Ким)
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersExpanded, setOrdersExpanded] = useState(true);
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  // Модалка выбора конкретного варианта товара (цвет/узор -> фото и сумма)
  const [variantModalProduct, setVariantModalProduct] = useState(null);
  const [selectedVariantId, setSelectedVariantId] = useState('');

  // Форма добавления / редактирования товара для админа
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadOrders = async () => {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) return;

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
    if (isAdmin) {
      loadOrders();
    } else {
      setOrders([]);
    }
  }, [isAdmin]);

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

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      setIsLoading(true);
      setPageError('');
      try {
        const res = await fetch(`${API_BASE_URL}/products`);
        if (!res.ok) {
          throw new Error('Не удалось загрузить товары с сервера.');
        }
        const data = await res.json();
        if (!cancelled) {
          if (Array.isArray(data) && data.length > 0) {
            setProducts(data);
          } else {
            setProducts(INITIAL_PRODUCTS);
          }
        }
      } catch {
        if (!cancelled) {
          setProducts(INITIAL_PRODUCTS);
          setPageError('Сервер каталога недоступен — показаны стартовые товары.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'all') return products;
    return products.filter((item) => item.category === activeCategory);
  }, [products, activeCategory]);

  const visibleOrders = useMemo(() => {
    if (orderStatusFilter === 'all') return orders;
    return orders.filter((order) => (order.status || 'new') === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const newOrdersCount = useMemo(
    () => orders.filter((order) => (order.status || 'new') === 'new').length,
    [orders]
  );

  const openVariantPicker = (product) => {
    const defaultVarId = product.variants?.[0]?.id || '';
    setSelectedVariantId(defaultVarId);
    setVariantModalProduct(product);
  };

  const handleAddClick = (product) => {
    const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;
    const hasRangePrice = /\d+\s*[-–—]\s*\d+/.test(product.priceText || '');

    if (hasVariants) {
      openVariantPicker(product);
      return;
    }

    if (hasRangePrice) {
      const nums = (product.priceText.match(/\d+/g) || []).map(Number);
      const minP = nums[0] || product.basePrice || 0;
      const maxP = nums[1] || minP;
      const syntheticProduct = {
        ...product,
        variants: [
          {
            id: `${product.id}-opt-1`,
            name: 'Стандартный узор / оттенок',
            price: minP,
            image: product.image,
          },
          {
            id: `${product.id}-opt-2`,
            name: 'Авторский цвет / узор',
            price: maxP,
            image: product.image,
          },
        ],
      };
      openVariantPicker(syntheticProduct);
      return;
    }

    onAddToCart?.({
      id: product.id,
      title: product.title,
      price: product.basePrice || extractBasePrice(product.priceText, []),
      image: product.image,
    });

    onNotify?.(`«${product.title}» добавлен в корзину`);
  };

  const handleConfirmVariant = () => {
    if (!variantModalProduct) return;
    const chosen =
      variantModalProduct.variants.find((v) => v.id === selectedVariantId) ||
      variantModalProduct.variants[0];

    if (!chosen) return;

    onAddToCart?.({
      id: `${variantModalProduct.id}__${chosen.id}`,
      title: `${variantModalProduct.title} (${chosen.name})`,
      price: Number(chosen.price) || variantModalProduct.basePrice || 0,
      image: chosen.image || variantModalProduct.image,
    });

    onNotify?.(`«${variantModalProduct.title} (${chosen.name})» добавлен в корзину`);

    setVariantModalProduct(null);
    setSelectedVariantId('');
  };

  const activeVariant = useMemo(() => {
    if (!variantModalProduct?.variants?.length) return null;
    return (
      variantModalProduct.variants.find((v) => v.id === selectedVariantId) ||
      variantModalProduct.variants[0]
    );
  }, [variantModalProduct, selectedVariantId]);

  // Админ-функции
  const openCreateForm = () => {
    setEditingId(null);
    setFormState(EMPTY_FORM);
    setFormError('');
    setIsFormOpen(true);
  };

  const openEditForm = (product) => {
    setEditingId(product.id);
    setFormState({
      title: product.title || '',
      category: product.category || 'Бусины',
      description: product.description || '',
      priceText: product.priceText || '',
      image: product.image || '',
      variants: Array.isArray(product.variants)
        ? product.variants.map((v, idx) => ({
            id: v.id || `var-${idx}`,
            name: v.name || '',
            price: v.price ?? '',
            image: v.image || '',
          }))
        : [],
    });
    setFormError('');
    setIsFormOpen(true);
  };

  const handleDeleteProduct = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      if (res.ok || typeof id === 'string') {
        setProducts((prev) => prev.filter((item) => item.id !== id));
        if (editingId === id) {
          setIsFormOpen(false);
          setEditingId(null);
        }
      }
    } catch {
      setProducts((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormState((prev) => ({ ...prev, image: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddVariantRow = () => {
    setFormState((prev) => ({
      ...prev,
      variants: [...prev.variants, createEmptyVariant()],
    }));
  };

  const handleVariantFieldChange = (variantId, field, value) => {
    setFormState((prev) => ({
      ...prev,
      variants: prev.variants.map((v) =>
        v.id === variantId ? { ...v, [field]: value } : v
      ),
    }));
  };

  const handleVariantFileUpload = (variantId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleVariantFieldChange(variantId, 'image', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveVariantRow = (variantId) => {
    setFormState((prev) => ({
      ...prev,
      variants: prev.variants.filter((v) => v.id !== variantId),
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formState.title.trim()) {
      setFormError('Введите название товара.');
      return;
    }
    if (!formState.priceText.trim()) {
      setFormError('Укажите цену или диапазон (например, 150 mdl или 100-120 mdl).');
      return;
    }

    const cleanVariants = formState.variants
      .filter((v) => v.name.trim() || String(v.price).trim() || v.image.trim())
      .map((v, idx) => ({
        name: v.name.trim() || `Вариант ${idx + 1}`,
        price: Number(String(v.price).replace(/[^\d.]/g, '')) || 0,
        image: v.image.trim() || formState.image.trim(),
      }));

    const basePrice = extractBasePrice(formState.priceText.trim(), cleanVariants);

    const payload = {
      title: formState.title.trim(),
      category: formState.category,
      description: formState.description.trim(),
      priceText: formState.priceText.trim(),
      basePrice,
      image: formState.image.trim(),
      variants: cleanVariants,
    };

    setIsSubmitting(true);
    setFormError('');

    try {
      const isServerId = typeof editingId === 'number' || /^\d+$/.test(String(editingId));
      const url = isServerId
        ? `${API_BASE_URL}/products/${editingId}`
        : `${API_BASE_URL}/products`;
      const method = isServerId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setFormError(data.error || 'Не удалось сохранить товар в базе.');
        return;
      }

      if (editingId) {
        setProducts((prev) =>
          prev.map((item) => (item.id === editingId ? data : item))
        );
      } else {
        setProducts((prev) => [data, ...prev]);
      }

      setIsFormOpen(false);
      setEditingId(null);
      setFormState(EMPTY_FORM);
    } catch {
      setFormError('Не удалось связаться с сервером.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="shop-page" id="shop">
      <div className="container shop-page__container">
        <header className="shop-page__header">
          <h1 className="shop-page__title">DREAD SHOP</h1>
          <span className="shop-page__underline" aria-hidden="true" />
          <p className="shop-page__subtitle">
            Авторские украшения и аксессуары ручной работы для дред, косичек и бохо-образов.
            Доставка по Молдове или самовывоз из студии.
          </p>
        </header>

        {/* Список заказов для Ким в режиме администратора */}
        {isAdmin && (
          <section className="admin-orders" aria-label="Заказы клиентов">
            <div className="admin-orders__top">
              <div className="admin-orders__heading">
                <h2 className="admin-orders__title">ЗАКАЗЫ КЛИЕНТОВ</h2>
                {newOrdersCount > 0 && (
                  <span className="admin-orders__badge">Новых: {newOrdersCount}</span>
                )}
              </div>

              <div className="admin-orders__controls">
                <button
                  type="button"
                  className="admin-orders__btn"
                  onClick={loadOrders}
                >
                  Обновить
                </button>
                <button
                  type="button"
                  className="admin-orders__btn"
                  onClick={() => setOrdersExpanded((prev) => !prev)}
                >
                  {ordersExpanded ? 'Свернуть' : `Показать (${orders.length})`}
                </button>
              </div>
            </div>

            {ordersExpanded && (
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
              </>
            )}
          </section>
        )}

        {/* Ряд кнопок-фильтров по категориям */}
        <div className="shop-filters" role="tablist" aria-label="Категории товаров">
          {SHOP_CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`shop-filters__btn ${
                  isSelected ? 'shop-filters__btn--active' : ''
                }`}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {pageError && <p className="shop-page__notice">{pageError}</p>}

        {/* Сетка товаров */}
        {isLoading ? (
          <p className="shop-page__empty">Загрузка товаров...</p>
        ) : filteredProducts.length === 0 ? (
          <p className="shop-page__empty">В этой категории пока нет товаров.</p>
        ) : (
          <div className="shop-grid">
            {filteredProducts.map((product) => (
              <article key={product.id} className="product-card">
                <div className="product-card__media">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.title}
                      className="product-card__image"
                    />
                  ) : (
                    <div className="product-card__placeholder" />
                  )}
                  <span className="product-card__badge">{product.category}</span>
                </div>

                <div className="product-card__body">
                  <h2 className="product-card__title">{product.title}</h2>
                  <p className="product-card__description">{product.description}</p>

                  <div className="product-card__bottom">
                    <span className="product-card__price">{product.priceText}</span>

                    <button
                      type="button"
                      className="product-card__add-btn"
                      onClick={() => handleAddClick(product)}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M18 6h-2c0-2.21-1.79-4-4-4S8 3.79 8 6H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6-2c1.1 0 2 .9 2 2h-4c0-1.1.9-2 2-2zm6 16H6V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h4v2c0 .55.45 1 1 1s1-.45 1-1V8h2v12z" />
                      </svg>
                      <span>В корзину</span>
                    </button>
                  </div>

                  {isAdmin && (
                    <div className="product-card__admin-actions">
                      <button
                        type="button"
                        className="shop-admin__edit-btn"
                        onClick={() => openEditForm(product)}
                      >
                        Изменить
                      </button>
                      <button
                        type="button"
                        className="shop-admin__delete-btn"
                        onClick={() => handleDeleteProduct(product.id)}
                      >
                        Удалить
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Админ-панель добавления/редактирования товаров */}
        {isAdmin && (
          <div className="shop-admin">
            {!isFormOpen ? (
              <button
                type="button"
                className="shop-admin__toggle-btn"
                onClick={openCreateForm}
              >
                + Добавить товар
              </button>
            ) : (
              <form className="shop-form" onSubmit={handleFormSubmit} noValidate>
                <div className="shop-form__header">
                  <h2 className="shop-form__title">
                    {editingId ? 'Редактировать товар' : 'Новый товар'}
                  </h2>
                  <p className="shop-form__hint">
                    Заполните основные данные товара. Если у товара есть расцветки или узоры
                    с отдельной ценой и фото — добавьте их ниже.
                  </p>
                </div>

                {formError && <p className="shop-form__error">{formError}</p>}

                <div className="shop-form__grid">
                  <div className="shop-form__field">
                    <label className="shop-form__label" htmlFor="shop-title">
                      Название товара
                    </label>
                    <input
                      id="shop-title"
                      type="text"
                      className="shop-form__input"
                      value={formState.title}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="Например, Бусина драконий глаз"
                    />
                  </div>

                  <div className="shop-form__field">
                    <label className="shop-form__label" htmlFor="shop-category">
                      Категория
                    </label>
                    <select
                      id="shop-category"
                      className="shop-form__input"
                      value={formState.category}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, category: e.target.value }))
                      }
                    >
                      {SHOP_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="shop-form__field">
                    <label className="shop-form__label" htmlFor="shop-price">
                      Цена или диапазон
                    </label>
                    <input
                      id="shop-price"
                      type="text"
                      className="shop-form__input"
                      value={formState.priceText}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, priceText: e.target.value }))
                      }
                      placeholder="Например, 150 mdl или 100-120 mdl"
                    />
                  </div>

                  <div className="shop-form__field">
                    <label className="shop-form__label" htmlFor="shop-image">
                      Фото товара (URL или файл)
                    </label>
                    <div className="shop-form__image-row">
                      <input
                        id="shop-image"
                        type="text"
                        className="shop-form__input"
                        value={formState.image}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, image: e.target.value }))
                        }
                        placeholder="/images/shop/..."
                      />
                      <label className="shop-form__file-btn">
                        Файл
                        <input
                          type="file"
                          accept="image/*"
                          className="shop-form__file-hidden"
                          onChange={handleFileUpload}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="shop-form__field shop-form__field--full">
                    <label className="shop-form__label" htmlFor="shop-description">
                      Описание
                    </label>
                    <textarea
                      id="shop-description"
                      rows="3"
                      className="shop-form__textarea"
                      value={formState.description}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, description: e.target.value }))
                      }
                      placeholder="Материал, размер, длина или особенности..."
                    />
                  </div>
                </div>

                {/* Блок дополнительных вариантов внизу формы */}
                <div className="shop-variants-section">
                  <div className="shop-variants-section__top">
                    <span className="shop-form__label">Дополнительные варианты товара</span>
                    <button
                      type="button"
                      className="shop-variants__add-btn"
                      onClick={handleAddVariantRow}
                    >
                      + Добавить вариант
                    </button>
                  </div>

                  {formState.variants.length > 0 && (
                    <div className="shop-variants__list">
                      {formState.variants.map((variant, index) => (
                        <div key={variant.id} className="shop-variant-row">
                          <div className="shop-variant-row__head">
                            <span className="shop-variant-row__num">
                              Вариант #{index + 1}
                            </span>
                            <button
                              type="button"
                              className="shop-variant-row__remove"
                              aria-label={`Удалить вариант ${index + 1}`}
                              onClick={() => handleRemoveVariantRow(variant.id)}
                            >
                              ✕
                            </button>
                          </div>

                          <div className="shop-variant-row__fields">
                            <div className="shop-form__field">
                              <label className="shop-form__label">Название</label>
                              <input
                                type="text"
                                className="shop-form__input"
                                value={variant.name}
                                onChange={(e) =>
                                  handleVariantFieldChange(variant.id, 'name', e.target.value)
                                }
                                placeholder="Например, Красный узор"
                              />
                            </div>

                            <div className="shop-form__field">
                              <label className="shop-form__label">Цена (л)</label>
                              <input
                                type="number"
                                min="0"
                                className="shop-form__input"
                                value={variant.price}
                                onChange={(e) =>
                                  handleVariantFieldChange(variant.id, 'price', e.target.value)
                                }
                                placeholder="110"
                              />
                            </div>

                            <div className="shop-form__field shop-variant-row__photo-field">
                              <label className="shop-form__label">Фото</label>
                              <div className="shop-form__image-row">
                                <input
                                  type="text"
                                  className="shop-form__input"
                                  value={variant.image}
                                  onChange={(e) =>
                                    handleVariantFieldChange(
                                      variant.id,
                                      'image',
                                      e.target.value
                                    )
                                  }
                                  placeholder="/images/shop/..."
                                />
                                <label className="shop-form__file-btn">
                                  Файл
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="shop-form__file-hidden"
                                    onChange={(e) => handleVariantFileUpload(variant.id, e)}
                                  />
                                </label>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="shop-form__actions">
                  <button
                    type="submit"
                    className="shop-form__submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting
                      ? 'Сохраняем...'
                      : editingId
                      ? 'Сохранить изменения'
                      : 'Опубликовать товар'}
                  </button>
                  <button
                    type="button"
                    className="shop-form__cancel"
                    onClick={() => {
                      setIsFormOpen(false);
                      setEditingId(null);
                      setFormError('');
                    }}
                  >
                    Отмена
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Маленькое окошко выбора конкретного варианта (фото + сумма) */}
      {variantModalProduct && activeVariant && (
        <div
          className="variant-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="variant-modal-title"
          onClick={() => setVariantModalProduct(null)}
        >
          <div className="variant-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="variant-modal__close"
              aria-label="Закрыть выбор варианта"
              onClick={() => setVariantModalProduct(null)}
            >
              ✕
            </button>

            <h2 id="variant-modal-title" className="variant-modal__title">
              {variantModalProduct.title}
            </h2>
            <p className="variant-modal__subtitle">
              Выберите цвет или узор, чтобы уточнить цену и фото:
            </p>

            <div className="variant-modal__preview">
              {activeVariant.image || variantModalProduct.image ? (
                <img
                  src={activeVariant.image || variantModalProduct.image}
                  alt={activeVariant.name}
                  className="variant-modal__image"
                />
              ) : (
                <div className="variant-modal__image variant-modal__image--empty" />
              )}
              <div className="variant-modal__preview-meta">
                <span className="variant-modal__chosen-name">{activeVariant.name}</span>
                <span className="variant-modal__chosen-price">{activeVariant.price}л</span>
              </div>
            </div>

            <div className="variant-modal__options">
              {variantModalProduct.variants.map((variant) => {
                const isPicked = variant.id === activeVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    className={`variant-option ${
                      isPicked ? 'variant-option--active' : ''
                    }`}
                    onClick={() => setSelectedVariantId(variant.id)}
                  >
                    <span className="variant-option__name">{variant.name}</span>
                    <span className="variant-option__price">{variant.price}л</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="variant-modal__confirm"
              onClick={handleConfirmVariant}
            >
              Добавить в корзину · {activeVariant.price}л
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
