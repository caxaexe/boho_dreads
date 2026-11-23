import React from 'react';
import './DreadTypes.css';

const DREAD_TYPES = [
  {
    id: 'natural',
    badge: 'Классические',
    title: 'Натуральные дреды',
    description:
      'Классические дреды, формируемые из собственных волос с помощью спутывания и проплетания крючком. Со временем становятся только плотнее и эстетичнее.',
    pros: [
      'Долговечность - носятся годами при регулярной коррекции.',
      'Естественный вид - выравниваются и формируются со временем.',
      'Экономия на укладке - волосы не требуют ежедневной прически.',
    ],
    image: '/images/dread-natural.jpg',
    alt: 'Девушка с натуральными дредами',
  },
  {
    id: 'de-se',
    badge: 'Безопасные',
    title: 'Д.Е. и С.Е. дреды',
    description:
      'Искусственные комплектные дреды из канекалона, которые вплетаются в родные волосы без их повреждения и легко снимаются.',
    pros: [
      'Безопасность - родные волосы остаются нетронутыми.',
      'Временный эффект - срок носки от 1.5 до 2 месяцев.',
      'Любые цвета и длина - смена имиджа без окрашивания.',
    ],
    image: '/images/dread-de-se.jpg',
    alt: 'Девушка с комплектом Д.Е. и С.Е. дред',
  },
  {
    id: 'soft-smooth',
    badge: 'Комфорт',
    title: 'Софт и Гладкие дреды',
    description:
      'Легкие и мягкие на ощупь искусственные дреды с гладкой текстурой, создающие минимальное трение и обеспечивающие комфорт.',
    pros: [
      'Мягкость - носятся годами при регулярной коррекции.',
      'Минимальный вес - без тяжелой нагрузки на корни.',
      'Аккуратный вид - идеальная геометрия и покрытие.',
    ],
    image: '/images/dread-soft.jpg',
    alt: 'Девушка с софт и гладкими дредами',
  },
  {
    id: 'hook-textured',
    badge: 'Под натурал',
    title: 'Крючковые и Фактурные',
    description:
      'Искусственные дреды, выполненные в технике крючкового плетения, максимально имитирующие вид и текстуру натуральных.',
    pros: [
      'Реалистичный вид - визуально неотличимы от натуральных.',
      'Объем и фактура - плотные, с небрежным рельефом.',
      'Временный формат - вид натуральных без стрижки.',
    ],
    image: '/images/dread-hook.jpg',
    alt: 'Девушка с крючковыми и фактурными дредами',
  },
  {
    id: 'goffro-curls',
    badge: 'Объем и Кудри',
    title: 'Гофро и Кудрявые дреды',
    description:
      'Объемные и романтичные дреды с волнистой или кудрявой текстурой, придающие прическе воздушность и пышность.',
    pros: [
      'Максимальный объем - пышность даже на тонких волосах.',
      'Легкость - ютая текстура весит меньше обычных дред.',
      'Эффектный образ - дредо-структура + мягкие локоны.',
    ],
    image: '/images/dread-goffro.jpg',
    alt: 'Девушка с гофро и кудрявыми дредами',
  },
];

export const DreadTypes = () => {
  return (
    <section className="dread-types" id="dread-types">
      <div className="container dread-types__container">
        <hr className="dread-types__divider" />
        <header className="dread-types__header">
          <h2 className="dread-types__title">ВИДЫ ДРЕДОВ</h2>
          <span className="dread-types__underline" aria-hidden="true" />
        </header>

        <div className="dread-types__grid">
          {DREAD_TYPES.map((type) => (
            <article key={type.id} className="dread-card dread-types__card">
              <div className="dread-card__media">
                <span className="dread-card__badge">{type.badge}</span>
                <img
                  src={type.image}
                  alt={type.alt}
                  className="dread-card__image"
                  loading="lazy"
                />
              </div>

              <div className="dread-card__body">
                <h3 className="dread-card__title">{type.title}</h3>
                <p className="dread-card__description">{type.description}</p>

                <div className="dread-card__pros">
                  <span className="dread-card__pros-label">ПЛЮСЫ:</span>
                  <ul className="dread-card__pros-list">
                    {type.pros.map((pro) => (
                      <li key={pro} className="dread-card__pro-item">
                        <span className="dread-card__check" aria-hidden="true">✓</span>
                        <span>{pro}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};