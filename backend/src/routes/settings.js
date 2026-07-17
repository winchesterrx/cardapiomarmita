const router = require('express').Router();
const db = require('../db');
const { requireAuth } = require('./auth');

// GET /api/settings - Público, para pegar taxa de entrega
router.get('/', async (_req, res) => {
  try {
    const [rows] = await db.query('SELECT setting_key, setting_value FROM settings');
    const settings = {};
    rows.forEach(r => settings[r.setting_key] = r.setting_value);
    res.json(settings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar configurações.' });
  }
});

// POST /api/settings - Apenas Admin
router.post('/', requireAuth, async (req, res) => {
  const settings = req.body; // { delivery_fee: "5.00" }
  try {
    for (const [key, value] of Object.entries(settings)) {
      await db.query(
        'INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?',
        [key, value, value]
      );
    }
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao salvar configurações.' });
  }
});

module.exports = router;
