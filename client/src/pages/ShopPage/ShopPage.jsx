import React, { useEffect, useMemo, useRef, useState } from 'react';
import './ShopPage.css';

const API_BASE_URL = 'http://localhost:4000/api';
const ADMIN_TOKEN_KEY = 'boho_admin_token';

const SHOP_CATEGORIES = [
  { id: 'all', label: 'Все товары' },
  { id: 'Бусины', label: 'Бусины' },
  { id: 'Дредорезинки', label: 'Дредорезинки' },
  { id: 'Луны и повязки', label: 'Луны и повязки' },
  { id: 'Лулы/расты', label: 'Лулы/расты' },
  { id: 'Головные уборы', label: 'Головные уборы' },
  { id: 'Бохорезинки', label: 'Бохорезинки' },
];

const INITIAL_PRODUCTS = [];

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

function compressImageFile(
  file,
  { maxWidth = 1000, quality = 0.8, maxDataUrlLength = 450000 } = {}
) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result);
          return;
        }

        let currentMaxWidth = maxWidth;
        let currentQuality = quality;
        let result = '';

        for (let step = 0; step < 8; step++) {
          const scale = img.width > currentMaxWidth ? currentMaxWidth / img.width : 1;
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));

          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          result = canvas.toDataURL('image/jpeg', currentQuality);

          if (result.length <= maxDataUrlLength) {
            break;
          }

          if (currentQuality > 0.45) {
            currentQuality = Math.max(0.4, Number((currentQuality - 0.12).toFixed(2)));
          } else {
            currentMaxWidth = Math.max(400, Math.round(currentMaxWidth * 0.75));
          }
        }

        resolve(result);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export const ShopPage = ({ onAddToCart, isAdmin = false, onNotify }) => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const [activeCategory, setActiveCategory] = useState('all');

  // Модалка выбора конкретного варианта товара (цвет/узор -> фото и сумма)
  const [variantModalProduct, setVariantModalProduct] = useState(null);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [zoomedVariantImage, setZoomedVariantImage] = useState(null);

  // Форма добавления / редактирования товара для админа
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const adminFormRef = useRef(null);

  useEffect(() => {
    if (!zoomedVariantImage) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setZoomedVariantImage(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [zoomedVariantImage]);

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

  const openVariantPicker = (product) => {
    const defaultVarId = product.variants?.[0]?.id || '';
    setSelectedVariantId(defaultVarId);
    setZoomedVariantImage(null);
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

    setZoomedVariantImage(null);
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

    setTimeout(() => {
      adminFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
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

    setTimeout(() => {
      adminFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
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

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setFormError('');
      setFormState((prev) => ({ ...prev, image: compressed }));
    } catch {
      setFormError('Не удалось сжать изображение.');
    } finally {
      e.target.value = '';
    }
  };

  const handleClearImage = () => {
    setFormState((prev) => ({ ...prev, image: '' }));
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

  const handleVariantFileUpload = async (variantId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setFormError('');
      handleVariantFieldChange(variantId, 'image', compressed);
    } catch {
      setFormError('Не удалось сжать изображение варианта.');
    } finally {
      e.target.value = '';
    }
  };

  const handleClearVariantImage = (variantId) => {
    handleVariantFieldChange(variantId, 'image', '');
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

  const currentVariantSrc = activeVariant?.image || variantModalProduct?.image || '';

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
          <div className="shop-admin" ref={adminFormRef}>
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
                      {formState.image && (
                        <button
                          type="button"
                          className="shop-form__clear-btn"
                          onClick={handleClearImage}
                        >
                          Очистить фото
                        </button>
                      )}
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
                                {variant.image && (
                                  <button
                                    type="button"
                                    className="shop-form__clear-btn"
                                    onClick={() => handleClearVariantImage(variant.id)}
                                  >
                                    Очистить фото
                                  </button>
                                )}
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
          onClick={() => {
            setZoomedVariantImage(null);
            setVariantModalProduct(null);
          }}
        >
          <div className="variant-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="variant-modal__close"
              aria-label="Закрыть выбор варианта"
              onClick={() => {
                setZoomedVariantImage(null);
                setVariantModalProduct(null);
              }}
            >
              ✕
            </button>

            <h2 id="variant-modal-title" className="variant-modal__title">
              {variantModalProduct.title}
            </h2>
            <p className="variant-modal__subtitle">
              Выберите цвет или узор, чтобы уточнить цену и фото (нажмите на фото, чтобы увеличить):
            </p>

            <div className="variant-modal__preview">
              {currentVariantSrc ? (
                <button
                  type="button"
                  className="variant-modal__zoom-trigger"
                  onClick={() =>
                    setZoomedVariantImage({
                      src: currentVariantSrc,
                      alt: `${variantModalProduct.title} — ${activeVariant.name}`,
                    })
                  }
                  title="Увеличить фото"
                  aria-label="Увеличить фото варианта"
                >
                  <img
                    src={currentVariantSrc}
                    alt={activeVariant.name}
                    className="variant-modal__image"
                  />
                </button>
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

      {/* Увеличенный просмотр выбранного варианта */}
      {zoomedVariantImage && (
        <div
          className="variant-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Увеличенное фото варианта"
          onClick={() => setZoomedVariantImage(null)}
        >
          <div className="variant-lightbox__inner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="variant-lightbox__close"
              aria-label="Закрыть увеличенное фото"
              onClick={() => setZoomedVariantImage(null)}
            >
              ✕
            </button>
            <img
              src={zoomedVariantImage.src}
              alt={zoomedVariantImage.alt}
              className="variant-lightbox__image"
            />
            <p className="variant-lightbox__caption">{zoomedVariantImage.alt}</p>
          </div>
        </div>
      )}
    </section>
  );
};
