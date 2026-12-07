// src/components/ProductCard.jsx — карточка товара (props: product, featured)
import { Link } from 'react-router-dom';
import AddToCartButton from './AddToCartButton';
import Rating from './Rating';
import { money } from '../utils';

function ProductCard({ product, featured = false }) {
  return (
    <article className={featured ? 'card card--featured' : 'card'} data-testid="product-card">
      {featured && <span className="badge">Товар недели</span>}
      {product.image && (
        <img src={product.image} alt={product.name} loading="lazy" width="300" height="200" />
      )}
      <h3>
        <Link to={`/products/${product.id}`}>{product.name}</Link>
      </h3>
      {product.category && <p className="category">{product.category}</p>}
      <p className="price">
        {money(product.price)}
        {product.unit ? ` / ${product.unit}` : ''}
      </p>
      {product.reviews_count !== undefined && (
        <Rating rating={product.rating} count={product.reviews_count} />
      )}
      <AddToCartButton product={product} />
    </article>
  );
}

export default ProductCard;
