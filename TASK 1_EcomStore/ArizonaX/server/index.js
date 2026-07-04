const path = require('path');
const express = require('express');
const compression = require('compression');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const { initDatabase } = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const { requestLogger } = require('./middleware/logMiddleware');
const { errorHandler } = require('./middleware/errorMiddleware');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
console.log('[SERVER] JWT_SECRET loaded:', process.env.JWT_SECRET ? 'yes' : 'NO - check .env file');
console.log('[SERVER] NODE_ENV:', process.env.NODE_ENV || 'development');

const app = express();
app.use(compression());
app.use(cors());
app.use(cookieParser());
app.use(express.json());
app.use(requestLogger);

app.use((req, res, next) => {
  res.on('finish', () => {
    console.log(`[HTTP] ${req.method} ${req.originalUrl} ${res.statusCode} ${res.getHeader('Content-Type') || 'unknown'}`);
  });
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/feedback', feedbackRoutes);

const clientPath = path.join(__dirname, '..', 'client');
const CACHE_MAX_AGE = 30 * 24 * 60 * 60;
app.use(express.static(clientPath, {
  maxAge: CACHE_MAX_AGE * 1000,
  setHeaders(res, reqPath) {
    if (reqPath.endsWith('.html') || /\.(js|css)$/i.test(reqPath)) {
      res.setHeader('Cache-Control', 'no-cache');
    } else if (reqPath.endsWith('.webp') || reqPath.endsWith('.avif')) {
      res.setHeader('Cache-Control', `public, max-age=${CACHE_MAX_AGE}, immutable`);
    } else if (/\.(svg|png|jpg|jpeg|gif|ico|woff2?)$/i.test(reqPath)) {
      res.setHeader('Cache-Control', `public, max-age=${CACHE_MAX_AGE}, immutable`);
    }
  },
}));

app.get('/', (req, res) => {
  res.sendFile(path.join(clientPath, 'index.html'));
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

initDatabase()
  .then(() => {
    const server = app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
    server.on('error', (err) => {
      if (err && err.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use. Set PORT environment variable or free the port and try again.`);
        process.exit(1);
      }
      console.error('Server error:', err);
      process.exit(1);
    });
  })
  .catch((error) => {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  });