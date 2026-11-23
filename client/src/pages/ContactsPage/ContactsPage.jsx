import React from 'react';
import './ContactsPage.css';

const STUDIO_CONTACTS = {
  masterPhoto: '/images/kim-portrait.jpg',
  socials: [
    {
      id: 'instagram',
      label: 'Instagram Ким',
      href: 'https://www.instagram.com/dreads_boho_md/',
    },
    {
      id: 'facebook',
      label: 'Facebook Ким',
      href: 'https://www.facebook.com/dreadsmoldova/#',
    },
    {
      id: 'tiktok',
      label: 'TikTok Ким',
      href: 'https://www.tiktok.com/@dreadsmoldova',
    },
    {
      id: 'telegram',
      label: 'Telegram Ким',
      href: 'https://t.me/dreadsmoldova',
    },
  ],
  stats: [
    { value: '5+ лет', label: 'Опыта плетения' },
    { value: '1200+', label: 'Готовых комплектов' },
    { value: '100%', label: 'Безопасность волос' },
  ],
  address: 'г. Кишинёв, ул. Cuza Voda, 1/2',
  googleMapsUrl:
    'https://www.google.com/maps/place/Black+Swan_Hair+Salon/@46.9886641,28.8700419,17.83z/data=!4m6!3m5!1s0x40c979387b66763b:0x959c84befffd1f4f!8m2!3d46.9879741!4d28.8710678!16s%2Fg%2F11zzzg6rt4?entry=ttu&g_ep=EgoyMDI2MTExOC4xIKXMDSoASAFQAw%3D%3D' +
    encodeURIComponent('г. Кишинёв, ул. Cuza Voda, 1/2'),
  schedule: [
    'Пн — Пт: 09:00 - 19:00',
    'Суббота: 09:00 - 18:00',
    'Воскресенье — закрыто',
  ],
  phoneDisplay: '+373 00 000 00',
  phoneHref: 'tel:+3730000000',
  email: 'kim_boho@gmail.com',
};

function SocialIcon({ id }) {
  switch (id) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" />
        </svg>
      );
    case 'telegram':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M20.665 3.717l-17.73 6.837c-1.21.486-1.203 1.161-.222 1.462l4.552 1.42 10.532-6.645c.498-.303.953-.14.579.192l-8.533 7.701h-.002l.002.001-.314 4.692c.46 0 .663-.211.921-.46l2.211-2.15 4.599 3.397c.848.467 1.457.227 1.668-.785l3.019-14.228c.309-1.239-.473-1.8-1.282-1.434z" />
        </svg>
      );
    default:
      return null;
  }
}

export const ContactsPage = () => {
  return (
    <section className="contacts-page" id="contacts-page">
      <div className="container contacts-page__container">
        <header className="contacts-page__header">
          <h1 className="contacts-page__title">КОНТАКТЫ</h1>
          <span className="contacts-page__underline" aria-hidden="true" />
        </header>

        {/* Блок 1: Знакомство с мастером */}
        <article className="contacts-master">
          <div className="contacts-master__top">
            <div className="contacts-master__photo-frame">
              <img
                src={STUDIO_CONTACTS.masterPhoto}
                alt="Дред-мастер Ким"
                className="contacts-master__photo"
              />
            </div>

            <div className="contacts-master__bio">
              <h2 className="contacts-master__greeting">Всем привет, меня зовут Ким</h2>
              <p className="contacts-master__text">
                Я — дред-мастер из Кишинёва.
                <br />
                Волосами я занимаюсь, кажется, всю жизнь, но в разных проявлениях: парикмахер,
                мастер по причёскам, администратор в салоне, дистрибьютор и организатор семинаров
                для парикмахеров; но нашла я себя именно в дредах и бохо причёсках/украшениях.
              </p>
              <p className="contacts-master__text">
                Самое главное для меня, чтобы Вы получили именно то, что хотите, при этом я
                стараюсь сделать страницу информативной, чтобы можно было найти ответы на вопросы
                по уходу и не только. Я стремлюсь создать больше продукции для дредастых: шампуни,
                спреи, украшения, резинки, бусины и т.п., так как в Молдове это ещё недостаточно
                популярная сфера. Но я верю, что наш дредо-клуб станет намного больше.
              </p>
            </div>
          </div>

          <div className="contacts-master__stats">
            {STUDIO_CONTACTS.stats.map((stat) => (
              <div key={stat.label} className="contacts-stat">
                <span className="contacts-stat__value">{stat.value}</span>
                <span className="contacts-stat__label">{stat.label}</span>
              </div>
            ))}
          </div>

          <div className="contacts-master__socials">
            <span className="contacts-master__socials-label">Связаться в соцсетях:</span>
            <div className="contacts-master__socials-list">
              {STUDIO_CONTACTS.socials.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contacts-master__social-link"
                  aria-label={social.label}
                  title={social.label}
                >
                  <SocialIcon id={social.id} />
                </a>
              ))}
            </div>
          </div>
        </article>

        {/* Блок 2: Локация и График */}
        <section className="contacts-block" aria-labelledby="contacts-location-title">
          <div className="contacts-block__heading">
            <span className="contacts-block__icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                width="26"
                height="26"
                fill="currentColor"
              >
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z" />
              </svg>
            </span>
            <h2 id="contacts-location-title" className="contacts-block__title">
              Локация и График
            </h2>
          </div>

          <div className="contacts-block__content">
            <div className="contacts-block__group">
              <p className="contacts-block__label">Адрес студии:</p>
              <p className="contacts-block__value">{STUDIO_CONTACTS.address}</p>
            </div>

            <hr className="contacts-block__divider" />

            <div className="contacts-block__group">
              <p className="contacts-block__label">Время работы:</p>
              {STUDIO_CONTACTS.schedule.map((line) => (
                <p key={line} className="contacts-block__value">
                  {line}
                </p>
              ))}
            </div>

            <div className="contacts-block__cta-wrap">
              <a
                href={STUDIO_CONTACTS.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contacts-block__map-btn"
              >
                Проложить маршрут в Google Maps
              </a>
            </div>
          </div>
        </section>

        {/* Блок 3: Контакты */}
        <section className="contacts-block" aria-labelledby="contacts-direct-title">
          <div className="contacts-block__heading">
            <span className="contacts-block__icon contacts-block__icon--badge" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
                <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
              </svg>
            </span>
            <h2 id="contacts-direct-title" className="contacts-block__title">
              Контакты
            </h2>
          </div>

          <div className="contacts-block__content">
            <div className="contacts-block__group">
              <p className="contacts-block__label">Телефон/Viber/WhatsApp:</p>
              <a href={STUDIO_CONTACTS.phoneHref} className="contacts-block__link">
                {STUDIO_CONTACTS.phoneDisplay}
              </a>
            </div>

            <hr className="contacts-block__divider" />

            <div className="contacts-block__group">
              <p className="contacts-block__label">Электронная почта:</p>
              <a href={`mailto:${STUDIO_CONTACTS.email}`} className="contacts-block__link">
                {STUDIO_CONTACTS.email}
              </a>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
};