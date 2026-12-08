import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProductCard from './ProductCard';
import { renderWithProviders } from '../test/utils';

const honey = { id: 1, name: 'Мёд гречишный', price: 3500, category: 'Мёд' };

describe('ProductCard', () => {
  test('показывает название, цену и категорию', () => {
    renderWithProviders(<ProductCard product={honey} />);
    expect(screen.getByText('Мёд гречишный')).toBeInTheDocument();
    expect(screen.getByText(/3\s?500/)).toBeInTheDocument(); // «3 500 ₸» с неразрывным пробелом
    expect(screen.getByText('Мёд')).toBeInTheDocument();
  });

  test('название — ссылка на страницу товара', () => {
    renderWithProviders(<ProductCard product={honey} />);
    expect(screen.getByRole('link', { name: /мёд гречишный/i }))
      .toHaveAttribute('href', '/products/1');
  });

  test('товара нет в наличии — «Нет в наличии» и кнопка неактивна', () => {
    renderWithProviders(<ProductCard product={{ ...honey, stock: 0 }} />);
    expect(screen.getByRole('button', { name: /нет в наличии/i })).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'В корзину' })).not.toBeInTheDocument();
  });

  test('«Товар недели» и рейтинг', () => {
    renderWithProviders(<ProductCard product={{ ...honey, rating: 4.5, reviews_count: 2 }} featured />);
    expect(screen.getByText('Товар недели')).toBeInTheDocument();
    expect(screen.getByLabelText('Рейтинг 4.5 из 5')).toHaveTextContent('4.5');
    expect(screen.getByText('(2 отзыва)')).toBeInTheDocument();
  });

  test('клик «В корзину» увеличивает счётчик в карточке', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductCard product={{ ...honey, stock: 5 }} />);
    await user.click(screen.getByRole('button', { name: 'В корзину' }));
    expect(screen.getByText(/в корзине: 1/i)).toBeInTheDocument();
  });
});
