import React from 'react';
import './TipsNews.css';

const ARTICLES = [
  {
    id: 'washing-dreads',
    category: 'Уход и средства',
    title: 'Чем и как правильно мыть голову с дредами',
    href: '#news/washing-dreads',
  },
  {
    id: 'sleeping-comfort',
    category: 'Комфорт',
    title: 'Как спать с дредами и избегать заломов',
    href: '#news/sleeping-comfort',
  },
  {
    id: 'ancient-egypt-history',
    category: 'История и культура',
    title: 'История дредлоков Древнего Египта',
    href: '#news/ancient-egypt-history',
  },
  {
    id: 'de-set-discount',
    category: 'Спецпредложение',
    title: 'Скидка 15% на вплетение при заказе авторского ДЕ-комплекта',
    href: '#news/de-set-discount',
  },
];

export const TipsNews = ({ onSelectArticle, onOpenNews }) => {
  const handleArticleClick = (e, article) => {
    if (onSelectArticle) {
      e.preventDefault();
      onSelectArticle(article);
    }
  };

  return (
    <section className="tips-news" id="news">
      <div className="container tips-news__container">
        <hr className="tips-news__divider" />

        <div className="tips-panel tips-news__panel">
          <div className="tips-panel__header">
            <h2 className="tips-panel__title">Советы, истории и акции</h2>
            <p className="tips-panel__subtitle">
              Нажмите на любую тему, чтобы открыть подробную статью:
            </p>
          </div>

          <ul className="article-list tips-panel__list">
            {ARTICLES.map((article) => (
              <li key={article.id} className="article-list__item">
                <a
                  href={article.href}
                  className="article-card"
                  onClick={(e) => handleArticleClick(e, article)}
                >
                  <span className="article-card__icon" aria-hidden="true">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M9.5 3l1.45 3.55L14.5 8l-3.55 1.45L9.5 13l-1.45-3.55L4.5 8l3.55-1.45L9.5 3zm8 7l.95 2.3L20.75 13l-2.3.7L17.5 16l-.95-2.3L14.25 13l2.3-.7.95-2.3zM7 15l.75 1.75L9.5 17.5l-1.75.75L7 20l-.75-1.75L4.5 17.5l1.75-.75L7 15z" />
                    </svg>
                  </span>

                  <span className="article-card__body">
                    <span className="article-card__category">{article.category}</span>
                    <span className="article-card__title">{article.title}</span>
                  </span>

                  <span className="article-card__external" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      <polyline points="15 3 21 3 21 9" />
                      <line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div className="tips-panel__footer">
            <button
              type="button"
              className="news-link-btn"
              onClick={onOpenNews}
            >
              <span>Перейти в раздел “Новости”</span>
              <span className="news-link-btn__arrow" aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};