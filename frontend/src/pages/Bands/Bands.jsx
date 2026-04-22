import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import BandCard from '../../components/BandCard/BandCard';
import './Bands.css';

const STATES = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

export default function Bands() {
  const [bands, setBands] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  const page = parseInt(searchParams.get('page') || '1');
  const state = searchParams.get('state') || '';

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 12 });
    if (state) params.set('state', state);

    api.get(`/bands?${params}`)
      .then(r => { setBands(r.data.bands || []); setTotal(r.data.total || 0); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, state]);

  const totalPages = Math.ceil(total / 12);

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="bands-header">
          <h1 className="section-title">Bandas</h1>
          <div className="section-line" />
          <p className="section-subtitle">{total} banda{total !== 1 ? 's' : ''} cadastrada{total !== 1 ? 's' : ''}</p>
        </div>

        <div className="bands-filters">
          <select className="form-input" value={state}
            onChange={e => {
              const p = new URLSearchParams(searchParams);
              if (e.target.value) p.set('state', e.target.value); else p.delete('state');
              p.delete('page');
              setSearchParams(p);
            }}>
            <option value="">Todos os estados</option>
            {STATES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="loading">Carregando bandas...</div>
        ) : bands.length === 0 ? (
          <div className="empty-state">
            <h3>Nenhuma banda encontrada</h3>
            <p>Seja o primeiro a cadastrar sua banda!</p>
          </div>
        ) : (
          <div className="grid-3">
            {bands.map(b => <BandCard key={b.id} band={b} />)}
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
