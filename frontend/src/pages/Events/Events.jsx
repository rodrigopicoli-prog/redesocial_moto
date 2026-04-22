import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import EventCard from '../../components/EventCard/EventCard';
import './Events.css';

const CATEGORIES = ['geral', 'concentração', 'passeio', 'show', 'trilha', 'rally', 'encontro'];
const STATES = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

export default function Events() {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  const page = parseInt(searchParams.get('page') || '1');
  const category = searchParams.get('category') || '';
  const state = searchParams.get('state') || '';

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 12 });
    if (category) params.set('category', category);
    if (state) params.set('state', state);

    api.get(`/events?${params}`)
      .then(r => { setEvents(r.data.events || []); setTotal(r.data.total || 0); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, category, state]);

  function setFilter(key, val) {
    const p = new URLSearchParams(searchParams);
    if (val) p.set(key, val); else p.delete(key);
    p.delete('page');
    setSearchParams(p);
  }

  const totalPages = Math.ceil(total / 12);

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="events-header">
          <div>
            <h1 className="section-title">Eventos</h1>
            <div className="section-line" />
            <p className="section-subtitle">{total} evento{total !== 1 ? 's' : ''} encontrado{total !== 1 ? 's' : ''}</p>
          </div>
        </div>

        <div className="events-filters">
          <select className="form-input" value={category} onChange={e => setFilter('category', e.target.value)}>
            <option value="">Todas as categorias</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
          <select className="form-input" value={state} onChange={e => setFilter('state', e.target.value)}>
            <option value="">Todos os estados</option>
            {STATES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          {(category || state) && (
            <button className="btn btn-ghost btn-sm" onClick={() => { setFilter('category', ''); setFilter('state', ''); }}>
              Limpar filtros
            </button>
          )}
        </div>

        {loading ? (
          <div className="loading">Carregando eventos...</div>
        ) : events.length === 0 ? (
          <div className="empty-state">
            <h3>Nenhum evento encontrado</h3>
            <p>Tente outros filtros ou volte em breve.</p>
          </div>
        ) : (
          <div className="grid-3">
            {events.map(ev => <EventCard key={ev.id} event={ev} />)}
          </div>
        )}

        {totalPages > 1 && (
          <div className="pagination">
            <button className="btn btn-ghost btn-sm" disabled={page <= 1}
              onClick={() => { const p = new URLSearchParams(searchParams); p.set('page', page - 1); setSearchParams(p); }}>
              ← Anterior
            </button>
            <span className="pagination-info">Página {page} de {totalPages}</span>
            <button className="btn btn-ghost btn-sm" disabled={page >= totalPages}
              onClick={() => { const p = new URLSearchParams(searchParams); p.set('page', page + 1); setSearchParams(p); }}>
              Próxima →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
