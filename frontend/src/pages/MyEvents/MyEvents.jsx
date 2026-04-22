import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import EventCard from '../../components/EventCard/EventCard';
import './MyEvents.css';

export default function MyEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/events/my')
      .then(r => setEvents(r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-wrapper">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 className="section-title">Meus Eventos</h1>
            <div className="section-line" />
          </div>
          <Link to="/novo-evento" className="btn btn-primary">+ Criar Evento</Link>
        </div>

        {loading ? (
          <div className="loading">Carregando seus eventos...</div>
        ) : events.length === 0 ? (
          <div className="empty-state">
            <h3>Você ainda não criou eventos</h3>
            <p>Que tal organizar o próximo encontro?</p>
            <Link to="/novo-evento" className="btn btn-primary" style={{ marginTop: '20px' }}>Criar primeiro evento</Link>
          </div>
        ) : (
          <div className="grid-3">
            {events.map(ev => <EventCard key={ev.id} event={ev} showStatus />)}
          </div>
        )}
      </div>
    </div>
  );
}
