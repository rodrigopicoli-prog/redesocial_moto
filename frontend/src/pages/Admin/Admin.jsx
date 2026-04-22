import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import './Admin.css';

const STATUS_OPTS = ['aprovado', 'reprovado', 'oculto', 'pendente'];

function StatusSelect({ value, onChange }) {
  return (
    <select className="form-input admin-status-select" value={value} onChange={e => onChange(e.target.value)}>
      {STATUS_OPTS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
    </select>
  );
}

export default function Admin() {
  const [tab, setTab] = useState('events');
  const [events, setEvents] = useState([]);
  const [bands, setBands] = useState([]);
  const [evFilter, setEvFilter] = useState('pendente');
  const [bdFilter, setBdFilter] = useState('pendente');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (tab === 'events') {
      setLoading(true);
      api.get(`/events?status=${evFilter}&limit=50`)
        .then(r => setEvents(r.data.events || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [tab, evFilter]);

  useEffect(() => {
    if (tab === 'bands') {
      setLoading(true);
      api.get(`/bands?status=${bdFilter}&limit=50`)
        .then(r => setBands(r.data.bands || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [tab, bdFilter]);

  async function changeEventStatus(id, status) {
    try {
      await api.patch(`/events/${id}/status`, { status });
      setEvents(prev => prev.filter(e => e.id !== id));
      toast.success(`Evento ${status}`);
    } catch {
      toast.error('Erro ao atualizar status');
    }
  }

  async function changeBandStatus(id, status) {
    try {
      await api.patch(`/bands/${id}/status`, { status });
      setBands(prev => prev.filter(b => b.id !== id));
      toast.success(`Banda ${status}`);
    } catch {
      toast.error('Erro ao atualizar status');
    }
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <div style={{ marginBottom: '32px' }}>
          <h1 className="section-title">Painel Admin</h1>
          <div className="section-line" />
        </div>

        <div className="admin-tabs">
          <button className={`admin-tab ${tab === 'events' ? 'active' : ''}`} onClick={() => setTab('events')}>
            Eventos
          </button>
          <button className={`admin-tab ${tab === 'bands' ? 'active' : ''}`} onClick={() => setTab('bands')}>
            Bandas
          </button>
        </div>

        {tab === 'events' && (
          <div>
            <div className="admin-filter-bar">
              <span className="admin-filter-label">Filtrar por status:</span>
              {STATUS_OPTS.map(s => (
                <button key={s} className={`btn btn-sm ${evFilter === s ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setEvFilter(s)}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>

            {loading ? <div className="loading">Carregando...</div> : events.length === 0 ? (
              <div className="empty-state"><h3>Nenhum evento com status "{evFilter}"</h3></div>
            ) : (
              <div className="admin-table">
                <div className="admin-table-header">
                  <span>Evento</span>
                  <span>Local</span>
                  <span>Data</span>
                  <span>Ação</span>
                </div>
                {events.map(ev => (
                  <div key={ev.id} className="admin-table-row">
                    <div className="admin-item-info">
                      <strong>{ev.title}</strong>
                      <span className="admin-item-author">por {ev.author_name}</span>
                    </div>
                    <span className="admin-item-meta">{ev.city}, {ev.state}</span>
                    <span className="admin-item-meta">
                      {ev.start_date ? new Date(ev.start_date).toLocaleDateString('pt-BR') : '—'}
                    </span>
                    <div className="admin-actions">
                      <button className="btn btn-sm btn-primary" onClick={() => changeEventStatus(ev.id, 'aprovado')}>Aprovar</button>
                      <button className="btn btn-sm btn-ghost" onClick={() => changeEventStatus(ev.id, 'reprovado')}>Reprovar</button>
                      <button className="btn btn-sm btn-ghost" onClick={() => changeEventStatus(ev.id, 'oculto')}>Ocultar</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'bands' && (
          <div>
            <div className="admin-filter-bar">
              <span className="admin-filter-label">Filtrar por status:</span>
              {STATUS_OPTS.map(s => (
                <button key={s} className={`btn btn-sm ${bdFilter === s ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setBdFilter(s)}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>

            {loading ? <div className="loading">Carregando...</div> : bands.length === 0 ? (
              <div className="empty-state"><h3>Nenhuma banda com status "{bdFilter}"</h3></div>
            ) : (
              <div className="admin-table">
                <div className="admin-table-header">
                  <span>Banda</span>
                  <span>Local</span>
                  <span>Responsável</span>
                  <span>Ação</span>
                </div>
                {bands.map(b => (
                  <div key={b.id} className="admin-table-row">
                    <div className="admin-item-info">
                      <strong>{b.stage_name}</strong>
                    </div>
                    <span className="admin-item-meta">{b.city}, {b.state}</span>
                    <span className="admin-item-meta">{b.owner_name}</span>
                    <div className="admin-actions">
                      <button className="btn btn-sm btn-primary" onClick={() => changeBandStatus(b.id, 'aprovado')}>Aprovar</button>
                      <button className="btn btn-sm btn-ghost" onClick={() => changeBandStatus(b.id, 'reprovado')}>Reprovar</button>
                      <button className="btn btn-sm btn-ghost" onClick={() => changeBandStatus(b.id, 'oculto')}>Ocultar</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
