const router          = require('express').Router();
const db              = require('../db');
const { requireAuth } = require('./auth');

// GET /api/orders?date=YYYY-MM-DD  — lista pedidos do dia (admin)
router.get('/', requireAuth, async (req, res) => {
  try {
    const date = req.query.date
      ? req.query.date
      : new Date(new Date().getTime() - 3 * 60 * 60 * 1000).toISOString().slice(0, 10);

    const [orders] = await db.query(
      `SELECT * FROM orders
       WHERE DATE(CONVERT_TZ(order_date, '+00:00', '-03:00')) = ?
       ORDER BY order_date DESC`,
      [date]
    );

    // Para cada pedido, busca os itens
    for (const order of orders) {
      const [items] = await db.query(
        `SELECT oi.*, p.name AS product_name, p.image_url
         FROM order_items oi
         JOIN menu_items mi ON mi.id = oi.menu_item_id
         JOIN products p    ON p.id  = mi.product_id
         WHERE oi.order_id = ?`,
        [order.id]
      );
      order.items = items;
    }

    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar pedidos.' });
  }
});

// GET /api/orders/:id  — detalhes de um pedido (admin)
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const [orders] = await db.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (orders.length === 0) return res.status(404).json({ error: 'Pedido não encontrado.' });

    const order = orders[0];
    const [items] = await db.query(
      `SELECT oi.*, p.name AS product_name, p.image_url
       FROM order_items oi
       JOIN menu_items mi ON mi.id = oi.menu_item_id
       JOIN products p    ON p.id  = mi.product_id
       WHERE oi.order_id = ?`,
      [order.id]
    );
    order.items = items;
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar pedido.' });
  }
});

// POST /api/orders  — criar pedido (público — chamado do checkout)
router.post('/', async (req, res) => {
  const { 
    customer_name, customer_phone, payment_method, change_for, obs, items,
    delivery_type, delivery_fee,
    address_street, address_number, address_neighborhood, address_reference,
    coupon_code
  } = req.body;

  if (!customer_name || !payment_method || !Array.isArray(items) || items.length === 0)
    return res.status(400).json({ error: 'Dados incompletos.' });

  console.log('--- NOVO PEDIDO ---');
  console.log('req.body:', req.body);
  console.log('items:', items);

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // Verifica se a loja está aberta
    const [settings] = await conn.query("SELECT setting_value FROM settings WHERE setting_key = 'store_open'");
    if (settings.length > 0 && settings[0].setting_value !== 'true') {
      throw new Error('A loja está fechada no momento.');
    }

    // Valida estoque e calcula total
    let total = 0;
    for (const item of items) {
      const [miRows] = await conn.query(
        'SELECT * FROM menu_items WHERE id = ? FOR UPDATE',
        [item.menu_item_id]
      );
      if (miRows.length === 0)
        throw new Error(`Item de menu ${item.menu_item_id} não encontrado.`);

      const mi = miRows[0];
      const available = mi.stock_limit - mi.sold_count;
      if (item.quantity > available)
        throw new Error(`Estoque insuficiente para o tamanho ${mi.size}. Disponível: ${available}`);

      // Se o frontend não enviar unit_price, usamos o preço base do item
      const priceToUse = item.unit_price !== undefined && item.unit_price !== null ? parseFloat(item.unit_price) : parseFloat(mi.price);
      total += priceToUse * parseInt(item.quantity, 10);
      
      // Armazena o preço resolvido de volta no item para usar no INSERT depois
      item.resolved_price = priceToUse;
    }

    // Soma a taxa de entrega
    let fee = parseFloat(delivery_fee) || 0;
    
    let coupon_id = null;
    let discount_amount = 0;

    if (coupon_code) {
      const [coupons] = await conn.query('SELECT * FROM coupons WHERE code = ? AND is_active = 1', [coupon_code]);
      if (coupons.length > 0) {
        const coupon = coupons[0];
        coupon_id = coupon.id;
        if (coupon.type === 'fixed') {
          discount_amount = parseFloat(coupon.value);
        } else if (coupon.type === 'percentage') {
          discount_amount = total * (parseFloat(coupon.value) / 100);
        } else if (coupon.type === 'free_shipping') {
          discount_amount = fee;
          fee = 0; // zera a taxa de entrega
        }
      } else {
        throw new Error('Cupom inválido ou inativo.');
      }
    }

    total += fee;
    total -= discount_amount;
    if (total < 0) total = 0;

    // Cria o pedido
    await conn.query(
      `INSERT INTO orders (
        id, customer_name, customer_phone, payment_method, change_for, total_amount, status, obs,
        delivery_type, delivery_fee, address_street, address_number, address_neighborhood, address_reference, coupon_id, discount_amount
       ) VALUES (UUID(), ?, ?, ?, ?, ?, 'pendente', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        customer_name, customer_phone || null, payment_method, change_for || null, total, obs || null,
        delivery_type || 'delivery', fee,
        address_street || null, address_number || null, address_neighborhood || null, address_reference || null,
        coupon_id, discount_amount
      ]
    );

    const [orderRow] = await conn.query(
      'SELECT id FROM orders WHERE customer_name = ? ORDER BY order_date DESC LIMIT 1',
      [customer_name]
    );
    const orderId = orderRow[0].id;

    // Cria os itens e atualiza sold_count
    for (const item of items) {
      const [miRows] = await conn.query('SELECT * FROM menu_items WHERE id = ?', [item.menu_item_id]);
      const mi = miRows[0];

      await conn.query(
        `INSERT INTO order_items (id, order_id, menu_item_id, quantity, size, unit_price, product_name, extras)
         VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?)`,
        [orderId, item.menu_item_id, item.quantity, mi.size, item.resolved_price, item.product_name || '', item.extras ? JSON.stringify(item.extras) : null]
      );

      await conn.query(
        'UPDATE menu_items SET sold_count = sold_count + ? WHERE id = ?',
        [item.quantity, item.menu_item_id]
      );
    }

    await conn.commit();

    const [newOrder] = await conn.query('SELECT * FROM orders WHERE id = ?', [orderId]);
    res.status(201).json({ ok: true, order: newOrder[0] });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(422).json({ error: err.message || 'Erro ao criar pedido.' });
  } finally {
    conn.release();
  }
});

// PATCH /api/orders/:id/status  — atualizar status (admin)
router.patch('/:id/status', requireAuth, async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pendente', 'preparando', 'pronto_para_retirar', 'saiu_para_entrega', 'entregue', 'cancelado'];
  if (!validStatuses.includes(status))
    return res.status(400).json({ error: 'Status inválido.' });

  try {
    await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);

    // Se cancelado, devolve sold_count
    if (status === 'cancelado') {
      const [items] = await db.query(
        'SELECT menu_item_id, quantity FROM order_items WHERE order_id = ?',
        [req.params.id]
      );
      for (const item of items) {
        await db.query(
          'UPDATE menu_items SET sold_count = GREATEST(0, sold_count - ?) WHERE id = ?',
          [item.quantity, item.menu_item_id]
        );
      }
    }

    const [rows] = await db.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao atualizar status.' });
  }
});

// GET /api/orders/customer/:phone  — buscar pedidos de um cliente
router.get('/customer/:phone', async (req, res) => {
  try {
    // Only get orders that are relatively recent, or limit to the last 20
    const [orders] = await db.query(
      `SELECT * FROM orders
       WHERE customer_phone = ?
       ORDER BY order_date DESC LIMIT 20`,
      [req.params.phone]
    );

    // Para cada pedido, busca os itens
    for (const order of orders) {
      const [items] = await db.query(
        `SELECT oi.*, p.name AS product_name, p.image_url
         FROM order_items oi
         JOIN menu_items mi ON mi.id = oi.menu_item_id
         JOIN products p    ON p.id  = mi.product_id
         WHERE oi.order_id = ?`,
        [order.id]
      );
      order.items = items;
    }

    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar pedidos do cliente.' });
  }
});

module.exports = router;
