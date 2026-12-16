import nodemailer from 'nodemailer';
import pool from '../config/db.js';
import { logger } from '../utils/logger.js';

function createMailTransport() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true' || Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildOrderEmailHtml({
  orderId,
  customerName,
  phone,
  email,
  confirmText,
  deliveryText,
  comment,
  items,
  totalAmount,
  confirmMethod,
}) {
  const safeName = escapeHtml(customerName);
  const safePhone = escapeHtml(phone);
  const safeEmail = escapeHtml(email);
  const safeConfirm = escapeHtml(confirmText);
  const safeDelivery = escapeHtml(deliveryText);
  const safeComment = escapeHtml(comment);

  const actionHref =
    confirmMethod === 'email'
      ? `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(
          `Подтверждение заказа №${orderId} — Boho Dreads`
        )}`
      : `tel:${phone.replace(/[^\d+]/g, '')}`;

  const actionLabel =
    confirmMethod === 'email' ? 'Написать покупателю' : 'Позвонить покупателю';

  const itemsRows = items
    .map(
      (item) => `
      <tr>
        <td style="padding: 10px 0; border-bottom: 1px solid #262626; color: #FFFFFF; font-size: 14px; line-height: 1.4;">
          ${escapeHtml(item.title)}
          <div style="color: #9E9E9E; font-size: 12px; margin-top: 2px;">
            ${item.quantity} шт. × ${item.price} mdl
          </div>
        </td>
        <td align="right" valign="top" style="padding: 10px 0; border-bottom: 1px solid #262626; color: #FF7A00; font-size: 14px; font-weight: 700; white-space: nowrap;">
          ${item.quantity * item.price} mdl
        </td>
      </tr>`
    )
    .join('');

  const commentRow = safeComment
    ? `
      <tr>
        <td valign="top" style="padding: 6px 0; color: #9E9E9E; font-size: 14px; width: 140px;">Комментарий:</td>
        <td style="padding: 6px 0; color: #E5E5E5; font-size: 14px; line-height: 1.45;">${safeComment}</td>
      </tr>`
    : '';

  return `
  <div style="margin: 0; padding: 28px 14px; background-color: #FFFFFF; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 560px; background-color: #141414; border-radius: 18px; overflow: hidden;">
            <tr>
              <td style="padding: 32px;">
                <div style="color: #FF7A00; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 10px;">
                  BOHO DREADS • НОВЫЙ ЗАКАЗ
                </div>

                <h1 style="margin: 0 0 8px 0; color: #FFFFFF; font-size: 26px; font-weight: 800; line-height: 1.25;">
                  Заказ №${orderId}
                </h1>

                <div style="color: #FF7A00; font-size: 18px; font-weight: 700; margin-bottom: 22px;">
                  ${safeName} • ${totalAmount} mdl
                </div>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #1C1C1C; border-radius: 12px; padding: 14px 16px; margin-bottom: 22px;">
                  <tr>
                    <td style="padding: 6px 0; color: #9E9E9E; font-size: 14px; width: 140px;">Телефон:</td>
                    <td style="padding: 6px 0; color: #FFFFFF; font-size: 14px; font-weight: 600;">${safePhone}</td>
                  </tr>
                  <tr>
                    <td style="padding: 6px 0; color: #9E9E9E; font-size: 14px;">Email:</td>
                    <td style="padding: 6px 0; color: #FFFFFF; font-size: 14px; font-weight: 600;">${safeEmail}</td>
                  </tr>
                  <tr>
                    <td style="padding: 6px 0; color: #9E9E9E; font-size: 14px;">Подтверждение:</td>
                    <td style="padding: 6px 0; color: #FF7A00; font-size: 14px; font-weight: 600;">${safeConfirm}</td>
                  </tr>
                  <tr>
                    <td valign="top" style="padding: 6px 0; color: #9E9E9E; font-size: 14px;">Получение:</td>
                    <td style="padding: 6px 0; color: #FFFFFF; font-size: 14px; line-height: 1.4;">${safeDelivery}</td>
                  </tr>
                  ${commentRow}
                </table>

                <div style="color: #FF7A00; font-size: 12px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 8px;">
                  Товары в заказе
                </div>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom: 8px;">
                  ${itemsRows}
                  <tr>
                    <td style="padding-top: 14px; color: #FFFFFF; font-size: 16px; font-weight: 700;">
                      Итого к оплате
                    </td>
                    <td align="right" style="padding-top: 14px; color: #FF7A00; font-size: 20px; font-weight: 800;">
                      ${totalAmount} mdl
                    </td>
                  </tr>
                </table>

                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top: 24px;">
                  <tr>
                    <td style="border-radius: 12px; background-color: #FF7A00;">
                      <a href="${actionHref}" style="display: inline-block; padding: 14px 26px; color: #141414; font-size: 15px; font-weight: 700; text-decoration: none; border-radius: 12px;">
                        ${actionLabel}
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </div>
  `;
}

export async function createOrder(req, res) {
  const {
    customerName,
    phone,
    email,
    confirmMethod,
    deliveryType,
    address,
    comment,
    items,
  } = req.body || {};

  if (!String(customerName || '').trim() || !String(phone || '').trim() || !String(email || '').trim()) {
    return res.status(400).json({ error: 'Укажите имя, телефон и email.' });
  }

  if (deliveryType === 'delivery' && !String(address || '').trim()) {
    return res.status(400).json({ error: 'Укажите адрес доставки.' });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Корзина пуста.' });
  }

  const normalizedItems = items.map((item) => ({
    productId: item.id != null ? String(item.id) : null,
    title: String(item.title || 'Товар').trim(),
    price: Number(item.price) || 0,
    quantity: Math.max(1, Number(item.quantity) || 1),
    image: item.image ? String(item.image) : null,
  }));

  const totalAmount = normalizedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const cleanName = String(customerName).trim();
  const cleanPhone = String(phone).trim();
  const cleanEmail = String(email).trim();
  const cleanConfirmMethod = confirmMethod === 'email' ? 'email' : 'call';
  const cleanDeliveryType = deliveryType === 'pickup' ? 'pickup' : 'delivery';
  const cleanAddress =
    cleanDeliveryType === 'pickup' ? 'Самовывоз из студии' : String(address || '').trim();
  const cleanComment = comment ? String(comment).trim() : '';

  const connection = await pool.getConnection();
  let orderId;

  try {
    await connection.beginTransaction();

    const [orderRes] = await connection.query(
      `INSERT INTO orders
        (customer_name, phone, email, confirm_method, delivery_type, address, comment, total_amount)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        cleanName,
        cleanPhone,
        cleanEmail,
        cleanConfirmMethod,
        cleanDeliveryType,
        cleanAddress,
        cleanComment || null,
        totalAmount,
      ]
    );

    orderId = orderRes.insertId;

    for (const item of normalizedItems) {
      await connection.query(
        `INSERT INTO order_items (order_id, product_id, title, price, quantity, image)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [orderId, item.productId, item.title, item.price, item.quantity, item.image]
      );
    }

    await connection.commit();
  } catch (err) {
    await connection.rollback();
    logger.apiError('Не удалось сохранить заказ в MySQL', {
      customerEmail: cleanEmail,
      error: err,
    });
    return res.status(500).json({ error: 'Не удалось сохранить заказ в базе.' });
  } finally {
    connection.release();
  }

  const kimEmail = process.env.KIM_WORK_EMAIL;
  const transporter = createMailTransport();

  const itemsText = normalizedItems
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.title} — ${item.quantity} шт. × ${item.price} mdl = ${
          item.quantity * item.price
        } mdl`
    )
    .join('\n');

  const confirmText =
    cleanConfirmMethod === 'email'
      ? 'Письменное подтверждение на почту от Ким'
      : 'Звонок для подтверждения';

  const deliveryText =
    cleanDeliveryType === 'pickup'
      ? 'Самовывоз из студии'
      : `Доставка: ${cleanAddress}`;

  const mailBody = [
    `Поступил новый заказ №${orderId} в DREAD SHOP`,
    '',
    `Покупатель: ${cleanName}`,
    `Телефон: ${cleanPhone}`,
    `Email покупателя: ${cleanEmail}`,
    `Способ подтверждения: ${confirmText}`,
    `Получение / адрес: ${deliveryText}`,
    cleanComment ? `Комментарий: ${cleanComment}` : '',
    '',
    'Товары:',
    itemsText,
    '',
    `Итого к оплате: ${totalAmount} mdl`,
  ]
    .filter(Boolean)
    .join('\n');

  const mailHtml = buildOrderEmailHtml({
    orderId,
    customerName: cleanName,
    phone: cleanPhone,
    email: cleanEmail,
    confirmText,
    deliveryText,
    comment: cleanComment,
    items: normalizedItems,
    totalAmount,
    confirmMethod: cleanConfirmMethod,
  });

  if (transporter && kimEmail) {
    try {
      await transporter.sendMail({
        from: process.env.MAIL_FROM || `"Boho Dreads Shop" <${process.env.SMTP_USER}>`,
        to: kimEmail,
        replyTo: cleanEmail,
        subject: `Новый заказ №${orderId} — ${cleanName} (${totalAmount} mdl)`,
        text: mailBody,
        html: mailHtml,
      });

      logger.mailInfo(`Письмо о заказе #${orderId} отправлено Ким`, {
        to: kimEmail,
        totalAmount,
      });
    } catch (mailErr) {
      logger.mailError(`Ошибка отправки письма о заказе #${orderId}`, {
        to: kimEmail,
        error: mailErr,
      });
      return res.status(201).json({
        id: orderId,
        mailSent: false,
        warning: 'Заказ сохранён, но письмо на почту не отправилось. Проверьте SMTP-настройки.',
      });
    }
  } else {
    logger.warn('MAIL', `Письмо о заказе #${orderId} не отправлено: не настроен SMTP или KIM_WORK_EMAIL`, {
      hasTransporter: Boolean(transporter),
      hasKimEmail: Boolean(kimEmail),
    });
  }

  return res.status(201).json({
    id: orderId,
    mailSent: Boolean(transporter && kimEmail),
    totalAmount,
  });
}

export async function getOrders(req, res) {
  try {
    const [orders] = await pool.query(
      `SELECT id, customer_name, phone, email, confirm_method, delivery_type, address, comment, total_amount, status, created_at
       FROM orders
       ORDER BY created_at DESC
       LIMIT 100`
    );

    if (orders.length === 0) {
      return res.json([]);
    }

    const orderIds = orders.map((o) => o.id);
    const [items] = await pool.query(
      `SELECT id, order_id, product_id, title, price, quantity, image
       FROM order_items
       WHERE order_id IN (?)`,
      [orderIds]
    );

    const itemsByOrder = new Map();
    for (const item of items) {
      if (!itemsByOrder.has(item.order_id)) {
        itemsByOrder.set(item.order_id, []);
      }
      itemsByOrder.get(item.order_id).push(item);
    }

    const result = orders.map((order) => ({
      ...order,
      items: itemsByOrder.get(order.id) || [],
    }));

    return res.json(result);
  } catch (err) {
    logger.apiError('Ошибка загрузки списка заказов для админки', { error: err });
    return res.status(500).json({ error: 'Не удалось загрузить заказы.' });
  }
}

const ALLOWED_STATUSES = new Set(['new', 'confirmed', 'completed', 'cancelled']);

export async function updateOrderStatus(req, res) {
  const orderId = Number(req.params.id);
  const { status } = req.body || {};

  if (!orderId || !ALLOWED_STATUSES.has(status)) {
    return res.status(400).json({ error: 'Некорректный ID заказа или статус.' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, orderId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Заказ не найден.' });
    }

    return res.json({ id: orderId, status });
  } catch (err) {
    logger.apiError(`Ошибка обновления статуса заказа #${orderId}`, { error: err });
    return res.status(500).json({ error: 'Не удалось обновить статус заказа.' });
  }
}
