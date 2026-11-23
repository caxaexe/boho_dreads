import React from 'react';
import './Gallery.css';

const GALLERY_ITEMS = [
  {
    id: 1,
    tag: 'НАТУРАЛЬНЫЕ',
    caption: 'Классические натуральные дреды',
    image: '/images/gallery-1.jpg',
    alt: 'Классические натуральные дреды на фоне заката у моря',
  },
  {
    id: 2,
    tag: 'Д.Е. КОМПЛЕКТ',
    caption: 'Фактурные Д.Е. дреды с омбре',
    image: '/images/gallery-2.jpg',
    alt: 'Фактурные Д.Е. дреды с омбре на фоне заката у моря',
  },
  {
    id: 3,
    tag: 'ГОФРО & КУДРИ',
    caption: 'Воздушные гофродреды и локоны',
    image: '/images/gallery-3.jpg',
    alt: 'Воздушные гофродреды и локоны на фоне заката у моря',
  },
  {
    id: 4,
    tag: 'СОФТ-ДРЕДЫ',
    caption: 'Гладкие софт-дреды в пучке',
    image: '/images/gallery-4.jpg',
    alt: 'Гладкие софт-дреды в пучке на фоне заката у моря',
  },
  {
    id: 5,
    tag: 'БОХО-МИКС',
    caption: 'Этно-образ с растами и лулами',
    image: '/images/gallery-5.jpg',
    alt: 'Этно-образ с растами и лулами на фоне заката у моря',
  },
  {
    id: 6,
    tag: 'ФАКТУРНЫЕ',
    caption: 'Крючковые дреды под натуральные',
    image: '/images/gallery-6.jpg',
    alt: 'Крючковые дреды под натуральные на фоне заката у моря',
  },
];

export const Gallery = ({ onSelectItem }) => {
  return (
    <section className="gallery" id="portfolio">
      <div className="container gallery__container">
        <div className="gallery__header">
          <h2 className="gallery__title">Галерея работ</h2>
          <p className="gallery__subtitle">
            Нажмите на любое фото, чтобы рассмотреть текстуру плетения, переходы оттенков и бохо-декор в деталях.
          </p>
        </div>

        <div className="gallery__grid">
          {GALLERY_ITEMS.map((item) => (
            <article
              key={item.id}
              className="gallery-card gallery__item"
              onClick={() => onSelectItem && onSelectItem(item)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectItem && onSelectItem(item);
                }
              }}
            >
              <img
                src={item.image}
                alt={item.alt}
                className="gallery-card__image"
                loading="lazy"
              />
              <div className="gallery-card__overlay">
                <span className="gallery-card__tag">{item.tag}</span>
                <p className="gallery-card__caption">{item.caption}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};