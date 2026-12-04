import { Link } from 'react-router-dom';
import { EVENT_CONFIG } from '../config/event';

export function Footer() {
  const { footer } = EVENT_CONFIG;

  return (
    <footer className="footer">
      <div className="container">
        <p className="footer__headline">{footer.headline}</p>
        <p className="footer__signature">{footer.signature}</p>
        <Link to="/admin" className="footer__admin-link">
          Painel de confirmações
        </Link>
      </div>
    </footer>
  );
}

