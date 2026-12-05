import nodemailer from 'nodemailer';
import pool from '../config/db.js';

function createMailTransport() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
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

  const connection = await pool.getConnection();
  let orderId;

  try {
    await connection.beginTransaction();

    const [orderRes] = await connection.query(
      `INSERT INTO orders
        (customer_name, phone, email, confirm_method, delivery_type, address, comment, total_amount)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(customerName).trim(),
        String(phone).trim(),
        String(email).trim(),
        confirmMethod === 'email' ? 'email' : 'call',
        deliveryType === 'pickup' ? 'pickup' : 'delivery',
        deliveryType === 'pickup' ? 'Самовывоз из студии' : String(address || '').trim(),
        comment ? String(comment).trim() : null,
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
    console.error('Ошибка сохранения заказа:', err);
    return res.status(500).json({ error: 'Не удалось сохранить заказ в базе.' });
  } finally {
    connection.release();
  }

  // Отправка письма на рабочую почту Ким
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
    confirmMethod === 'email'
      ? 'Письменное подтверждение на почту от Ким'
      : 'Звонок для подтверждения';

  const deliveryText =
    deliveryType === 'pickup'
      ? 'Самовывоз из студии'
      : `Доставка: ${String(address || '').trim()}`;

  const mailBody = [
    `Поступил новый заказ №${orderId} в DREAD SHOP`,
    '',
    `Покупатель: ${String(customerName).trim()}`,
    `Телефон: ${String(phone).trim()}`,
    `Email покупателя: ${String(email).trim()}`,
    `Способ подтверждения: ${confirmText}`,
    `Получение / адрес: ${deliveryText}`,
    comment ? `Комментарий: ${String(comment).trim()}` : '',
    '',
    'Товары:',
    itemsText,
    '',
    `Итого к оплате: ${totalAmount} mdl`,
  ]
    .filter(Boolean)
    .join('\n');

  if (transporter && kimEmail) {
    try {
      await transporter.sendMail({
        from: `"Boho Dreads Shop" <${process.env.SMTP_USER}>`,
        to: kimEmail,
        replyTo: String(email).trim(),
        subject: `Новый заказ №${orderId} — ${String(customerName).trim()} (${totalAmount} mdl)`,
        text: mailBody,
      });
    } catch (mailErr) {
      console.error('Ошибка отправки письма Ким:', mailErr);
      // Заказ уже сохранён в БД, поэтому возвращаем 201 с предупреждением о почте
      return res.status(201).json({
        id: orderId,
        mailSent: false,
        warning: 'Заказ сохранён, но письмо на почту не отправилось. Проверьте SMTP-настройки.',
      });
    }
  }

  return res.status(201).json({
    id: orderId,
    mailSent: Boolean(transporter && kimEmail),
    totalAmount,
  });
}