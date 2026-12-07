import { useState } from 'react';
import { Camera } from 'lucide-react';
import { EVENT_CONFIG } from '../config/event';

const SUPPORTED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'] as const;

function AutoGallerySlot({ slot }: { slot: number }) {
  const [extIndex, setExtIndex] = useState(0);
  const exhausted = extIndex >= SUPPORTED_EXTENSIONS.length;
  const currentSrc = !exhausted
    ? `/images/gallery/${slot}.${SUPPORTED_EXTENSIONS[extIndex]}`
    : '';

  if (exhausted) {
    return (
      <div className="gallery-card" aria-label={`Espaço reservado para foto ${slot} do Yuri`}>
        <div className="gallery-placeholder">
          <div className="gallery-placeholder__icon" aria-hidden="true">
            <Camera size={22} />
          </div>
          <span className="gallery-placeholder__label">FOTO {slot}</span>
          <span className="gallery-placeholder__hint">
            Salve como <code>{slot}.jpg</code> em <code>public/images/gallery/</code>
          </span>
        </div>
      </div>
    );
  }

  return (
    <figure className="gallery-card" style={{ margin: 0 }}>
      <img
        src={currentSrc}
        alt={`Foto ${slot} do Yuri`}
        loading="lazy"
        width={400}
        height={500}
        onError={() => setExtIndex((i) => i + 1)}
      />
    </figure>
  );
}

export function GallerySection() {
  const { gallery } = EVENT_CONFIG;
  const hasCustomPhotos = gallery.photos.length > 0;

  return (
    <section id="galeria" className="section section--striped" aria-labelledby="galeria-title">
      <div className="container">
        <div className="section__header">
          <span className="section__kicker">Galeria Oficial</span>
          <h2 id="galeria-title" className="section__title">
            {gallery.sectionTitle}
          </h2>
          {gallery.subtitle ? <p className="section__subtitle">{gallery.subtitle}</p> : null}
        </div>

        <div className="gallery-grid">
          {hasCustomPhotos
            ? gallery.photos.map((photo, index) => (
                <figure key={`${photo.src}-${index}`} className="gallery-card" style={{ margin: 0 }}>
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    width={400}
                    height={500}
                  />
                  {photo.caption ? (
                    <figcaption className="gallery-card__caption">{photo.caption}</figcaption>
                  ) : null}
                </figure>
              ))
            : gallery.autoSlots.map((slot) => <AutoGallerySlot key={slot} slot={slot} />)}
        </div>
      </div>
    </section>
  );
}
