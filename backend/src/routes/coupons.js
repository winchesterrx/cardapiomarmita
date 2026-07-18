const router = require('express').Router();
const db = require('../db');
const { requireAuth } = require('./auth');
const crypto = require('crypto'); // Para gerar UUID, ou pode usar a funçao do MySQL UUID()

// GET /api/coupons - Apenas Admin: Lista todos os cupons
router.get('/', requireAuth, async (_req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM coupons ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar cupons.' });
  }
});

// POST /api/coupons - Apenas Admin: Cria um novo cupom
router.post('/', requireAuth, async (req, res) => {
  const { code, type, value, is_active } = req.body;
  if (!code || !type) return res.status(400).json({ error: 'Código e tipo são obrigatórios.' });

  try {
    const id = crypto.randomUUID();
    await db.query(
      'INSERT INTO coupons (id, code, type, value, is_active) VALUES (?, ?, ?, ?, ?)',
      [id, code, type, value || null, is_active !== undefined ? is_active : 1]
    );
    res.json({ id, code, type, value, is_active });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Este código de cupom já existe.' });
    }
    res.status(500).json({ error: 'Erro ao criar cupom.' });
  }
});

// PUT /api/coupons/:id - Apenas Admin: Edita um cupom
router.put('/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { code, type, value, is_active } = req.body;
  try {
    await db.query(
      'UPDATE coupons SET code = ?, type = ?, value = ?, is_active = ? WHERE id = ?',
      [code, type, value || null, is_active, id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Este código de cupom já existe.' });
    }
    res.status(500).json({ error: 'Erro ao atualizar cupom.' });
  }
});

// DELETE /api/coupons/:id - Apenas Admin: Deleta um cupom
router.delete('/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM coupons WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao deletar cupom.' });
  }
});

// POST /api/coupons/validate - Público: Valida um código de cupom
router.post('/validate', async (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ error: 'Código não fornecido.' });

  try {
    const [rows] = await db.query('SELECT * FROM coupons WHERE code = ?', [code]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Cupom não encontrado.' });
    }
    
    const coupon = rows[0];
    if (!coupon.is_active) {
      return res.status(400).json({ error: 'Cupom inativo ou expirado.' });
    }

    res.json(coupon);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao validar cupom.' });
  }
});

module.exports = router;
