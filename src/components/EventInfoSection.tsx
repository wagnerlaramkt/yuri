import { Calendar, Clock, ExternalLink, MapPin, User } from 'lucide-react';
import { EVENT_CONFIG } from '../config/event';

export function EventInfoSection() {
  const { event } = EVENT_CONFIG;

  return (
    <section id="evento" className="section section--striped" aria-labelledby="evento-title">
      <div className="container">
        <div className="section__header">
          <span className="section__kicker">Ficha da Partida</span>
          <h2 id="evento-title" className="section__title">
            {event.sectionTitle}
          </h2>
        </div>

        <div className="match-card">
          <div className="match-grid">
            <div className="match-item">
              <div className="match-item__icon" aria-hidden="true">
                <User size={22} />
              </div>
              <div>
                <span className="match-item__label">Aniversariante</span>
                <span className="match-item__value">{event.birthdayPerson}</span>
              </div>
            </div>

            <div className="match-item">
              <div className="match-item__icon" aria-hidden="true">
                <Calendar size={22} />
              </div>
              <div>
                <span className="match-item__label">Data</span>
                <span className="match-item__value">{event.date}</span>
              </div>
            </div>

            <div className="match-item">
              <div className="match-item__icon" aria-hidden="true">
                <Clock size={22} />
              </div>
              <div>
                <span className="match-item__label">Horário</span>
                <span className="match-item__value">{event.time}</span>
              </div>
            </div>

            <div className="match-item">
              <div className="match-item__icon" aria-hidden="true">
                <MapPin size={22} />
              </div>
              <div>
                <span className="match-item__label">Local</span>
                <span className="match-item__value">{event.location}</span>
              </div>
            </div>
          </div>

          <div className="match-card__actions">
            <a
              href={event.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--secondary"
            >
              <MapPin size={18} aria-hidden="true" />
              {event.mapButtonLabel}
              <ExternalLink size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

