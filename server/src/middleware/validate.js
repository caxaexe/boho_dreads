const VALID_CATEGORIES = ['care', 'history', 'promo'];

export function validateArticlePayload(req, res, next) {
  const { category, title, excerpt, content } = req.body || {};

  if (!category || !VALID_CATEGORIES.includes(String(category))) {
    return res.status(400).json({ error: 'Некорректная рубрика статьи' });
  }

  if (!title || String(title).trim().length < 2) {
    return res.status(400).json({ error: 'Укажите название статьи' });
  }

  if (!excerpt || String(excerpt).trim().length < 5) {
    return res.status(400).json({ error: 'Укажите короткое описание статьи' });
  }

  const hasContent = Array.isArray(content)
    ? content.some((item) => String(item).trim().length > 0)
    : String(content || '').trim().length > 0;

  if (!hasContent) {
    return res.status(400).json({ error: 'Добавьте текст полной статьи' });
  }

  return next();
}