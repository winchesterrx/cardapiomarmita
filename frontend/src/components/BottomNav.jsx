import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Package, Lock } from 'lucide-react';
import { useUser } from '../context/UserContext';

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { activeOrder } = useUser();

  return (
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      background: 'var(--surface)',
      borderTop: '1px solid var(--border-light)',
      display: 'flex',
      justifyContent: 'space-around',
      alignItems: 'center',
      padding: '0.75rem 0',
      paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))',
      zIndex: 50,
      boxShadow: '0 -4px 12px rgba(0,0,0,0.05)'
    }}>
      <button
        onClick={() => navigate('/')}
        style={{
          background: 'none', border: 'none', padding: '0.5rem',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem',
          color: location.pathname === '/' ? 'var(--primary)' : 'var(--text-muted)',
          cursor: 'pointer', transition: 'color 0.2s', flex: 1
        }}
      >
        <Home size={24} />
        <span style={{ fontSize: '0.75rem', fontWeight: location.pathname === '/' ? 700 : 500 }}>Início</span>
      </button>

      <button
        onClick={() => navigate('/meus-pedidos')}
        style={{
          background: 'none', border: 'none', padding: '0.5rem',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem',
          color: location.pathname === '/meus-pedidos' ? 'var(--primary)' : 'var(--text-muted)',
          cursor: 'pointer', transition: 'color 0.2s', flex: 1, position: 'relative'
        }}
      >
        <div style={{ position: 'relative' }}>
          <Package size={24} />
          {activeOrder && (
            <div style={{ position: 'absolute', top: -2, right: -2, width: 10, height: 10, borderRadius: '50%', background: '#10b981', border: '2px solid var(--surface)' }}></div>
          )}
        </div>
        <span style={{ fontSize: '0.75rem', fontWeight: location.pathname === '/meus-pedidos' ? 700 : 500 }}>Pedidos</span>
      </button>

      <button
        onClick={() => navigate('/admin')}
        style={{
          background: 'none', border: 'none', padding: '0.5rem',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem',
          color: location.pathname.startsWith('/admin') ? 'var(--primary)' : 'var(--text-muted)',
          cursor: 'pointer', transition: 'color 0.2s', flex: 1
        }}
      >
        <Lock size={24} />
        <span style={{ fontSize: '0.75rem', fontWeight: location.pathname.startsWith('/admin') ? 700 : 500 }}>Admin</span>
      </button>
    </div>
  );
}
