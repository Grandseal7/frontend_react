'use client';

import { useState } from 'react';

export default function AddToCartButton({ product }) {
  const [added, setAdded] = useState(false);

  function handleClick() {
    let cart = [];
    try {
      cart = JSON.parse(localStorage.getItem('cart') || '[]');
    } catch {
      cart = [];
    }
    const found = cart.find((i) => i.productId === product.id);
    if (found) found.quantity += 1;
    else cart.push({ productId: product.id, name: product.name, price: product.price, quantity: 1 });
    localStorage.setItem('cart', JSON.stringify(cart));
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <button type="button" onClick={handleClick}>
      {added ? '✓ В корзине' : 'В корзину'}
    </button>
  );
}
