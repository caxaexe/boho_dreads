import React from 'react';
import './AboutIntro.css';

export const AboutIntro = () => {
  return (
    <section className="about-intro" id="about-intro">
      <div className="container about-intro__container">
        <header className="about-intro__header">
          <h1 className="about-intro__title">ВСЕ О ДРЕДАХ</h1>
          <span className="about-intro__underline" aria-hidden="true" />
        </header>

        <p className="about-intro__text">
          Дреды — это не просто прическа, а уникальный способ самовыражения. В{' '}
          <span className="about-intro__accent">BOHO DREADS</span> мы вместе с вами создаем
          безопасные, легкие и красивые дредокомплекты из канекалона или натуральных волос.
          Забудьте о ежедневных укладках и повреждении волос!
        </p>

        <div className="about-intro__media">
          <img
            src="/images/about-hero.jpg"
            alt="Пара с рыжими и темными дредами отдыхает на пледе на природе"
            className="about-intro__image"
          />
        </div>
      </div>
    </section>
  );
};