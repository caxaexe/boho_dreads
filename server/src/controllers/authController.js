import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import { logger } from '../utils/logger.js';

export async function loginAdmin(req, res) {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ error: 'Введите логин и пароль' });
  }

  const cleanUsername = String(username).trim();

  try {
    const [rows] = await pool.query(
      'SELECT id, username, password_hash FROM admins WHERE username = ? LIMIT 1',
      [cleanUsername]
    );

    const admin = rows[0];
    if (!admin) {
      logger.authFail('Неудачная попытка входа в админку (логин не найден)', {
        username: cleanUsername,
        ip: req.ip,
      });
      return res.status(401).json({ error: 'Неверный логин или пароль' });
    }

    const isPasswordValid = await bcrypt.compare(
      String(password),
      admin.password_hash
    );

    if (!isPasswordValid) {
      logger.authFail('Неудачная попытка входа в админку (неверный пароль)', {
        username: cleanUsername,
        ip: req.ip,
      });
      return res.status(401).json({ error: 'Неверный логин или пароль' });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      logger.apiError('JWT_SECRET не задан в .env');
      return res.status(500).json({ error: 'Ошибка конфигурации сервера' });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username, role: 'admin' },
      secret,
      { expiresIn: '12h' }
    );

    logger.authSuccess('Успешный вход в админку', {
      username: admin.username,
      ip: req.ip,
    });

    return res.json({
      token,
      admin: {
        id: admin.id,
        username: admin.username,
      },
    });
  } catch (err) {
    logger.apiError('Ошибка сервера при авторизации администратора', {
      username: cleanUsername,
      ip: req.ip,
      error: err,
    });
    return res.status(500).json({ error: 'Ошибка сервера при авторизации' });
  }
}
