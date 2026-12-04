import { Footprints, Gamepad2, Shirt, Trophy } from 'lucide-react';
import { EVENT_CONFIG, type GiftCategory } from '../config/event';

const CATEGORY_ICONS: Record<GiftCategory['id'], typeof Shirt> = {
  roupas: Shirt,
  calcados: Footprints,
  futebol: Trophy,
  brinquedos: Gamepad2,
};

export function GiftsSection() {
  const { gifts } = EVENT_CONFIG;

  return (
    <section id="presentes" className="section" aria-labelledby="presentes-title">
      <div className="container">
        <div className="section__header">
          <span className="section__kicker">Lista de Ideias</span>
          <h2 id="presentes-title" className="section__title">
            {gifts.sectionTitle}
          </h2>
          <p className="section__subtitle">{gifts.intro}</p>
        </div>

        <div className="gifts-grid">
          {gifts.categories.map((category) => {
            const Icon = CATEGORY_ICONS[category.id];
            return (
              <article key={category.id} className="gift-card">
                <div className="gift-card__head">
                  <div className="gift-card__icon" aria-hidden="true">
                    <Icon size={22} />
                  </div>
                  <h3 className="gift-card__title">{category.title}</h3>
                </div>
                <ul className="gift-card__list">
                  {category.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

