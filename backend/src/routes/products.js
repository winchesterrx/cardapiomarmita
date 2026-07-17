const router      = require('express').Router();
const db          = require('../db');
const { requireAuth } = require('./auth');

// GET /api/products  — lista todos ativos (público), agrupados por categoria
router.get('/', async (_req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM products WHERE is_active = 1 ORDER BY category, name'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar produtos.' });
  }
});

// GET /api/products/all  — lista todos inclusive inativos (admin)
router.get('/all', requireAuth, async (_req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM products ORDER BY category, name');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar produtos.' });
  }
});

// POST /api/products  — criar produto (admin)
router.post('/', requireAuth, async (req, res) => {
  const { name, description, image_url, category = 'marmita', is_active = true } = req.body;
  if (!name) return res.status(400).json({ error: 'Nome é obrigatório.' });
  try {
    await db.query(
      'INSERT INTO products (id, name, description, image_url, category, is_active) VALUES (UUID(), ?, ?, ?, ?, ?)',
      [name, description || null, image_url || null, category, is_active ? 1 : 0]
    );
    const [rows] = await db.query('SELECT * FROM products WHERE name = ? ORDER BY created_at DESC LIMIT 1', [name]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao criar produto.' });
  }
});

// PUT /api/products/:id  — atualizar produto (admin)
router.put('/:id', requireAuth, async (req, res) => {
  const { name, description, image_url, category, is_active } = req.body;
  try {
    await db.query(
      'UPDATE products SET name=?, description=?, image_url=?, category=?, is_active=? WHERE id=?',
      [name, description || null, image_url || null, category || 'marmita', is_active ? 1 : 0, req.params.id]
    );
    const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao atualizar produto.' });
  }
});

// DELETE /api/products/:id  — desativar produto (admin)
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    await db.query('UPDATE products SET is_active = 0 WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao desativar produto.' });
  }
});

module.exports = router;
