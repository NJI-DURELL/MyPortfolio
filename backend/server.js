require('dotenv').config();
const path         = require('path');
const express      = require('express');
const helmet       = require('helmet');
const cors         = require('cors');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const connectDB    = require('./config/db');
const authRoutes   = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');

// ─── App ───────────────────────────────────────────────────────────────────
const app = express();
connectDB();

// ─── Security Headers (Helmet) ─────────────────────────────────────────────
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc:   ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com',
                     'https://cdn.jsdelivr.net'],
        fontSrc:    ["'self'", 'https://fonts.gstatic.com', 'https://cdn.jsdelivr.net'],
        scriptSrc:  ["'self'"],
        imgSrc:     ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'"],
      },
    },
  })
);

// ─── CORS ──────────────────────────────────────────────────────────────────
app.use(cors({
  origin:      process.env.ALLOWED_ORIGIN,
  credentials: true,
  methods:     ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type'],
}));

// ─── Parsers ───────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

// ─── NoSQL Injection Sanitization ──────────────────────────────────────────
// Strips $ and . from all request body/query/param keys
app.use(mongoSanitize());

// ─── Static Frontend ───────────────────────────────────────────────────────
// Serve Portfolio/ (parent of backend/) as the static root
app.use(express.static(path.join(__dirname, '..')));

// ─── API Routes ────────────────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/projects', projectRoutes);

app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', env: process.env.NODE_ENV })
);

// Catch unknown /api/* paths before the static fallback
app.use('/api', (_req, res) =>
  res.status(404).json({ success: false, message: 'Route not found.' })
);

// ─── Global Error Handler ──────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[Server]', err);
  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production'
      ? 'Internal server error.'
      : err.message,
  });
});

// ─── Listen ────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`[Server] ${process.env.NODE_ENV} · http://localhost:${PORT}`)
);
