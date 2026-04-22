import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import './EventDetail.css';

export default function EventDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favorited, setFavorited] = useState(false);
  const [favLoading, setFavLoading] = useState(false);

  useEffect(() => {
    api.get(`/events/${id}`)
      .then(r => setEvent(r.data))
      .catch(() => navigate('/eventos', { replace: true }))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  async function toggleFavorite() {
    if (!user) { navigate('/login'); return; }
    setFavLoading(true);
    try {
      if (favorited) {
        await api.delete(`/events/${id}/favorite`);
        setFavorited(false);
        toast.success('Removido dos favoritos');
      } else {
        await api.post(`/events/${id}/favorite`);
        setFavorited(true);
        toast.success('Adicionado aos favoritos!');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao atualizar favorito');
    } finally {
      setFavLoading(false);
    }
  }

  if (loading) return <div className="loading">Carregando evento...</div>;
  if (!event) return null;

  const startDate = event.start_date
    ? format(new Date(event.start_date), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })
    : '';
  const startTime = event.start_date
    ? format(new Date(event.start_date), 'HH:mm', { locale: ptBR })
    : '';
  const endDate = event.end_date
    ? format(new Date(event.end_date), "dd/MM/yyyy", { locale: ptBR })
    : '';

  const canEdit = user && (user.id === event.created_by || user.role === 'admin');

  return (
    <div className="event-detail">
      <div className="event-detail-cover">
        {event.cover_url
          ? <img src={event.cover_url} alt={event.title} />
          : <div className="event-detail-cover-empty"><span>🏍</span></div>
        }
        <div className="event-detail-cover-overlay" />
      </div>

      <div className="container event-detail-content">
        <div className="event-detail-main">
          <div className="event-detail-meta">
            <span className="badge badge-category">{event.category}</span>
            {event.status !== 'aprovado' && (
              <span className={`badge badge-${event.status === 'pendente' ? 'pending' : 'rejected'}`}>
                {event.status}
              </span>
            )}
          </div>

          <h1 className="event-detail-title">{event.title}</h1>

          <div className="event-detail-info-grid">
            <div className="event-detail-info-item">
              <span className="info-icon">📅</span>
              <div>
                <strong>{startDate}</strong>
                {startTime !== '00:00' && <span>às {startTime}h{endDate ? ` — até ${endDate}` : ''}</span>}
              </div>
            </div>
            <div className="event-detail-info-item">
              <span className="info-icon">📍</span>
              <div>
                <strong>{event.city}{event.state ? `, ${event.state}` : ''}</strong>
                {event.place_name && <span>{event.place_name}</span>}
              </div>
            </div>
            {event.author_name && (
              <div className="event-detail-info-item">
                <span className="info-icon">👤</span>
                <div><strong>Organizado por</strong><span>{event.author_name}</span></div>
              </div>
            )}
          </div>

          {event.description && (
            <div className="event-detail-desc">
              <h3>Sobre o evento</h3>
              <p>{event.description}</p>
            </div>
          )}

          <div className="event-detail-actions">
            <button
              className={`btn ${favorited ? 'btn-ghost' : 'btn-primary'}`}
              onClick={toggleFavorite}
              disabled={favLoading}
            >
              {favorited ? '★ Favoritado' : '☆ Favoritar'}
            </button>
            {canEdit && (
              <Link to={`/eventos/${id}/editar`} className="btn btn-outline">Editar Evento</Link>
            )}
            <Link to="/eventos" className="btn btn-ghost">← Voltar</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
