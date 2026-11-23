import pool from '../config/db.js';
import { sendNewArticleNotifications } from '../services/mailer.js';

const CATEGORY_BADGES = {
  care: 'Советы',
  history: 'История',
  promo: 'Акция',
};

export async function getNews(_req, res) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM articles ORDER BY id DESC'
    );

    const formatted = rows.map((row) => ({
      id: row.id,
      category: row.category,
      badge: row.badge,
      title: row.title,
      excerpt: row.excerpt,
      content: parseContentToArray(row.content_json),
      image: row.image_url,
      date: row.published_label,
    }));

    return res.json(formatted);
  } catch (err) {
    console.error('Error fetching news:', err);
    return res.status(500).json({ error: 'Ошибка сервера при загрузке новостей' });
  }
}

function parseContentToArray(raw) {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
    }
    return raw
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  }
  return [];
}

export async function createArticle(req, res) {
  const {
    category,
    badge,
    title,
    excerpt,
    content,
    content_json,
    image,
    image_url,
    date,
    published_label,
  } = req.body || {};

  const paragraphs = parseContentToArray(content ?? content_json);
  const resolvedBadge = badge || CATEGORY_BADGES[category] || 'Советы';
  const resolvedImage =
    String(image_url ?? image ?? '').trim() || '/images/about-hero.jpg';
  const resolvedLabel =
    String(published_label ?? date ?? '').trim() ||
    new Date().toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  let createdArticle;

  try {
    const [result] = await pool.query(
      `INSERT INTO articles (
         category,
         badge,
         title,
         excerpt,
         content_json,
         image_url,
         published_label
       ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        category,
        resolvedBadge,
        String(title).trim(),
        String(excerpt).trim(),
        JSON.stringify(paragraphs),
        resolvedImage,
        resolvedLabel,
      ]
    );

    createdArticle = {
      id: result.insertId,
      category,
      badge: resolvedBadge,
      title: String(title).trim(),
      excerpt: String(excerpt).trim(),
      content: paragraphs,
      image: resolvedImage,
      date: resolvedLabel,
    };
  } catch (err) {
    console.error('Error creating article:', err);
    return res.status(500).json({ error: 'Ошибка сервера при создании статьи' });
  }

  try {
    const [subscribers] = await pool.query('SELECT email FROM subscribers');
    await sendNewArticleNotifications(subscribers, createdArticle);
  } catch (mailErr) {
    console.error('Error sending article notifications:', mailErr);
  }

  return res.status(201).json(createdArticle);
}

export async function updateArticle(req, res) {
  const { id } = req.params;
  const {
    category,
    badge,
    title,
    excerpt,
    content,
    content_json,
    image,
    image_url,
    date,
    published_label,
  } = req.body || {};

  const paragraphs = parseContentToArray(content ?? content_json);
  const resolvedBadge = badge || CATEGORY_BADGES[category] || 'Советы';
  const resolvedImage =
    String(image_url ?? image ?? '').trim() || '/images/about-hero.jpg';
  const resolvedLabel =
    String(published_label ?? date ?? '').trim() || 'Ноябрь 2026';

  try {
    const [result] = await pool.query(
      `UPDATE articles
       SET category = ?,
           badge = ?,
           title = ?,
           excerpt = ?,
           content_json = ?,
           image_url = ?,
           published_label = ?
       WHERE id = ?`,
      [
        category,
        resolvedBadge,
        String(title).trim(),
        String(excerpt).trim(),
        JSON.stringify(paragraphs),
        resolvedImage,
        resolvedLabel,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Статья не найдена' });
    }

    return res.json({
      id,
      category,
      badge: resolvedBadge,
      title: String(title).trim(),
      excerpt: String(excerpt).trim(),
      content: paragraphs,
      image: resolvedImage,
      date: resolvedLabel,
    });
  } catch (err) {
    console.error('Error updating article:', err);
    return res.status(500).json({ error: 'Ошибка сервера при обновлении статьи' });
  }
}

export async function deleteArticle(req, res) {
  const { id } = req.params;

  try {
    const [result] = await pool.query('DELETE FROM articles WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Статья не найдена' });
    }

    return res.json({ deleted: true, id });
  } catch (err) {
    console.error('Error deleting article:', err);
    return res.status(500).json({ error: 'Ошибка сервера при удалении статьи' });
  }
}