// Лабораторная работа №7. Вариант 20 — «Отзывы о товаре»
// Основа — сервер из лабораторной №6 (страницы, статика, /api/status, PWA)
const express = require('express');
const os = require('os');
const db = require('./db');

const app = express();
const PORT = 3001;

// Чтение JSON из тела запроса (нужно для POST)
app.use(express.json());

// Логирование каждого запроса в консоль
app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});

// Раздача статики (HTML, CSS, JS, иконки) из папки public
app.use(express.static(__dirname + '/public'));

// ---------- Страницы (из ЛР №6) ----------
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

app.get('/about', (req, res) => {
  res.sendFile(__dirname + '/public/about.html');
});

app.get('/reviews', (req, res) => {
  res.sendFile(__dirname + '/public/reviews.html');
});

// ---------- API статуса сервера (из ЛР №6) ----------
app.get('/api/status', (req, res) => {
  const result = {
    uptimeSeconds: Math.round(process.uptime()),
    memoryUsageMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
    cpuCount: os.cpus().length,
    timestamp: new Date().toISOString(),
  };
  if (req.query.details === 'true') {
    result.platform = os.platform();
    result.nodeVersion = process.version;
  }
  res.json(result);
});

// ---------- API отзывов (ЛР №7) ----------

// Проверка: целое число больше 0
const isPositiveInt = (value) => Number.isInteger(Number(value)) && Number(value) > 0;

// GET /api/reviews  и  GET /api/reviews?product_id=12
app.get('/api/reviews', (req, res) => {
  const productId = req.query.product_id;
  if (productId !== undefined && !isPositiveInt(productId)) {
    return res.status(400).json({ error: 'product_id must be a positive integer' });
  }
  res.json(db.getReviews(productId));
});

// POST /api/reviews  — тело: { "product_id": 12, "rating": 5, "comment": "Отлично" }
app.post('/api/reviews', (req, res) => {
  const { product_id, rating, comment } = req.body || {};

  if (!isPositiveInt(product_id)) {
    return res.status(400).json({ error: 'product_id must be a positive integer' });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'rating must be an integer from 1 to 5' });
  }

  const review = db.createReview(Number(product_id), rating, comment || '');
  res.status(201).json(review);
});

// DELETE /api/reviews/:id
app.delete('/api/reviews/:id', (req, res) => {
  const deleted = db.deleteReview(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Review not found' });
  }
  res.json({ message: 'Review deleted', id: Number(req.params.id) });
});

// GET /api/products/:id/avgRating — средний рейтинг товара (AVG в SQL)
app.get('/api/products/:id/avgRating', (req, res) => {
  if (!isPositiveInt(req.params.id)) {
    return res.status(400).json({ error: 'product id must be a positive integer' });
  }
  const { avgRating, count } = db.getAvgRating(req.params.id);
  res.json({ product_id: Number(req.params.id), avgRating, count });
});

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
  console.log(`Открой в браузере: http://localhost:${PORT}`);
});
