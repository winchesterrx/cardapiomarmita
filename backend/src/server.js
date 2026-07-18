require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const bcrypt     = require('bcryptjs');

const db         = require('./db');
const authRouter     = require('./routes/auth');
const productsRouter = require('./routes/products');
const menusRouter    = require('./routes/menus');
const ordersRouter   = require('./routes/orders');
const settingsRouter = require('./routes/settings');
const couponsRouter  = require('./routes/coupons');

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Middlewares ──────────────────────────────────────────────────────────────
app.use(cors({
  origin: [process.env.FRONTEND_URL, 'http://localhost:5173', 'http://localhost:5174'],
  credentials: true,
}));
app.use(express.json());

// ── Rotas ────────────────────────────────────────────────────────────────────
app.use('/api/auth',     authRouter);
app.use('/api/products', productsRouter);
app.use('/api/menus',    menusRouter);
app.use('/api/orders',   ordersRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/coupons',  couponsRouter);

// Health check
app.get('/api/health', (_req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));

// ── Seed Admin ───────────────────────────────────────────────────────────────
async function seedAdmin() {
  try {
    const [rows] = await db.query('SELECT id FROM admin_users WHERE username = ?', [process.env.ADMIN_USERNAME]);
    if (rows.length === 0) {
      const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
      await db.query(
        'INSERT INTO admin_users (id, username, password_hash) VALUES (UUID(), ?, ?)',
        [process.env.ADMIN_USERNAME, hash]
      );
      console.log(`👤 Admin criado: ${process.env.ADMIN_USERNAME} / ${process.env.ADMIN_PASSWORD}`);
    }
  } catch (err) {
    console.error('Erro ao criar admin:', err.message);
  }
}

// ── Start ─────────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, async () => {
    console.log(`🚀 Backend rodando em http://localhost:${PORT}`);
    await seedAdmin();
  });
}

module.exports = app;