// Работа с базой данных SQLite (модуль с CRUD-функциями)
// Используется встроенный в Node.js модуль node:sqlite — ничего устанавливать не нужно
const { DatabaseSync } = require('node:sqlite');

// Файл базы данных создаётся автоматически рядом с этим файлом
const db = new DatabaseSync(__dirname + '/reviews.db');

// Создание таблицы reviews (если её ещё нет)
db.exec(`
  CREATE TABLE IF NOT EXISTS reviews (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    rating     INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment    TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// CREATE — добавить отзыв, вернуть созданную запись
function createReview(productId, rating, comment) {
  const result = db
    .prepare('INSERT INTO reviews (product_id, rating, comment) VALUES (?, ?, ?)')
    .run(productId, rating, comment);
  return getReviewById(result.lastInsertRowid);
}

// READ — все отзывы (или отзывы одного товара), новые сверху
function getReviews(productId) {
  if (productId) {
    return db
      .prepare('SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC, id DESC')
      .all(productId);
  }
  return db.prepare('SELECT * FROM reviews ORDER BY created_at DESC, id DESC').all();
}

// READ — один отзыв по id
function getReviewById(id) {
  return db.prepare('SELECT * FROM reviews WHERE id = ?').get(id);
}

// DELETE — удалить отзыв, вернуть true если что-то удалили
function deleteReview(id) {
  const result = db.prepare('DELETE FROM reviews WHERE id = ?').run(id);
  return result.changes > 0;
}

// Средний рейтинг товара — считает сама БД через AVG(rating)
function getAvgRating(productId) {
  return db
    .prepare(
      'SELECT ROUND(AVG(rating), 2) AS avgRating, COUNT(*) AS count FROM reviews WHERE product_id = ?'
    )
    .get(productId);
}

module.exports = { createReview, getReviews, getReviewById, deleteReview, getAvgRating };
