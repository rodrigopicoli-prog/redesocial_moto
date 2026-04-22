import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import './NewEvent.css';

const CATEGORIES = ['geral', 'concentração', 'passeio', 'show', 'trilha', 'rally', 'encontro'];
const STATES = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

export default function NewEvent() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', description: '', start_date: '', end_date: '',
    city: '', state: '', place_name: '', category: 'geral',
  });
  const [cover, setCover] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState([]);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors([]);
    setLoading(true);

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v); });
      if (cover) fd.append('cover', cover);

      const { data } = await api.post('/events', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Evento criado! Aguardando aprovação.');
      navigate(`/eventos/${data.id}`);
    } catch (err) {
      const errs = err.response?.data?.errors;
      if (errs) setErrors(errs.map(e => e.msg));
      else toast.error(err.response?.data?.error || 'Erro ao criar evento.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="new-event-wrap">
          <div style={{ marginBottom: '32px' }}>
            <h1 className="section-title">Criar Evento</h1>
            <div className="section-line" />
            <p className="section-subtitle">Preencha os dados do seu evento. Ele será revisado antes de ser publicado.</p>
          </div>

          {errors.length > 0 && (
            <div className="alert alert-error">
              {errors.map((e, i) => <div key={i}>{e}</div>)}
            </div>
          )}

          <form onSubmit={handleSubmit} className="new-event-form">
            <div className="form-group">
              <label className="form-label">Título do evento *</label>
              <input className="form-input" type="text" placeholder="Ex: Grande Encontro Moto SP 2025"
                value={form.title} onChange={e => set('title', e.target.value)} required />
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label">Data de início *</label>
                <input className="form-input" type="datetime-local"
                  value={form.start_date} onChange={e => set('start_date', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Data de término</label>
                <input className="form-input" type="datetime-local"
                  value={form.end_date} onChange={e => set('end_date', e.target.value)} />
              </div>
            </div>

            <div className="form-row-3">
              <div className="form-group">
                <label className="form-label">Cidade *</label>
                <input className="form-input" type="text" placeholder="Cidade do evento"
                  value={form.city} onChange={e => set('city', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Estado *</label>
                <select className="form-input" value={form.state} onChange={e => set('state', e.target.value)} required>
                  <option value="">Selecione</option>
                  {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Categoria</label>
                <select className="form-input" value={form.category} onChange={e => set('category', e.target.value)}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Local / Nome do lugar</label>
              <input className="form-input" type="text" placeholder="Ex: Praça Central, Parque das Nações..."
                value={form.place_name} onChange={e => set('place_name', e.target.value)} />
            </div>

            <div className="form-group">
              <label className="form-label">Descrição</label>
              <textarea className="form-input form-textarea" placeholder="Descreva o evento, atrações, programação..."
                value={form.description} onChange={e => set('description', e.target.value)} style={{ minHeight: '140px' }} />
            </div>

            <div className="form-group">
              <label className="form-label">Imagem de capa</label>
              <input className="form-input" type="file" accept="image/jpeg,image/png,image/webp"
                onChange={e => setCover(e.target.files[0])} />
              <span className="form-error" style={{ color: 'var(--text-muted)' }}>JPG, PNG ou WEBP — máximo 5MB</span>
            </div>

            <div className="new-event-actions">
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? 'Criando evento...' : 'Criar Evento'}
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)} disabled={loading}>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
