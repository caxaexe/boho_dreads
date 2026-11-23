import React from 'react';
import './Hero.css';

export const Hero = () => {
  return (
    <section className="hero" id="top">
      <div className="container hero__container">
        <div className="hero__content">
          <div className="badge hero__badge">
            <svg className="badge__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6l4 10H8l4-10z" />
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
            <a href="#booking" className="btn btn--primary">Записаться к Ким</a>
            <a href="#prices" className="btn btn--outline">
              <span>Смотреть прайс-лист</span>
              <span className="btn__arrow">→</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};