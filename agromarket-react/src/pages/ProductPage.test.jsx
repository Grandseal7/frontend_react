import { screen } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import ProductPage from './ProductPage';
import { renderWithProviders } from '../test/utils';

function renderProduct(id) {
  return renderWithProviders(
    <Routes><Route path="/products/:id" element={<ProductPage />} /></Routes>,
    { route: `/products/${id}` },
  );
}

describe('ProductPage', () => {
  test('показывает товар, рейтинг и отзывы', async () => {
    renderProduct(1);
    expect(await screen.findByRole('heading', { level: 1, name: 'Мёд гречишный' })).toBeInTheDocument();
    expect(screen.getByLabelText('Рейтинг 4.5 из 5')).toBeInTheDocument();
    expect(await screen.findByText('Очень вкусный мёд')).toBeInTheDocument();
  });

  test('несуществующий товар — «Товар не найден»', async () => {
    renderProduct(999);
    expect(await screen.findByRole('heading', { name: 'Товар не найден' })).toBeInTheDocument();
  });
});
