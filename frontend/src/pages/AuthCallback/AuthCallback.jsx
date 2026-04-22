import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

export default function AuthCallback() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');
    const error = searchParams.get('error');

    if (error) {
      toast.error('Falha no login com Google. Tente novamente.');
      navigate('/login');
      return;
    }

    if (!token) {
      navigate('/login');
      return;
    }

    localStorage.setItem('moto_token', token);
    api.get('/auth/me')
      .then(r => {
        login(token, r.data);
        toast.success(`Bem-vindo, ${r.data.name.split(' ')[0]}!`);
        navigate('/');
      })
      .catch(() => {
        toast.error('Erro ao autenticar. Tente novamente.');
        navigate('/login');
      });
  }, []);

  return <div className="loading">Autenticando com Google...</div>;
}
