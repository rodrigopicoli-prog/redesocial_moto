import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import './EventCard.css';

export default function EventCard({ event, showStatus = false }) {
  const dateStr = event.start_date
    ? format(new Date(event.start_date), "dd 'de' MMM", { locale: ptBR })
    : '';

  const statusLabel = {
    pendente: 'Pendente',
    aprovado: 'Aprovado',
    reprovado: 'Reprovado',
    oculto: 'Oculto',
  };

  return (
    <Link to={`/eventos/${event.id}`} className="event-card card">
      <div className="event-card-cover">
        {event.cover_url
          ? <img src={event.cover_url} alt={event.title} />
          : <div className="event-card-cover-placeholder"><span>🏍</span></div>
        }
        <div className="event-card-date">{dateStr}</div>
        {showStatus && (
          <span className={`badge badge-${event.status === 'aprovado' ? 'approved' : event.status === 'pendente' ? 'pending' : event.status === 'reprovado' ? 'rejected' : 'hidden'} event-card-status`}>
            {statusLabel[event.status]}
          </span>
        )}
      </div>
      <div className="event-card-body">
        <span className="event-card-category">{event.category}</span>
        <h3 className="event-card-title">{event.title}</h3>
        <p className="event-card-location">
          📍 {event.city}{event.state ? `, ${event.state}` : ''}
        </p>
        {event.place_name && (
          <p className="event-card-place">{event.place_name}</p>
        )}
      </div>
    </Link>
  );
}
