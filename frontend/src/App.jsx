import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/Layout/Layout';
import PrivateRoute from './components/PrivateRoute/PrivateRoute';

import Home from './pages/Home/Home';
import Events from './pages/Events/Events';
import EventDetail from './pages/EventDetail/EventDetail';
import Bands from './pages/Bands/Bands';
import BandDetail from './pages/BandDetail/BandDetail';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import Profile from './pages/Profile/Profile';
import MyEvents from './pages/MyEvents/MyEvents';
import NewEvent from './pages/NewEvent/NewEvent';
import Admin from './pages/Admin/Admin';
import AuthCallback from './pages/AuthCallback/AuthCallback';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="eventos" element={<Events />} />
            <Route path="eventos/:id" element={<EventDetail />} />
            <Route path="bandas" element={<Bands />} />
            <Route path="bandas/:id" element={<BandDetail />} />
            <Route path="login" element={<Login />} />
            <Route path="cadastro" element={<Register />} />
            <Route path="auth/callback" element={<AuthCallback />} />

            <Route element={<PrivateRoute />}>
              <Route path="perfil" element={<Profile />} />
              <Route path="meus-eventos" element={<MyEvents />} />
              <Route path="novo-evento" element={<NewEvent />} />
            </Route>

            <Route element={<PrivateRoute adminOnly />}>
              <Route path="admin" element={<Admin />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
