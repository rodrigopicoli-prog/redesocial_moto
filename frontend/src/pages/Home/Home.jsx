import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import EventCard from '../../components/EventCard/EventCard';
import BandCard from '../../components/BandCard/BandCard';
import './Home.css';

export default function Home() {
  const [events, setEvents] = useState([]);
  const [bands, setBands] = useState([]);

  useEffect(() => {
    api.get('/events?limit=6').then(r => setEvents(r.data.events || [])).catch(() => {});
    api.get('/bands?limit=6').then(r => setBands(r.data.bands || [])).catch(() => {});
  }, []);

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="container hero-content">
          <div className="hero-badge">🏍 COMUNIDADE MOTOCICLISTAS</div>
          <h1 className="hero-title">
            Onde a <span>estrada</span><br />nos une.
          </h1>
          <p className="hero-subtitle">
            Encontre eventos, descubra bandas e conecte-se com motociclistas de todo o Brasil.
          </p>
          <div className="hero-actions">
            <Link to="/eventos" className="btn btn-primary btn-lg">Ver Eventos</Link>
            <Link to="/cadastro" className="btn btn-outline btn-lg">Criar Conta</Link>
          </div>
          <div className="hero-stats">
            <div className="hero-stat"><strong>Eventos</strong><span>Agenda completa</span></div>
            <div className="hero-stat-divider" />
            <div className="hero-stat"><strong>Bandas</strong><span>Rock na estrada</span></div>
            <div className="hero-stat-divider" />
            <div className="hero-stat"><strong>Comunidade</strong><span>Sem fronteiras</span></div>
          </div>
        </div>
      </section>

      {/* Events */}
      {events.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <div>
                <h2 className="section-title">Próximos Eventos</h2>
                <div className="section-line" />
              </div>
              <Link to="/eventos" className="btn btn-outline btn-sm">Ver todos</Link>
            </div>
            <div className="grid-3">
              {events.map(ev => <EventCard key={ev.id} event={ev} />)}
            </div>
          </div>
        </section>
      )}

      {/* Proposal */}
      <section className="section home-proposal">
        <div className="container">
          <div className="proposal-grid">
            <div>
              <span className="proposal-eyebrow">Para quê serve?</span>
              <h2 className="section-title">Uma plataforma<br />feita para quem<br />ama a estrada.</h2>
              <div className="section-line" />
              <p className="proposal-text">
                MotoRede é o ponto de encontro dos motociclistas brasileiros. Aqui você acompanha os melhores eventos, conhece bandas que tocam nos encontros, e conecta-se com a comunidade.
              </p>
              <Link to="/cadastro" className="btn btn-primary" style={{ marginTop: '24px' }}>Fazer parte agora</Link>
            </div>
            <div className="proposal-features">
              {[
                { icon: '📅', title: 'Agenda de Eventos', desc: 'Encontros, passeios, concentrações e shows em todo o Brasil.' },
                { icon: '🎸', title: 'Bandas & Shows', desc: 'Descubra quais bandas vão tocar no próximo evento.' },
                { icon: '🤝', title: 'Comunidade', desc: 'Conecte-se, favorite eventos e acompanhe a cena.' },
                { icon: '📝', title: 'Crie Eventos', desc: 'Organize seu próprio encontro e divulgue para toda a rede.' },
              ].map((f) => (
                <div key={f.title} className="proposal-feature">
                  <span className="proposal-feature-icon">{f.icon}</span>
                  <div>
                    <strong>{f.title}</strong>
                    <p>{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bands */}
      {bands.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <div>
                <h2 className="section-title">Bandas em Destaque</h2>
                <div className="section-line" />
              </div>
              <Link to="/bandas" className="btn btn-outline btn-sm">Ver todas</Link>
            </div>
            <div className="grid-3">
              {bands.map(b => <BandCard key={b.id} band={b} />)}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="section home-cta">
        <div className="container home-cta-inner">
          <h2 className="section-title">Pronto para<br />entrar na estrada?</h2>
          <p>Crie sua conta gratuitamente e faça parte da maior comunidade de motociclistas do Brasil.</p>
          <Link to="/cadastro" className="btn btn-primary btn-lg">Criar conta grátis</Link>
        </div>
      </section>
    </div>
  );
}
