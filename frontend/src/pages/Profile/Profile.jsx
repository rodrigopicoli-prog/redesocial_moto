import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import './Profile.css';

const PROFILE_TYPES = ['motociclista', 'banda', 'organizador'];
const STATES = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

export default function Profile() {
  const { user, loadUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    city: user?.city || '',
    state: user?.state || '',
    profile_type: user?.profile_type || 'motociclista',
    bio: user?.bio || '',
  });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/auth/profile', form);
      await loadUser();
      toast.success('Perfil atualizado!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao salvar perfil.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="profile-layout">
          <div className="profile-sidebar">
            <div className="profile-avatar-wrap">
              {user?.avatar_url
                ? <img src={user.avatar_url} alt={user.name} className="profile-avatar" />
                : <div className="profile-avatar-placeholder">{user?.name?.[0]?.toUpperCase()}</div>
              }
            </div>
            <h2 className="profile-name">{user?.name}</h2>
            <span className="badge badge-pending profile-type-badge">{user?.profile_type || 'motociclista'}</span>
            <p className="profile-email">{user?.email}</p>
            {user?.auth_provider === 'google' && (
              <span className="profile-provider">Login via Google</span>
            )}
          </div>

          <div className="profile-form-wrap">
            <h1 className="section-title">Meu Perfil</h1>
            <div className="section-line" style={{ marginBottom: '28px' }} />

            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Nome</label>
                  <input className="form-input" type="text" value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Telefone</label>
                  <input className="form-input" type="tel" placeholder="(00) 00000-0000" value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Cidade</label>
                  <input className="form-input" type="text" placeholder="Sua cidade" value={form.city}
                    onChange={e => setForm({ ...form, city: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Estado</label>
                  <select className="form-input" value={form.state} onChange={e => setForm({ ...form, state: e.target.value })}>
                    <option value="">Selecione</option>
                    {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Tipo de perfil</label>
                <select className="form-input" value={form.profile_type} onChange={e => setForm({ ...form, profile_type: e.target.value })}>
                  {PROFILE_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea className="form-input form-textarea" placeholder="Conte um pouco sobre você..." value={form.bio}
                  onChange={e => setForm({ ...form, bio: e.target.value })} />
              </div>

              <button className="btn btn-primary" disabled={loading}>
                {loading ? 'Salvando...' : 'Salvar alterações'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
