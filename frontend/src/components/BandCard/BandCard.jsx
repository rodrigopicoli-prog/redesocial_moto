import { Link } from 'react-router-dom';
import './BandCard.css';

export default function BandCard({ band, showStatus = false }) {
  const statusLabel = {
    pendente: 'Pendente',
    aprovado: 'Aprovado',
    reprovado: 'Reprovado',
    oculto: 'Oculto',
  };

  return (
    <Link to={`/bandas/${band.id}`} className="band-card card">
      <div className="band-card-photo">
        {band.photo_url
          ? <img src={band.photo_url} alt={band.stage_name} />
          : <div className="band-card-photo-placeholder"><span>🎸</span></div>
        }
        {showStatus && (
          <span className={`badge badge-${band.status === 'aprovado' ? 'approved' : band.status === 'pendente' ? 'pending' : band.status === 'reprovado' ? 'rejected' : 'hidden'} band-card-status`}>
            {statusLabel[band.status]}
          </span>
        )}
      </div>
      <div className="band-card-body">
        <h3 className="band-card-name">{band.stage_name}</h3>
        <p className="band-card-location">
          📍 {band.city}{band.state ? `, ${band.state}` : ''}
        </p>
        {band.description && (
          <p className="band-card-desc">{band.description.slice(0, 80)}{band.description.length > 80 ? '...' : ''}</p>
        )}
      </div>
    </Link>
  );
}
