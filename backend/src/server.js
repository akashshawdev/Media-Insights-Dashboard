require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const helmet   = require('helmet');
const morgan   = require('morgan');

const { migrate }       = require('./db/migrate');
const { errorHandler }  = require('./middleware/errorHandler');

const campaignRoutes    = require('./routes/campaigns');
const analyticsRoutes   = require('./routes/analytics');
const performanceRoutes = require('./routes/performance');

const app  = express();
const PORT = process.env.PORT || 4000;

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok', ts: new Date() }));
app.use('/api/campaigns',   campaignRoutes);
app.use('/api/analytics',   analyticsRoutes);
app.use('/api/performance', performanceRoutes);

// 404
app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));

// Global error handler (must be last)
app.use(errorHandler);

// ── Boot ──────────────────────────────────────────────────────────────────────
async function boot() {
  try {
    await migrate();
    app.listen(PORT, () => {
      console.log(`🚀  Media Insights API → http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌  Failed to start server:', err);
    process.exit(1);
  }
}

boot();
