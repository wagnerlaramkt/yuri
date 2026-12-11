import { ChevronDown, Ticket } from 'lucide-react';
import { EVENT_CONFIG } from '../config/event';

export function HeroSection() {
  const { hero } = EVENT_CONFIG;

  return (
    <header className="hero" aria-label="Convite de aniversário do Yuri">
      <div className="hero__bg" aria-hidden="true">
        <img
          src={hero.stadiumImage}
          alt={hero.stadiumAlt}
          className="hero__img"
          fetchPriority="high"
          width={1600}
          height={1200}
        />
      </div>
      <div className="hero__overlay" aria-hidden="true" />
      <div className="hero__stripes" aria-hidden="true" />
      <div className="hero__pitch-arc" aria-hidden="true" />

      <div className="hero__content">
        <span className="hero__badge">
          <span className="hero__badge-dot" aria-hidden="true" />
          {hero.eyebrow}
        </span>

        <h1 className="hero__title">{hero.title}</h1>

        <div className="hero__name-wrap">
          <p className="hero__name" aria-label={`Aniversário do ${hero.name}`}>
            {hero.name}
          </p>
          <span className="hero__name-bar" aria-hidden="true" />
        </div>

        <p className="hero__age">{hero.ageLabel}</p>

        <p className="hero__subtitle">{hero.subtitle}</p>

        <a href="#rsvp" className="btn btn--primary">
          <Ticket size={18} aria-hidden="true" />
          {hero.ctaLabel}
        </a>
      </div>

      <a href="#evento" className="hero__scroll-hint" aria-label="Ver informações do evento">
        <span>Detalhes do jogo</span>
        <ChevronDown size={18} aria-hidden="true" />
      </a>
    </header>
  );
}

