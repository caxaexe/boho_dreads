import pool from '../config/db.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function subscribeEmail(req, res) {
  const rawEmail = String(req.body?.email || '').trim().toLowerCase();

  if (!rawEmail || !EMAIL_REGEX.test(rawEmail)) {
    return res.status(400).json({ error: 'Введите корректный адрес электронной почты' });
  }

  try {
    await pool.query(
      'INSERT IGNORE INTO subscribers (email) VALUES (?)',
      [rawEmail]
    );

    return res.status(201).json({
      subscribed: true,
      message: 'Вы подписались на уведомления о новых статьях и акциях!',
    });
  } catch (err) {
    console.error('Error subscribing email:', err);
    return res.status(500).json({ error: 'Ошибка сервера при оформлении подписки' });
  }
}