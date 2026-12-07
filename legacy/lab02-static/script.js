// ЛР2: товары приходят с json-server через fetch, карточки строятся через DOM
const API = 'http://localhost:3001';
const catalog = document.querySelector('.catalog');
const cartCount = document.querySelector('#cart-count');
let count = 0;

async function loadProducts() {
  try {
    const response = await fetch(`${API}/products`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const products = await response.json();
    renderProducts(products);
  } catch (err) {
    const message = document.createElement('p');
    message.className = 'error';
    message.textContent = 'Не удалось загрузить товары. Запущен ли json-server на порту 3001?';
    catalog.appendChild(message);
    console.error(err);
  }
}

function renderProducts(products) {
  products.forEach((product) => {
    const card = document.createElement('article');
    card.className = 'card';

    const img = document.createElement('img');
    img.src = product.image;
    img.alt = product.name;

    const title = document.createElement('h3');
    title.textContent = product.name; // textContent, а не innerHTML: текст не станет HTML

    const price = document.createElement('p');
    price.textContent = `${product.price} тг`;

    const button = document.createElement('button');
    button.textContent = 'В корзину';
    // обработчик вешаем сразу при создании карточки
    button.addEventListener('click', () => {
      count += 1;
      cartCount.textContent = count;
    });

    card.append(img, title, price, button);
    catalog.appendChild(card);
  });
}

loadProducts();
