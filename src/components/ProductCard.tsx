import { Images } from 'lucide-react';
import type { Product } from '../data/products';
import { useCatalog } from '../data/catalog';
import { formatNumber, imageSrcSet, imageUrl } from '../lib/utils';

interface Props {
  product: Product;
  onOpen: (id: string) => void;
}

export function ProductCard({ product, onOpen }: Props) {
  const { subcategoryById } = useCatalog();
  const photoCount = 1 + (product.gallery?.length ?? 0);
  return (
    <article className="card">
      <button type="button" className="card__btn" onClick={() => onOpen(product.id)} aria-label={`View details: ${product.title}`}>
        <div className="card__media">
          <img
            src={imageUrl(product.image, 600, 720)}
            srcSet={imageSrcSet(product.image, [360, 480, 600, 800], 1.2)}
            sizes="(max-width: 560px) 50vw, (max-width: 960px) 33vw, 25vw"
            alt={product.title}
            loading="lazy"
            decoding="async"
            width={600}
            height={720}
            onError={(e) => {
              // Missing image (e.g. deleted from Cloudinary) → neutral placeholder.
              const img = e.currentTarget;
              if (!img.src.endsWith('/placeholder.svg')) {
                img.removeAttribute('srcset');
                img.src = '/placeholder.svg';
              }
            }}
          />
          <span className="card__tag">{subcategoryById[product.subcategory]?.label}</span>
          {photoCount > 1 && (
            <span className="card__photos" aria-label={`${photoCount} photos`}>
              <Images size={14} /> {photoCount}
            </span>
          )}
        </div>
        <div className="card__body">
          <h3 className="card__title">{product.title}</h3>
          <p className="card__client">{product.client}</p>
          <p className="card__meta">
            <span><strong>{formatNumber(product.quantity)}</strong> {product.unit ?? 'pcs'}</span>
            <span aria-hidden="true">·</span>
            <span>{product.gsm ?? product.size ?? product.printing.split(',')[0]}</span>
          </p>
          <p className="card__moq">Min. order {product.moq}</p>
        </div>
      </button>
    </article>
  );
}
