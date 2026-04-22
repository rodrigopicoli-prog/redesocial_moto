import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="footer-logo">⚙ MOTO<span>REDE</span></span>
          <p>A rede social dos motociclistas brasileiros.</p>
        </div>
        <div className="footer-links">
          <div>
            <strong>Explorar</strong>
            <Link to="/eventos">Eventos</Link>
            <Link to="/bandas">Bandas</Link>
          </div>
          <div>
            <strong>Conta</strong>
            <Link to="/login">Entrar</Link>
            <Link to="/cadastro">Cadastrar</Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">
          <span>© {new Date().getFullYear()} MotoRede — Feito para quem ama a estrada</span>
        </div>
      </div>
    </footer>
  );
}
