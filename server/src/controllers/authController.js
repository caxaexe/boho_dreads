import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

export async function loginAdmin(req, res) {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ error: 'Введите логин и пароль' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT id, username, password_hash FROM admins WHERE username = ? LIMIT 1',
      [String(username).trim()]
    );

    const admin = rows[0];
    if (!admin) {
      return res.status(401).json({ error: 'Неверный логин или пароль' });
    }

    const isPasswordValid = await bcrypt.compare(
      String(password),
      admin.password_hash
    );

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Неверный логин или пароль' });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error('JWT_SECRET is not defined in .env');
      return res.status(500).json({ error: 'Ошибка конфигурации сервера' });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username, role: 'admin' },
      secret,
      { expiresIn: '12h' }
    );

    return res.json({
      token,
      admin: {
        id: admin.id,
        username: admin.username,
      },
    });
  } catch (err) {
    console.error('Ошибка входа администратора:', err);
    return res.status(500).json({ error: 'Ошибка сервера при авторизации' });
  }
}