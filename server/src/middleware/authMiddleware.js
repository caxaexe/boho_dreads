import jwt from 'jsonwebtoken';

export function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';

  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Требуется авторизация администратора' });
  }

  const token = authHeader.slice(7).trim();
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    console.error('JWT_SECRET is not defined in .env');
    return res.status(500).json({ error: 'Ошибка конфигурации сервера' });
  }

  try {
    const payload = jwt.verify(token, secret);
    req.admin = payload;
    return next();
  } catch {
    return res.status(401).json({ error: 'Недействительный или истёкший токен' });
  }
}