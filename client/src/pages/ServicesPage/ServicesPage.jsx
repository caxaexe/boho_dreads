import React from 'react';
import './ServicesPage.css';

const DE_SE_GROUPS = [
  {
    id: 'weaving',
    title: 'Заплетение',
    items: [
      { id: 'full-head', name: 'Вся голова', price: '550-650л', isAddon: false },
      { id: 'half-head', name: 'Половина головы', price: '400-500л', isAddon: false },
      { id: 'nape', name: 'Затылок', price: '250-300л', isAddon: false },
      { id: 'overlap', name: 'с перекрытием', price: '+100-250л', isAddon: true },
    ],
  },
  {
    id: 'unweaving',
    title: 'Расплетение',
    items: [
      { id: 'unweave-base', name: 'Расплетение', price: '150-400л', isAddon: false },
      { id: 'hair-wash', name: 'мытье головы', price: '+100-150л', isAddon: true },
    ],
  },
];

const NATURAL_DREADS_ITEMS = [
  { id: 'nat-full', name: 'Заплетение всей головы', price: 'от 2000л' },
  { id: 'nat-roots', name: 'Подплетение корней', price: '10л/дред' },
  { id: 'nat-length-root', name: 'Подплетение: длина + корень', price: '12-15л/дред' },
  { id: 'nat-deep-clean', name: 'Глубокая чистка дредов', price: '300-600л' },
  { id: 'nat-felting', name: 'Валяние корней (+ разделение)', price: '5л/дред' },
  { id: 'nat-tips', name: 'Замена удлинения, укоротить, заплести/расплести кончики', price: 'уточнить' },
  { id: 'nat-unweave', name: 'Расплетение дредов', price: '170л/час' },
];

export const ServicesPage = () => {
  return (
    <section className="services-page" id="services">
      <div className="container services-page__container">
        {/* Заголовок страницы */}
        <header className="services-page__header">
          <h1 className="services-page__title">ПРАЙС-ЛИСТ</h1>
          <span className="services-page__underline" aria-hidden="true" />
          <p className="services-page__subtitle">
            Создаем уникальный стиль и заботимся о здоровье ваших дредов
          </p>
        </header>

        <div className="services-page__cards">
          {/* Блок 1: Д.Е. и С.Е. дреды */}
          <article className="price-card services-page__card">
            <div className="price-card__inner">
              <div className="price-card__header">
                <h2 className="price-card__title">Д.Е. и С.Е. дреды</h2>
                <p className="price-card__subtitle">
                  Безопасное вплетение и снятие многоразовых заготовок
                </p>
              </div>

              <hr className="price-card__divider" />

              <div className="price-card__groups">
                {DE_SE_GROUPS.map((group, groupIndex) => (
                  <React.Fragment key={group.id}>
                    <div className="price-group">
                      <h3 className="price-group__title">{group.title}</h3>

                      <ul className="price-table">
                        {group.items.map((item) => (
                          <li
                            key={item.id}
                            className={`price-table__row ${
                              item.isAddon ? 'price-table__row--addon' : ''
                            }`}
                          >
                            <span className="price-table__name">
                              {item.isAddon && (
                                <span className="price-table__plus" aria-hidden="true">
                                  +
                                </span>
                              )}
                              {item.name}
                            </span>
                            <span className="price-table__value">{item.price}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {groupIndex < DE_SE_GROUPS.length - 1 && (
                      <hr className="price-card__subdivider" />
                    )}
                  </React.Fragment>
                ))}
              </div>

              <hr className="price-card__divider" />

              <p className="price-card__note">
                * Стоимость изготовления самого комплекта рассчитывается индивидуально по длине и цвету.
              </p>
            </div>
          </article>

          {/* Блок 2: Натуральные дреды */}
          <article className="price-card services-page__card">
            <div className="price-card__inner">
              <div className="price-card__header">
                <h2 className="price-card__title price-card__title--uppercase">
                  НАТУРАЛЬНЫЕ ДРЕДЫ
                </h2>
                <p className="price-card__subtitle">
                  Плетение из собственных волос, подплетение, глубокая чистка и расплетение
                </p>
              </div>

              <hr className="price-card__divider" />

              <ul className="price-table price-table--standalone">
                {NATURAL_DREADS_ITEMS.map((item) => (
                  <li key={item.id} className="price-table__row">
                    <span className="price-table__name">{item.name}</span>
                    <span className="price-table__value">{item.price}</span>
                  </li>
                ))}
              </ul>

              <hr className="price-card__divider" />

              <p className="price-card__note">
                *Точная стоимость рассчитывается мастером перед началом работы в зависимости от длины и густоты волос
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};