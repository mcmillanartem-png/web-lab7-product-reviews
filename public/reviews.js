// Страница отзывов: показать список, добавить отзыв, удалить отзыв

// Загрузить и показать отзывы (все или одного товара)
async function loadReviews() {
  const productId = document.getElementById('filter').value;
  const url = productId ? '/api/reviews?product_id=' + productId : '/api/reviews';

  const reviews = await (await fetch(url)).json();

  const list = document.getElementById('list');
  list.innerHTML = '';
  for (const r of reviews) {
    const li = document.createElement('li');
    li.textContent = `ID: ${r.id}, товар: ${r.product_id}, оценка: ${r.rating}, комментарий: ${r.comment}, дата: ${r.created_at} `;
    const btn = document.createElement('button');
    btn.textContent = 'Удалить';
    btn.onclick = () => deleteReview(r.id);
    li.appendChild(btn);
    list.appendChild(li);
  }
  if (reviews.length === 0) list.innerHTML = '<li>Отзывов нет</li>';

  // Средний рейтинг (только если выбран товар)
  const avg = document.getElementById('avg');
  if (productId) {
    const data = await (await fetch(`/api/products/${productId}/avgRating`)).json();
    avg.textContent = `Средний рейтинг товара ${productId}: ${data.avgRating ?? '—'} (отзывов: ${data.count})`;
  } else {
    avg.textContent = '';
  }
}

// Добавить отзыв (POST)
document.getElementById('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = {
    product_id: Number(document.getElementById('productId').value),
    rating: Number(document.getElementById('rating').value),
    comment: document.getElementById('comment').value,
  };

  const response = await fetch('/api/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json();

  document.getElementById('message').textContent =
    response.ok ? 'Отзыв добавлен' : 'Ошибка: ' + data.error;
  document.getElementById('comment').value = '';
  loadReviews();
});

// Удалить отзыв (DELETE)
async function deleteReview(id) {
  await fetch('/api/reviews/' + id, { method: 'DELETE' });
  loadReviews();
}

document.getElementById('filterBtn').addEventListener('click', loadReviews);
loadReviews();
