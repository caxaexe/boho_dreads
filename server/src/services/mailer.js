import nodemailer from 'nodemailer';

function createTransport() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&')
    .replaceAll('<', '<')
    .replaceAll('>', '>')
    .replaceAll('"', '"');
}

export async function sendNewArticleNotifications(subscribers, article) {
  if (!Array.isArray(subscribers) || subscribers.length === 0) {
    return;
  }

  const transporter = createTransport();
  if (!transporter) {
    console.warn('SMTP не настроен в .env — уведомления подписчикам пропущены');
    return;
  }

  const baseUrl = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, '');
  const articleUrl = `${baseUrl}/?page=news&article=${encodeURIComponent(article.id)}`;

  const safeTitle = escapeHtml(article.title);
  const safeExcerpt = escapeHtml(article.excerpt);
  const safeBadge = escapeHtml(article.badge || 'Новости');
  const fromAddress = process.env.MAIL_FROM || process.env.SMTP_USER;

  const subject = `Boho Dreads делится новой статьей: ${article.title}`;

  const text = [
    'Boho Dreads делится новой статьей',
    '',
    `Название: ${article.title}`,
    `Короткое описание: ${article.excerpt}`,
    '',
    `Читать статью: ${articleUrl}`,
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; background-color: #1A1A1A; color: #F5F5F5; padding: 28px; border-radius: 14px; max-width: 560px; margin: 0 auto;">
      <p style="margin: 0 0 8px; color: #FF7A00; font-size: 13px; font-weight: 700; text-transform: uppercase;">
        ${safeBadge}
      </p>
      <h2 style="margin: 0 0 14px; color: #FFFFFF; font-size: 22px; line-height: 1.3;">
        Boho Dreads делится новой статьей
      </h2>
      <h3 style="margin: 0 0 12px; color: #FF7A00; font-size: 18px; line-height: 1.35;">
        ${safeTitle}
      </h3>
      <p style="margin: 0 0 22px; color: #D4D4D4; font-size: 15px; line-height: 1.55;">
        ${safeExcerpt}
      </p>
      <a
        href="${articleUrl}"
        style="display: inline-block; background-color: #FF7A00; color: #141414; text-decoration: none; font-weight: 700; font-size: 15px; padding: 12px 22px; border-radius: 10px;"
      >
        Читать статью
      </a>
    </div>
  `;

  for (const sub of subscribers) {
    try {
      await transporter.sendMail({
        from: fromAddress,
        to: sub.email,
        subject,
        text,
        html,
      });
    } catch (err) {
      console.error(`Ошибка отправки письма на ${sub.email}:`, err.message);
    }
  }
}