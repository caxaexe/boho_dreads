import pool from '../config/db.js';

function isConnectionResetError(err) {
  const code = err?.code || err?.errno;
  return (
    code === 'ECONNRESET' ||
    code === -4077 ||
    code === 'PROTOCOL_CONNECTION_LOST' ||
    code === 'EPIPE'
  );
}

async function safeRollback(connection) {
  if (!connection) return;
  try {
    await connection.rollback();
  } catch {
    // Соединение уже могло разорваться — игнорируем, чтобы не уронить процесс
  }
}

function safeRelease(connection, isBroken = false) {
  if (!connection) return;
  try {
    if (isBroken && typeof connection.destroy === 'function') {
      connection.destroy();
    } else {
      connection.release();
    }
  } catch {
    // Игнорируем ошибку освобождения соединения
  }
}

function attachVariantsToProducts(products, variants) {
  const map = new Map();
  for (const product of products) {
    map.set(product.id, {
      id: product.id,
      title: product.title,
      category: product.category,
      description: product.description,
      priceText: product.price_text,
      basePrice: Number(product.base_price) || 0,
      image: product.image || '',
      variants: [],
    });
  }

  for (const variant of variants) {
    const target = map.get(variant.product_id);
    if (target) {
      target.variants.push({
        id: variant.id,
        name: variant.name,
        price: Number(variant.price) || 0,
        image: variant.image || target.image || '',
      });
    }
  }

  return Array.from(map.values());
}

export async function getProducts(req, res) {
  try {
    const { category } = req.query;
    const params = [];
    let sql =
      'SELECT id, title, category, description, price_text, base_price, image FROM products';

    if (category && category !== 'all') {
      sql += ' WHERE category = ?';
      params.push(String(category).trim());
    }

    sql += ' ORDER BY id DESC';

    const [products] = await pool.query(sql, params);
    if (products.length === 0) {
      return res.json([]);
    }

    const ids = products.map((p) => p.id);
    const [variants] = await pool.query(
      'SELECT id, product_id, name, price, image FROM product_variants WHERE product_id IN (?) ORDER BY sort_order ASC, id ASC',
      [ids]
    );

    return res.json(attachVariantsToProducts(products, variants));
  } catch (err) {
    console.error('Ошибка получения товаров:', err);
    return res.status(500).json({ error: 'Ошибка сервера при загрузке товаров' });
  }
}

export async function createProduct(req, res) {
  const { title, category, description, priceText, basePrice, image, variants } =
    req.body || {};

  if (!String(title || '').trim() || !String(priceText || '').trim()) {
    return res.status(400).json({ error: 'Укажите название и цену товара' });
  }

  const cleanVariants = Array.isArray(variants) ? variants : [];
  const numericBase =
    Number(basePrice) ||
    (cleanVariants.length > 0
      ? Math.min(...cleanVariants.map((v) => Number(v.price) || 0).filter((n) => n > 0))
      : Number(String(priceText).match(/\d+/)?.[0]) || 0);

  for (let attempt = 0; attempt < 2; attempt++) {
    let connection;
    let broken = false;
    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();

      const [result] = await connection.query(
        `INSERT INTO products (title, category, description, price_text, base_price, image)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          String(title).trim(),
          String(category || 'Бусины').trim(),
          String(description || '').trim(),
          String(priceText).trim(),
          numericBase,
          image ? String(image).trim() : null,
        ]
      );

      const productId = result.insertId;
      const insertedVariants = [];

      for (let i = 0; i < cleanVariants.length; i++) {
        const v = cleanVariants[i];
        const vName = String(v.name || `Вариант ${i + 1}`).trim();
        const vPrice = Number(v.price) || 0;
        const vImage = v.image ? String(v.image).trim() : image ? String(image).trim() : null;

        const [vRes] = await connection.query(
          `INSERT INTO product_variants (product_id, name, price, image, sort_order)
           VALUES (?, ?, ?, ?, ?)`,
          [productId, vName, vPrice, vImage, i]
        );

        insertedVariants.push({
          id: vRes.insertId,
          name: vName,
          price: vPrice,
          image: vImage || '',
        });
      }

      await connection.commit();

      return res.status(201).json({
        id: productId,
        title: String(title).trim(),
        category: String(category || 'Бусины').trim(),
        description: String(description || '').trim(),
        priceText: String(priceText).trim(),
        basePrice: numericBase,
        image: image ? String(image).trim() : '',
        variants: insertedVariants,
      });
    } catch (err) {
      broken = isConnectionResetError(err);
      await safeRollback(connection);
      if (broken && attempt === 0) {
        safeRelease(connection, true);
        continue;
      }
      console.error('Ошибка создания товара:', err);
      return res.status(500).json({ error: 'Ошибка сервера при создании товара' });
    } finally {
      safeRelease(connection, broken);
    }
  }
}

export async function updateProduct(req, res) {
  const productId = Number(req.params.id);
  const { title, category, description, priceText, basePrice, image, variants } =
    req.body || {};

  if (!productId) {
    return res.status(400).json({ error: 'Некорректный ID товара' });
  }

  if (!String(title || '').trim() || !String(priceText || '').trim()) {
    return res.status(400).json({ error: 'Укажите название и цену товара' });
  }

  const cleanVariants = Array.isArray(variants) ? variants : [];
  const numericBase =
    Number(basePrice) ||
    (cleanVariants.length > 0
      ? Math.min(...cleanVariants.map((v) => Number(v.price) || 0).filter((n) => n > 0))
      : Number(String(priceText).match(/\d+/)?.[0]) || 0);

  for (let attempt = 0; attempt < 2; attempt++) {
    let connection;
    let broken = false;
    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();

      const [existing] = await connection.query(
        'SELECT id FROM products WHERE id = ? LIMIT 1',
        [productId]
      );
      if (existing.length === 0) {
        await safeRollback(connection);
        return res.status(404).json({ error: 'Товар не найден' });
      }

      await connection.query(
        `UPDATE products
         SET title = ?, category = ?, description = ?, price_text = ?, base_price = ?, image = ?
         WHERE id = ?`,
        [
          String(title).trim(),
          String(category || 'Бусины').trim(),
          String(description || '').trim(),
          String(priceText).trim(),
          numericBase,
          image ? String(image).trim() : null,
          productId,
        ]
      );

      await connection.query('DELETE FROM product_variants WHERE product_id = ?', [
        productId,
      ]);

      const insertedVariants = [];
      for (let i = 0; i < cleanVariants.length; i++) {
        const v = cleanVariants[i];
        const vName = String(v.name || `Вариант ${i + 1}`).trim();
        const vPrice = Number(v.price) || 0;
        const vImage = v.image ? String(v.image).trim() : image ? String(image).trim() : null;

        const [vRes] = await connection.query(
          `INSERT INTO product_variants (product_id, name, price, image, sort_order)
           VALUES (?, ?, ?, ?, ?)`,
          [productId, vName, vPrice, vImage, i]
        );

        insertedVariants.push({
          id: vRes.insertId,
          name: vName,
          price: vPrice,
          image: vImage || '',
        });
      }

      await connection.commit();

      return res.json({
        id: productId,
        title: String(title).trim(),
        category: String(category || 'Бусины').trim(),
        description: String(description || '').trim(),
        priceText: String(priceText).trim(),
        basePrice: numericBase,
        image: image ? String(image).trim() : '',
        variants: insertedVariants,
      });
    } catch (err) {
      broken = isConnectionResetError(err);
      await safeRollback(connection);
      if (broken && attempt === 0) {
        safeRelease(connection, true);
        continue;
      }
      console.error('Ошибка обновления товара:', err);
      return res.status(500).json({ error: 'Ошибка сервера при обновлении товара' });
    } finally {
      safeRelease(connection, broken);
    }
  }
}

export async function deleteProduct(req, res) {
  const productId = Number(req.params.id);
  if (!productId) {
    return res.status(400).json({ error: 'Некорректный ID товара' });
  }

  try {
    const [result] = await pool.query('DELETE FROM products WHERE id = ?', [productId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Товар не найден' });
    }
    return res.json({ deleted: true, id: productId });
  } catch (err) {
    console.error('Ошибка удаления товара:', err);
    return res.status(500).json({ error: 'Ошибка сервера при удалении товара' });
  }
}
