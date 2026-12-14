import React, { useEffect, useMemo, useState } from 'react';
import './ServicesShopPreview.css';

const API_BASE_URL = 'http://localhost:4000/api';

const STUDIO_PRICES = [
  {
    id: 'de-full',
    title: 'Д.Е. дреды — Вся голова',
    price: '550–650 л',
  },
  {
    id: 'natural-full',
    title: 'Натуральные дреды — Вся голова',
    price: 'от 2000 л',
  },
  {
    id: 'roots-weaving',
    title: 'Подплетение корней (натуральные)',
    price: '10 л / дред',
  },
];

function formatPriceLabel(product) {
  if (product.price_text) {
    return String(product.price_text).replace(/\bmdl\b/gi, 'л');
  }
  if (product.base_price != null) {
    return `${Number(product.base_price)} л`;
  }
  return '';
}

function pickDiverseAccessories(products = []) {
  if (!Array.isArray(products) || products.length === 0) return [];

  const typeMatchers = [
    (p) => /бусин/i.test(`${p.category || ''} ${p.title || ''}`),
    (p) => /лул|раст/i.test(`${p.category || ''} ${p.title || ''}`),
    (p) => /резин/i.test(`${p.category || ''} ${p.title || ''}`),
    (p) => /лун/i.test(`${p.category || ''} ${p.title || ''}`),
  ];

  const picked = [];
  const usedIds = new Set();

  for (const matcher of typeMatchers) {
    const match = products.find((p) => !usedIds.has(p.id) && matcher(p));
    if (match) {
      picked.push(match);
      usedIds.add(match.id);
    }
    if (picked.length === 4) break;
  }

  for (const product of products) {
    if (picked.length === 4) break;
    if (!usedIds.has(product.id)) {
      picked.push(product);
      usedIds.add(product.id);
    }
  }

  return picked;
}

export const ServicesShopPreview = ({
  onOpenPriceList,
  onOpenDreadTypes,
  onOpenShop,
  onSelectAccessory,
}) => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let active = true;

    fetch(`${API_BASE_URL}/products`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.products || [];
        setProducts(list);
      })
      .catch(() => {
        if (active) setProducts([]);
      });

    return () => {
      active = false;
    };
  }, []);

  const accessories = useMemo(
    () => pickDiverseAccessories(products),
    [products]
  );

  return (
    <section className="preview-cards" id="services-preview">
      <div className="container preview-cards__grid">
        {/* Левая карточка: Услуги студии */}
        <article className="info-box info-box--services">
          <span className="info-box__eyebrow">АКТУАЛЬНАЯ ЦЕНА</span>
          <h2 className="info-box__title">УСЛУГИ СТУДИИ</h2>
          <p className="info-box__description">
            Работаем как с безопасными комплектами (Д.Е. / С.Е.), так и с классическими натуральными дредами.
          </p>

          <ul className="price-list info-box__prices">
            {STUDIO_PRICES.map((item) => (
              <li key={item.id} className="price-list__row">
                <span className="price-list__name">{item.title}</span>
                <span className="price-list__value">{item.price}</span>
              </li>
            ))}
          </ul>

          <div className="info-box__actions">
            <button
              type="button"
              className="box-btn box-btn--solid"
              onClick={onOpenPriceList}
            >
              Открыть полный прайс-лист
            </button>
            <button
              type="button"
              className="box-btn box-btn--ghost"
              onClick={onOpenDreadTypes}
            >
              Виды дредов
            </button>
          </div>
        </article>

        {/* Правая карточка: Аксессуары для дред */}
        <article className="info-box info-box--shop">
          <span className="info-box__eyebrow">BOHO SHOP</span>
          <h2 className="info-box__title">АКСЕССУАРЫ ДЛЯ ДРЕД</h2>
          <p className="info-box__description">
            Подчеркните стиль вашей прически с помощью украшений ручной работы из латуни, дерева, льна и камней.
          </p>

          <div className="accessories-grid info-box__accessories">
            {accessories.map((item) => (
              <button
                key={item.id}
                type="button"
                className="accessory-chip"
                onClick={() => {
                  onSelectAccessory?.(item);
                  onOpenShop?.();
                }}
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="accessory-chip__image"
                    loading="lazy"
                  />
                )}
                <span className="accessory-chip__info">
                  <span className="accessory-chip__title">{item.title}</span>
                  <span className="accessory-chip__price">
                    {formatPriceLabel(item)}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div className="info-box__actions">
            <button
              type="button"
              className="box-btn box-btn--bordered"
              onClick={onOpenShop}
            >
              <span>Перейти в магазин</span>
              <span className="box-btn__arrow" aria-hidden="true">→</span>
            </button>
          </div>
        </article>
      </div>
    </section>
  );
};