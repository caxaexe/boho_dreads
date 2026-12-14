import React from 'react';
import './Hero.css';

const KIM_INSTAGRAM_URL = 'https://www.instagram.com/direct/t/17846782406531712/';

export const Hero = ({ onOpenPriceList }) => {
  return (
    <section className="hero" id="top">
      <div className="container hero__container">
        <div className="hero__content">
          <div className="badge hero__badge">
            <svg
              className="badge__icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="2" x2="12" y2="22" />
              <line x1="12" y1="12" x2="4.93" y2="19.07" />
              <line x1="12" y1="12" x2="19.07" y2="19.07" />
            </svg>
            <span className="badge__text">АВТОРСКАЯ СТУДИЯ ПЛЕТЕНИЯ В КИШИНЕВЕ</span>
          </div>

          <h1 className="hero__title">
            ТВОЯ СВОБОДА В КАЖДОМ <span className="hero__title-accent">ДРЕДЕ</span>
          </h1>

          <p className="hero__description">
            Ручное изготовление безопасных ДЕ/СЕ комплектов, натуральные дреды и этнические украшения от Ким. Безупречная эстетика, лёгкость и 100% забота о ваших волосах.
          </p>

          <div className="hero__buttons">
            <a
              href={KIM_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary"
            >
              Записаться к Ким
            </a>
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => onOpenPriceList?.()}
            >
              <span>Смотреть прайс-лист</span>
              <span className="btn__arrow">→</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};