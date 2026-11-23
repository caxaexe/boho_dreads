  import React, { useState, useEffect, useRef } from 'react';
  import './NewsPage.css';

  const API_BASE_URL = 'http://localhost:4000/api';
  const ADMIN_TOKEN_KEY = 'boho_admin_token';

  const CATEGORIES = [
    { id: 'all', label: 'Все публикации', badge: '' },
    { id: 'care', label: 'Уход и советы', badge: 'Советы' },
    { id: 'history', label: 'История дредов', badge: 'История' },
    { id: 'promo', label: 'Акции и скидки', badge: 'Акция' },
  ];

  const INITIAL_ARTICLES = [
    {
      id: 'first-braiding-checklist',
      category: 'care',
      badge: 'Советы',
      date: '11 ноября 2025',
      title: 'Первое заплетение: Чек-лист подготовки от мастера',
      excerpt:
        'Что нужно сделать накануне сеанса? Как подготовить волосы, почему важно вымыть голову чистым шампунем без бальзама и что взять с собой на сеанс.',
      content: [
        'Накануне сеанса обязательно вымойте голову обычным шампунем глубокой очистки или бессульфатным шампунем без использования бальзамов, масок и несмываемых масел. Силиконы делают волосы слишком скользкими, из-за чего заготовки хуже фиксируются у корней.',
        'Полностью высушите волосы перед выходом в студию — влажные пряди нельзя заплетать в комплект.',
        'Заплетение всей головы занимает в среднем от 3 до 5 часов. Возьмите с собой удобную одежду, наушники или любимый сериал, а горячий чай и уютную атмосферу мы уже подготовили в студии.',
      ],
      image: '/images/news-checklist.jpg',
    },
    {
      id: 'autumn-promo-kzk',
      category: 'promo',
      badge: 'Акция',
      date: '7 октября 2026',
      title: 'Супер осенняя акция на октябрь-ноябрь',
      excerpt:
        'Сделай тату у KZK - получи скидку на дреды, сделай дреды у BOHO DREADS - получи скидку на тату.',
      content: [
        'Этой осенью мы объединились с тату-студией KZK Tattoo, чтобы подарить вам двойной апгрейд образа со скидкой 15%!',
        'Условия простые: после сеанса заплетения в BOHO DREADS вы получаете именной купон на скидку 15% на татуировку у мастеров KZK. И наоборот — при предъявлении купона из KZK действует скидка 15% на вплетение комплекта у нас.',
        'Акция распространяется на запись в течение октября и ноября. Количество купонов ограничено.',
      ],
      image: '/images/news-promo-kzk.jpg',
    },
    {
      id: 'lady-gaga-dreads',
      category: 'history',
      badge: 'История',
      date: '11 ноября 2025',
      title: 'Lady Gaga и ее дредастые 2013-2014 года',
      excerpt:
        'Сейчас, конечно, это редкость увидеть звезду такого масштаба на афро и с дредами, но в десятых она покоряла нас своими потрясающими локами в разном формате.',
      content: [
        'В период альбома ARTPOP в 2013–2014 годах Леди Гага регулярно выходила на красные дорожки и сцену с объемными светлыми дредами — от гладких длинных комплектов до пышных текстурных укладок.',
        'Эти выходы показали, насколько по-разному могут выглядеть дреды: в сочетании как с дерзкими стритвир-образами, так и с вечерними платьями высокой моды.',
        'Сегодня похожий эффект легких светлых локов легко повторить с помощью безопасных Д.Е. и гофро-комплектов без осветления и вреда для собственных волос.',
      ],
      image: '/images/news-gaga.jpg',
    },
  ];

  const EMPTY_FORM = {
    category: 'care',
    title: '',
    excerpt: '',
    content: '',
    image: '',
    date: '',
  };

  function normalizeArticle(raw) {
    let parsedContent = [];
    if (Array.isArray(raw.content)) {
      parsedContent = raw.content;
    } else if (Array.isArray(raw.content_json)) {
      parsedContent = raw.content_json;
    } else if (typeof raw.content_json === 'string') {
      try {
        const temp = JSON.parse(raw.content_json);
        parsedContent = Array.isArray(temp) ? temp : [String(temp)];
      } catch {
        parsedContent = raw.content_json.split('\n').filter(Boolean);
      }
    } else if (typeof raw.content === 'string') {
      parsedContent = raw.content.split('\n').filter(Boolean);
    }

    const categoryObj = CATEGORIES.find((c) => c.id === raw.category);

    return {
      id: raw.id,
      category: raw.category || 'care',
      badge: raw.badge || (categoryObj ? categoryObj.badge : 'Советы'),
      date: raw.date || raw.published_label || 'Ноябрь 2026',
      title: raw.title || '',
      excerpt: raw.excerpt || '',
      content: parsedContent,
      image: raw.image || raw.image_url || '/images/about-hero.jpg',
    };
  }

  export const NewsPage = ({ isAdmin = false, onLogout }) => {
    const [articles, setArticles] = useState(INITIAL_ARTICLES);
    const [isLoadingNews, setIsLoadingNews] = useState(true);
    const [activeCategory, setActiveCategory] = useState('all');
    const [selectedArticle, setSelectedArticle] = useState(null);

    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [formError, setFormError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [subscriberEmail, setSubscriberEmail] = useState('');
    const [subscribeStatus, setSubscribeStatus] = useState({ type: '', message: '' });
    const [isSubscribing, setIsSubscribing] = useState(false);

    const adminFormRef = useRef(null);

    const loadArticles = async () => {
      setIsLoadingNews(true);
      try {
        const response = await fetch(`${API_BASE_URL}/news`);
        if (!response.ok) {
          throw new Error('Ошибка загрузки новостей');
        }
        const data = await response.json();
        const nextArticles =
          Array.isArray(data) && data.length > 0
            ? data.map(normalizeArticle)
            : INITIAL_ARTICLES;

        setArticles(nextArticles);

        // Если пользователь перешёл по ссылке из письма (?article=...) — открываем статью
        const params = new URLSearchParams(window.location.search);
        const targetArticleId = params.get('article');
        if (targetArticleId) {
          const found = nextArticles.find(
            (item) => String(item.id) === String(targetArticleId)
          );
          if (found) {
            setSelectedArticle(found);
          }
        }
      } catch {
        setArticles(INITIAL_ARTICLES);
      } finally {
        setIsLoadingNews(false);
      }
    };

    useEffect(() => {
      loadArticles();
    }, []);

    useEffect(() => {
      if (!isAdmin && editingId !== null) {
        setEditingId(null);
        setFormData(EMPTY_FORM);
        setFormError('');
      }
    }, [isAdmin, editingId]);

    useEffect(() => {
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
          setSelectedArticle(null);
        }
      };
      if (selectedArticle) {
        window.addEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'hidden';
      }
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = '';
      };
    }, [selectedArticle]);

    const filteredArticles =
      activeCategory === 'all'
        ? articles
        : articles.filter((article) => article.category === activeCategory);

    const handleSubscribe = async (e) => {
      e.preventDefault();
      const cleanEmail = subscriberEmail.trim();

      if (!cleanEmail) {
        setSubscribeStatus({ type: 'error', message: 'Введите ваш e-mail.' });
        return;
      }

      setIsSubscribing(true);
      setSubscribeStatus({ type: '', message: '' });

      try {
        const response = await fetch(`${API_BASE_URL}/subscribers`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail }),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          setSubscribeStatus({
            type: 'error',
            message: data.error || 'Не удалось оформить подписку.',
          });
          return;
        }

        setSubscribeStatus({
          type: 'success',
          message: data.message || 'Подписка оформлена!',
        });
        setSubscriberEmail('');
      } catch {
        setSubscribeStatus({
          type: 'error',
          message: 'Не удалось связаться с сервером.',
        });
      } finally {
        setIsSubscribing(false);
      }
    };

    const handleInputChange = (e) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
      if (formError) setFormError('');
    };

    const handleImageUpload = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    };

    const handleStartEdit = (article) => {
      setEditingId(article.id);
      setFormError('');
      setFormData({
        category: article.category || 'care',
        title: article.title || '',
        excerpt: article.excerpt || '',
        content: Array.isArray(article.content) ? article.content.join('\n') : '',
        image: article.image || '',
        date: article.date || '',
      });

      setTimeout(() => {
        adminFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    };

    const handleCancelEdit = () => {
      setEditingId(null);
      setFormData(EMPTY_FORM);
      setFormError('');
    };

    const handleDeleteArticle = async (article) => {
      const confirmed = window.confirm(`Удалить публикацию «${article.title}»?`);
      if (!confirmed) return;

      const token = localStorage.getItem(ADMIN_TOKEN_KEY);
      if (!token) {
        setFormError('Сессия администратора не найдена. Войдите снова.');
        return;
      }

      setDeletingId(article.id);
      setFormError('');

      try {
        const response = await fetch(`${API_BASE_URL}/news/${article.id}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          setFormError(data.error || 'Не удалось удалить статью');
          return;
        }

        setArticles((prev) => prev.filter((item) => item.id !== article.id));
        if (editingId === article.id) {
          handleCancelEdit();
        }
        if (selectedArticle?.id === article.id) {
          setSelectedArticle(null);
        }
      } catch {
        setFormError('Ошибка соединения с сервером при удалении');
      } finally {
        setDeletingId(null);
      }
    };

    const handleSubmitArticle = async (e) => {
      e.preventDefault();

      if (!formData.title.trim() || !formData.excerpt.trim() || !formData.content.trim()) {
        setFormError('Заполните название, короткое описание и текст полной статьи.');
        return;
      }

      const token = localStorage.getItem(ADMIN_TOKEN_KEY);
      if (!token) {
        setFormError('Сессия администратора не найдена. Войдите снова.');
        return;
      }

      const categoryObj = CATEGORIES.find((c) => c.id === formData.category);
      const paragraphs = formData.content
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const publishedLabel =
        formData.date?.trim() ||
        new Date().toLocaleDateString('ru-RU', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });

      const payload = {
        category: formData.category,
        badge: categoryObj ? categoryObj.badge : 'Советы',
        title: formData.title.trim(),
        excerpt: formData.excerpt.trim(),
        content: paragraphs,
        content_json: paragraphs,
        image: formData.image.trim() || '/images/about-hero.jpg',
        image_url: formData.image.trim() || '/images/about-hero.jpg',
        date: publishedLabel,
        published_label: publishedLabel,
      };

      const isEditing = editingId !== null;
      const url = isEditing
        ? `${API_BASE_URL}/news/${editingId}`
        : `${API_BASE_URL}/news`;
      const method = isEditing ? 'PUT' : 'POST';

      setIsSubmitting(true);
      setFormError('');

      try {
        const response = await fetch(url, {
          method,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          setFormError(
            data.error ||
              (isEditing
                ? 'Не удалось сохранить изменения'
                : 'Не удалось опубликовать статью')
          );
          return;
        }

        const savedArticle = normalizeArticle(
          data.article || data || { ...payload, id: editingId || `article-${Date.now()}` }
        );

        if (isEditing) {
          setArticles((prev) =>
            prev.map((item) => (item.id === editingId ? savedArticle : item))
          );
          setEditingId(null);
        } else {
          setArticles((prev) => [savedArticle, ...prev]);
          setActiveCategory('all');
        }

        setFormData(EMPTY_FORM);
      } catch {
        setFormError('Ошибка соединения с сервером при сохранении');
      } finally {
        setIsSubmitting(false);
      }
    };

    return (
      <section className="news-page" id="news-page">
        <div className="container news-page__container">
          <header className="news-page__header">
            <h1 className="news-page__title">НОВОСТИ BOHO DREADS</h1>
            <span className="news-page__underline" aria-hidden="true" />
            <p className="news-page__subtitle">
              Погрузитесь в дредлок-культуру: секреты ухода, интересные факты и эксклюзивные скидки студии.
            </p>
          </header>

          <div className="news-filters news-page__filters" role="tablist" aria-label="Категории публикаций">
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`news-filters__btn ${
                    isActive ? 'news-filters__btn--active' : ''
                  }`}
                  onClick={() => setActiveCategory(category.id)}
                >
                  {category.label}
                </button>
              );
            })}
          </div>

          {isLoadingNews ? (
            <p className="news-page__empty">Загружаем публикации...</p>
          ) : filteredArticles.length > 0 ? (
            <div className="news-grid">
              {filteredArticles.map((article) => (
                <article key={article.id} className="news-card">
                  <div className="news-card__media">
                    <span className="news-card__badge">{article.badge}</span>
                    <img
                      src={article.image}
                      alt={article.title}
                      className="news-card__image"
                      loading="lazy"
                    />
                  </div>

                  <div className="news-card__body">
                    <div className="news-card__date-row">
                      <svg
                        className="news-card__calendar-icon"
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      <time className="news-card__date">{article.date}</time>
                    </div>

                    <h2 className="news-card__title">{article.title}</h2>
                    <p className="news-card__excerpt">{article.excerpt}</p>

                    <div className="news-card__footer">
                      <button
                        type="button"
                        className="news-card__read-btn"
                        onClick={() => setSelectedArticle(article)}
                      >
                        <span>Читать полностью</span>
                        <span className="news-card__arrow" aria-hidden="true">→</span>
                      </button>

                      {isAdmin && (
                        <div className="news-card__admin-actions">
                          <button
                            type="button"
                            className="news-card__edit-btn"
                            onClick={() => handleStartEdit(article)}
                          >
                            Редактировать
                          </button>
                          <button
                            type="button"
                            className="news-card__delete-btn"
                            disabled={deletingId === article.id}
                            onClick={() => handleDeleteArticle(article)}
                          >
                            {deletingId === article.id ? 'Удаляем...' : 'Удалить'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="news-page__empty">В этой категории пока нет публикаций.</p>
          )}

          {isAdmin && (
            <div className="news-admin news-page__admin" ref={adminFormRef}>
              <form className="article-form news-admin__form" onSubmit={handleSubmitArticle}>
                <div className="article-form__header">
                  <h2 className="article-form__title">
                    {editingId !== null ? 'Редактирование публикации' : 'Новая публикация'}
                  </h2>
                </div>

                {formError && <p className="article-form__error">{formError}</p>}

                <div className="article-form__grid">
                  <div className="article-form__field">
                    <label className="article-form__label" htmlFor="article-category">
                      Рубрика
                    </label>
                    <select
                      id="article-category"
                      name="category"
                      className="article-form__input"
                      value={formData.category}
                      onChange={handleInputChange}
                    >
                      <option value="care">Уход и советы</option>
                      <option value="history">История дредов</option>
                      <option value="promo">Акции и скидки</option>
                    </select>
                  </div>

                  <div className="article-form__field">
                    <label className="article-form__label" htmlFor="article-title">
                      Название статьи *
                    </label>
                    <input
                      id="article-title"
                      name="title"
                      type="text"
                      className="article-form__input"
                      placeholder="Например: Как подготовить волосы к заплетению"
                      value={formData.title}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="article-form__field article-form__field--full">
                    <label className="article-form__label" htmlFor="article-image-url">
                      Картинка (загрузите файл с ПК или вставьте путь/ссылку)
                    </label>
                    <div className="article-form__image-inputs">
                      <label className="article-form__file-btn">
                        <span>Выбрать картинку</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="article-form__file-hidden"
                          onChange={handleImageUpload}
                        />
                      </label>
                      <input
                        id="article-image-url"
                        name="image"
                        type="text"
                        className="article-form__input"
                        placeholder="/images/my-photo.jpg или https://..."
                        value={formData.image}
                        onChange={handleInputChange}
                      />
                    </div>
                    {formData.image && (
                      <div className="article-form__preview">
                        <img
                          src={formData.image}
                          alt="Предпросмотр обложки"
                          className="article-form__preview-img"
                        />
                      </div>
                    )}
                  </div>

                  <div className="article-form__field article-form__field--full">
                    <label className="article-form__label" htmlFor="article-excerpt">
                      Короткое описание (для карточки) *
                    </label>
                    <textarea
                      id="article-excerpt"
                      name="excerpt"
                      rows="2"
                      className="article-form__textarea"
                      placeholder="Краткий анонс в 1–2 предложения..."
                      value={formData.excerpt}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="article-form__field article-form__field--full">
                    <label className="article-form__label" htmlFor="article-content">
                      Полная статья (каждый абзац с новой строки) *
                    </label>
                    <textarea
                      id="article-content"
                      name="content"
                      rows="6"
                      className="article-form__textarea"
                      placeholder="Напишите полный текст публикации..."
                      value={formData.content}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="article-form__actions">
                  <button
                    type="submit"
                    className="article-form__submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting
                      ? 'Сохраняем...'
                      : editingId !== null
                        ? 'Сохранить изменения'
                        : 'Опубликовать статью'}
                  </button>

                  {editingId !== null && (
                    <button
                      type="button"
                      className="article-form__cancel"
                      onClick={handleCancelEdit}
                    >
                      Отменить редактирование
                    </button>
                  )}

                  {onLogout && (
                    <button
                      type="button"
                      className="article-form__cancel"
                      onClick={onLogout}
                    >
                      Выйти
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}

          <section className="news-newsletter" aria-labelledby="newsletter-title">
            <div className="news-newsletter__card">
              <div className="news-newsletter__icon" aria-hidden="true">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </div>

              <h2 id="newsletter-title" className="news-newsletter__title">
                Будьте в курсе акций и секретных скидок!
              </h2>

              <p className="news-newsletter__subtitle">
                Подпишитесь на нашу закрытую рассылку: присылаем спецпредложения, анонсы новых комплектов и гайды по уходу не чаще 2 раз в месяц.
              </p>

              <form className="news-newsletter__form" onSubmit={handleSubscribe} noValidate>
                <input
                  type="email"
                  className="news-newsletter__input"
                  placeholder="example@example.com"
                  value={subscriberEmail}
                  onChange={(e) => {
                    setSubscriberEmail(e.target.value);
                    if (subscribeStatus.message) {
                      setSubscribeStatus({ type: '', message: '' });
                    }
                  }}
                  autoComplete="email"
                  aria-label="Электронная почта"
                />
                <button
                  type="submit"
                  className="news-newsletter__btn"
                  disabled={isSubscribing}
                >
                  {isSubscribing ? 'Отправка...' : 'Подписаться'}
                </button>
              </form>

              {subscribeStatus.message && (
                <p
                  className={`news-newsletter__status news-newsletter__status--${subscribeStatus.type}`}
                  role="status"
                >
                  {subscribeStatus.message}
                </p>
              )}
            </div>
          </section>
        </div>

        {selectedArticle && (
          <div
            className="article-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-article-title"
            onClick={() => setSelectedArticle(null)}
          >
            <div
              className="article-modal__dialog"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="article-modal__close"
                aria-label="Закрыть статью"
                onClick={() => setSelectedArticle(null)}
              >
                ✕
              </button>

              <div className="article-modal__media">
                <img
                  src={selectedArticle.image}
                  alt={selectedArticle.title}
                  className="article-modal__image"
                />
              </div>

              <div className="article-modal__content">
                <div className="article-modal__meta">
                  <span className="article-modal__badge">
                    {selectedArticle.badge}
                  </span>
                  <span className="article-modal__date">{selectedArticle.date}</span>
                </div>

                <h2 id="modal-article-title" className="article-modal__title">
                  {selectedArticle.title}
                </h2>

                <div className="article-modal__text">
                  {selectedArticle.content.map((paragraph, idx) => (
                    <p key={idx} className="article-modal__paragraph">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    );
  };