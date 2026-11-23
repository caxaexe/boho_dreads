import React from 'react';
import './ServicesShopPreview.css';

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

const SHOP_ACCESSORIES = [
  {
    id: 'dragon-eye-beads',
    title: 'Бусины драконий глаз',
    price: '100–120 л',
    image: '/images/acc-dragon-eye.jpg',
    alt: 'Бусины драконий глаз для дред',
  },
  {
    id: 'colorful-luls',
    title: 'Разноцветные лулы',
    price: '150 л',
    image: '/images/acc-luls.jpg',
    alt: 'Разноцветные лулы ручной работы',
  },
  {
    id: 'elastic-bands',
    title: 'Эластичные резинки',
    price: '30 л',
    image: '/images/acc-bands.jpg',
    alt: 'Эластичные дредорезинки',
  },
  {
    id: 'pis-luls',
    title: 'Луны пис',
    price: '160–170 л',
    image: '/images/acc-pis.jpg',
    alt: 'Луны пис с подвесками',
  },
];

export const ServicesShopPreview = ({
  onOpenPriceList,
  onOpenDreadTypes,
  onOpenShop,
  onSelectAccessory,
}) => {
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
            {SHOP_ACCESSORIES.map((item) => (
              <button
                key={item.id}
                type="button"
                className="accessory-chip"
                onClick={() => onSelectAccessory && onSelectAccessory(item)}
              >
                <img
                  src={item.image}
                  alt={item.alt}
                  className="accessory-chip__image"
                  loading="lazy"
                />
                <span className="accessory-chip__info">
                  <span className="accessory-chip__title">{item.title}</span>
                  <span className="accessory-chip__price">{item.price}</span>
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