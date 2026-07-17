const router          = require('express').Router();
const db              = require('../db');
const { requireAuth } = require('./auth');

// Retorna data de hoje no fuso BR (GMT-3) como string YYYY-MM-DD
function todayBR() {
  const now = new Date();
  const offset = -3 * 60;
  const local  = new Date(now.getTime() + (offset - now.getTimezoneOffset()) * 60000);
  return local.toISOString().slice(0, 10);
}

// GET /api/menus/today  — cardápio de hoje (público)
router.get('/today', async (_req, res) => {
  try {
    const today = todayBR();
    const [menus] = await db.query(
      'SELECT * FROM daily_menus WHERE menu_date = ?', [today]
    );
    if (menus.length === 0) return res.json({ menu: null, items: [] });

    const menu = menus[0];
    const [items] = await db.query(
       `SELECT mi.*, p.name AS product_name, p.description AS product_description, p.image_url, p.category
       FROM menu_items mi
       JOIN products p ON p.id = mi.product_id
       WHERE mi.daily_menu_id = ?
       ORDER BY p.category, p.name, FIELD(mi.size,'P','M','G','UN')`,
      [menu.id]
    );
    res.json({ menu, items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar cardápio.' });
  }
});

// GET /api/menus/upcoming  — próximos cardápios (público)
router.get('/upcoming', async (_req, res) => {
  try {
    const today = todayBR();
    const [menus] = await db.query(
      'SELECT id, menu_date, title, description, image_url FROM daily_menus WHERE menu_date > ? ORDER BY menu_date ASC LIMIT 5',
      [today]
    );
    res.json(menus);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar próximos cardápios.' });
  }
});

// GET /api/menus?date=YYYY-MM-DD  — cardápio por data (admin)
router.get('/', requireAuth, async (req, res) => {
  try {
    const date = req.query.date || todayBR();
    const [menus] = await db.query('SELECT * FROM daily_menus WHERE menu_date = ?', [date]);
    if (menus.length === 0) return res.json({ menu: null, items: [] });

    const menu = menus[0];
    const [items] = await db.query(
      `SELECT mi.*, p.name AS product_name, p.description AS product_description, p.image_url, p.category
       FROM menu_items mi
       JOIN products p ON p.id = mi.product_id
       WHERE mi.daily_menu_id = ?
       ORDER BY p.category, p.name, FIELD(mi.size,'P','M','G','UN')`,
      [menu.id]
    );
    res.json({ menu, items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar cardápio.' });
  }
});

// POST /api/menus  — criar/atualizar cardápio do dia (admin)
// Body: { date, title, description, image_url, items: [{ product_id, size, price, stock_limit }] }
router.post('/', requireAuth, async (req, res) => {
  const { date, title, description, image_url, items } = req.body;
  if (!date || !title || !Array.isArray(items))
    return res.status(400).json({ error: 'date, title e items são obrigatórios.' });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // Garante que o daily_menu existe
    let menuId;
    const [existing] = await conn.query('SELECT id FROM daily_menus WHERE menu_date = ?', [date]);
    if (existing.length > 0) {
      menuId = existing[0].id;
      // Atualiza os dados do menu existente
      await conn.query(
        'UPDATE daily_menus SET title = ?, description = ?, image_url = ? WHERE id = ?',
        [title, description || '', image_url || '', menuId]
      );
      // Remove itens anteriores para recriar
      await conn.query('DELETE FROM menu_items WHERE daily_menu_id = ?', [menuId]);
    } else {
      await conn.query(
        'INSERT INTO daily_menus (id, menu_date, title, description, image_url) VALUES (UUID(), ?, ?, ?, ?)',
        [date, title, description || '', image_url || '']
      );
      const [newMenu] = await conn.query('SELECT id FROM daily_menus WHERE menu_date = ?', [date]);
      menuId = newMenu[0].id;
    }

    // Insere os novos itens
    for (const item of items) {
      await conn.query(
        'INSERT INTO menu_items (id, daily_menu_id, product_id, size, price, stock_limit, sold_count) VALUES (UUID(), ?, ?, ?, ?, ?, 0)',
        [menuId, item.product_id, item.size, item.price, item.stock_limit || 50]
      );
    }

    await conn.commit();
    res.status(201).json({ ok: true, menu_id: menuId });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Erro ao salvar cardápio.' });
  } finally {
    conn.release();
  }
});

// GET /api/menus/report?date=YYYY-MM-DD  — relatório de cozinha (admin)
router.get('/report', requireAuth, async (req, res) => {
  try {
    const date = req.query.date || todayBR();
    const [orderItems] = await db.query(
      `SELECT
         p.name AS product_name,
         oi.size,
         oi.quantity,
         oi.extras
       FROM order_items oi
       JOIN orders o       ON o.id = oi.order_id
       JOIN menu_items mi  ON mi.id = oi.menu_item_id
       JOIN products p     ON p.id = mi.product_id
       WHERE DATE(CONVERT_TZ(o.order_date, '+00:00', '-03:00')) = ?
         AND o.status != 'cancelado'`,
      [date]
    );

    const totals = { P: 0, M: 0, G: 0 };
    const rowMap = new Map();
    const extraMap = new Map();

    orderItems.forEach(oi => {
      const key = `${oi.product_name}|${oi.size}`;
      if (!rowMap.has(key)) rowMap.set(key, { product_name: oi.product_name, size: oi.size, total_qty: 0 });
      rowMap.get(key).total_qty += Number(oi.quantity);
      
      if (totals[oi.size] !== undefined) totals[oi.size] += Number(oi.quantity);

      if (oi.extras && Array.isArray(oi.extras)) {
        oi.extras.forEach(extra => {
          extraMap.set(extra.product_name, (extraMap.get(extra.product_name) || 0) + Number(oi.quantity));
        });
      }
    });

    const rows = Array.from(rowMap.values()).sort((a, b) => a.product_name.localeCompare(b.product_name));
    const extrasRows = Array.from(extraMap.entries()).map(([name, qty]) => ({ product_name: name, total_qty: qty }));

    res.json({ date, rows, totals, extras: extrasRows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao gerar relatório.' });
  }
});

module.exports = router;
