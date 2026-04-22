import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import './BandDetail.css';

export default function BandDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [band, setBand] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/bands/${id}`)
      .then(r => setBand(r.data))
      .catch(() => navigate('/bandas', { replace: true }))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return <div className="loading">Carregando banda...</div>;
  if (!band) return null;

  const canEdit = user && (user.id === band.owner_id || user.role === 'admin');

  return (
    <div className="band-detail">
      <div className="band-detail-cover">
        {band.photo_url
          ? <img src={band.photo_url} alt={band.stage_name} />
          : <div className="band-detail-cover-empty"><span>🎸</span></div>
        }
        <div className="band-detail-cover-overlay" />
      </div>

      <div className="container band-detail-content">
        <div className="band-detail-main">
          {band.status !== 'aprovado' && (
            <span className={`badge badge-${band.status === 'pendente' ? 'pending' : 'rejected'} mb`}>
              {band.status}
            </span>
          )}

          <h1 className="band-detail-name">{band.stage_name}</h1>

          <div className="band-detail-info">
            <div className="band-detail-info-item">
              <span>📍</span>
              <span>{band.city}{band.state ? `, ${band.state}` : ''}</span>
            </div>
            {band.instagram && (
              <div className="band-detail-info-item">
                <span>📸</span>
                <a href={`https://instagram.com/${band.instagram.replace('@','')}`} target="_blank" rel="noreferrer">
                  @{band.instagram.replace('@','')}
                </a>
              </div>
            )}
            {band.whatsapp && (
              <div className="band-detail-info-item">
                <span>📱</span>
                <a href={`https://wa.me/${band.whatsapp.replace(/\D/g,'')}`} target="_blank" rel="noreferrer">
                  Contato via WhatsApp
                </a>
              </div>
            )}
          </div>

          {band.description && (
            <div className="band-detail-desc">
              <h3>Sobre a banda</h3>
              <p>{band.description}</p>
            </div>
          )}

          <div className="band-detail-actions">
            {canEdit && (
              <Link to={`/bandas/${id}/editar`} className="btn btn-outline">Editar Banda</Link>
            )}
            <Link to="/bandas" className="btn btn-ghost">← Voltar</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
