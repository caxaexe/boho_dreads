import React from 'react';
import './WhyUs.css';

const FEATURES = [
  {
    id: 'custom-sets',
    titleLines: ['Индивидуальные', 'комплекты'],
    description:
      'Смешиваем оттенки вручную под ваш цветотип, регулируем толщину, длину и вес каждой заготовки.',
    icon: (
      <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
      </svg>
    ),
  },
  {
    id: 'gentle-weaving',
    titleLines: ['Бережное', 'вплетение'],
    description:
      'Правильная разметка баз и комфортное натяжение без дискомфорта и вреда для луковиц волос.',
    icon: (
      <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
        <line x1="16" y1="8" x2="2" y2="22" />
        <line x1="17.5" y1="15" x2="9" y2="15" />
      </svg>
    ),
  },
  {
    id: 'handmade-decor',
    titleLines: ['Украшения ручной', 'работы'],
    description:
      'Латунные бусины, лулы с натуральными камнями, дредорезинки и береты в нашем бохо-магазине.',
    icon: (
      <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 19 7 21 15 16 22 8 22 3 15 5 7 12 2" />
        <polyline points="12 2 12 12 21 15" />
        <polyline points="12 12 3 15" />
      </svg>
    ),
  },
];

export const WhyUs = () => {
  return (
    <section className="why-us" id="why-us">
      <div className="container why-us__container">
        <h2 className="why-us__title">
          ПОЧЕМУ ВЫБИРАЮТ <span className="why-us__title-accent">BOHO DREADS</span>
        </h2>

        <div className="why-us__grid">
          {FEATURES.map((feature) => (
            <article key={feature.id} className="feature-card why-us__item">
              <div className="feature-card__icon" aria-hidden="true">
                {feature.icon}
              </div>
              <h3 className="feature-card__title">
                {feature.titleLines.map((line, index) => (
                  <React.Fragment key={line}>
                    {line}
                    {index < feature.titleLines.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </h3>
              <p className="feature-card__description">{feature.description}</p>
            </article>
          ))}
        </div>

        <hr className="why-us__divider" />
      </div>
    </section>
  );
};