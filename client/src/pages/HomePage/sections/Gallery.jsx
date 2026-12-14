import React, { useEffect, useState } from 'react';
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
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % GALLERY_ITEMS.length);
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex(
          (prev) => (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
        );
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex]);

  const handleOpenItem = (item, idx) => {
    setActiveIndex(idx);
    onSelectItem?.(item);
  };

  const activeItem = activeIndex !== null ? GALLERY_ITEMS[activeIndex] : null;

  return (
    <section className="gallery" id="portfolio">
      <div className="container gallery__container">
        <div className="gallery__header">
          <h2 className="gallery__title">Примеры заплетений</h2>
          <p className="gallery__subtitle">
            Нажмите на любое фото, чтобы рассмотреть текстуру плетения, переходы оттенков и бохо-декор в деталях.
          </p>
        </div>

        <div className="gallery__grid">
          {GALLERY_ITEMS.map((item, idx) => (
            <article
              key={item.id}
              className="gallery-card gallery__item"
              onClick={() => handleOpenItem(item, idx)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenItem(item, idx);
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

      {activeItem && (
        <div
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.caption}
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            className="gallery-lightbox__close"
            aria-label="Закрыть фото"
            onClick={() => setActiveIndex(null)}
          >
            ✕
          </button>

          <button
            type="button"
            className="gallery-lightbox__nav gallery-lightbox__nav--prev"
            aria-label="Предыдущее фото"
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex(
                (prev) => (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
              );
            }}
          >
            ‹
          </button>

          <div
            className="gallery-lightbox__content"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeItem.image}
              alt={activeItem.alt}
              className="gallery-lightbox__image"
            />
            <div className="gallery-lightbox__caption-bar">
              <span className="gallery-card__tag">{activeItem.tag}</span>
              <p className="gallery-lightbox__caption">{activeItem.caption}</p>
            </div>
          </div>

          <button
            type="button"
            className="gallery-lightbox__nav gallery-lightbox__nav--next"
            aria-label="Следующее фото"
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex((prev) => (prev + 1) % GALLERY_ITEMS.length);
            }}
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
};