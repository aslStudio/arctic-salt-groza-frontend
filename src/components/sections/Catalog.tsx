import { useMemo, useState } from 'react';
import { useCart } from '../../context/CartContext';
import { categories, formatPrice, products, type CategoryId, type Product } from '../../data/mock';
import { Button } from '../ui/Button';
import { Eyebrow } from '../ui/Eyebrow';
import { Reveal } from '../ui/Reveal';
import s from './Catalog.module.scss';

function ProductCard({ product, index }: { product: Product; index: number }) {
  const { add } = useCart();
  const [variant, setVariant] = useState(0);
  const [added, setAdded] = useState(0);
  const price = product.variants[variant].price;

  return (
    <article className={s.card} style={{ animationDelay: `${index * 70}ms` }}>
      <div className={s.mediaWrap}>
      <a href="#" className={s.media} onClick={(e) => e.preventDefault()}>
        <img src={product.image} alt={product.title} loading="lazy" />
      </a>
      <button
        className={[s.plus, added > 0 && s.plusDone].filter(Boolean).join(' ')}
        aria-label={`Добавить «${product.title}» в корзину`}
        onClick={() => {
          add();
          setAdded((n) => n + 1);
        }}
      >
        <span key={added} className={added ? s.plusPop : undefined}>
          {added > 0 ? '✓' : '+'}
        </span>
      </button>
      </div>
      <h3 className={s.title}>
        <a href="#" onClick={(e) => e.preventDefault()}>
          {product.title}
        </a>
      </h3>
      <div className={s.weights} role="radiogroup" aria-label="Вес">
        {product.variants.map((v, i) => (
          <button
            key={v.weight}
            role="radio"
            aria-checked={i === variant}
            className={i === variant ? s.on : undefined}
            onClick={() => setVariant(i)}
          >
            {v.weight}
          </button>
        ))}
      </div>
      <div className={s.price}>
        <span key={price} className={s.priceVal}>
          {formatPrice(price)}
        </span>
      </div>
    </article>
  );
}

export function Catalog() {
  const [cat, setCat] = useState<CategoryId>('all');
  const list = useMemo(() => (cat === 'all' ? products : products.filter((p) => p.category === cat)), [cat]);

  return (
    <section className={s.cat} id="catalog">
      <Reveal>
        <Eyebrow>Каталог</Eyebrow>
        <h2 className={s.h2}>Соль, какой её сварило море</h2>
      </Reveal>

      <Reveal className={s.pills} delay={100}>
        {categories.map((c) => (
          <button key={c.id} className={c.id === cat ? s.on : undefined} onClick={() => setCat(c.id)}>
            {c.label}
          </button>
        ))}
      </Reveal>

      <Reveal className={s.grid} delay={150} variant="fade">
        {list.length ? (
          list.map((p, i) => <ProductCard key={`${cat}-${p.id}`} product={p} index={i} />)
        ) : (
          <p key={cat} className={s.empty}>
            Скоро здесь появятся новинки — а пока загляните в «Купажи».
          </p>
        )}
      </Reveal>

      <Reveal>
        <Button href="#catalog" variant="light" wide arrow>
          Смотреть весь каталог
        </Button>
      </Reveal>
    </section>
  );
}
