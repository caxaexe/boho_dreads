import React from 'react';
import './WhyBraid.css';

const REASONS = [
  {
    id: 'safety',
    title: 'Безопасность',
    description: 'Ваши родные волосы остаются целыми и невредимыми',
    icon: (
      <svg
        width="40"
        height="40"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 2.5l8 4.5v10l-8 4.5-8-4.5V7l8-4.5z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
  {
    id: 'time-saving',
    title: 'Экономия времени',
    description: 'Красивая прическа сразу после пробуждения',
    icon: (
      <svg
        width="40"
        height="40"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="11" cy="12" r="8" />
        <polyline points="11 8 11 12 14 14" />
        <line x1="20" y1="9" x2="23" y2="9" />
        <line x1="20" y1="12" x2="22" y2="12" />
      </svg>
    ),
  },
  {
    id: 'style',
    title: 'Стиль',
    description: 'Уникальный внешний вид, который выделяет из толпы',
    icon: (
      <svg
        width="40"
        height="40"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="7" y="4" width="10" height="16" rx="2" />
        <path d="M5 14c-1.2 1.8-1.2 3.8 0 5.5" />
        <path d="M3 16c-0.7 1.2-0.7 2.5 0 3.8" />
      </svg>
    ),
  },
];

export const WhyBraid = () => {
  return (
    <section className="why-braid" id="why-braid">
      <div className="container why-braid__container">
        <hr className="why-braid__divider" />

        <h2 className="why-braid__title">
          ПОЧЕМУ ВАМ СТОИТ
          <span className="why-braid__title-line">ЗАПЛЕСТИСЬ</span>
        </h2>

        <div className="why-braid__grid">
          {REASONS.map((reason) => (
            <article key={reason.id} className="reason-card why-braid__item">
              <div className="reason-card__icon" aria-hidden="true">
                {reason.icon}
              </div>
              <h3 className="reason-card__title">{reason.title}</h3>
              <p className="reason-card__description">{reason.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};