import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Send, Settings, FileText, Calendar, LogOut, Mail } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const nav = [
  { to: '/dashboard', icon: <LayoutDashboard size={17} />, label: 'Dashboard' },
  { to: '/send', icon: <Send size={17} />, label: 'Send Email' },
  { to: '/config', icon: <Settings size={17} />, label: 'SMTP Config' },
  { to: '/reports', icon: <FileText size={17} />, label: 'Reports' },
  { to: '/scheduled', icon: <Calendar size={17} />, label: 'Scheduled' },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{ width: 220, minHeight: '100vh', background: 'var(--bg2)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', padding: '1.25rem 0', position: 'sticky', top: 0, height: '100vh', overflowY: 'auto' }}>
        {/* Logo */}
        <div style={{ padding: '0 1.25rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg,var(--primary),#8b5cf6)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Mail size={18} color="#fff" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem', lineHeight: 1.2 }}>BulkMail</div>
              <div style={{ fontSize: '0.67rem', color: 'var(--text-muted)', letterSpacing: '0.04em' }}>SENDER PRO</div>
            </div>
          </div>
        </div>
        {/* Nav */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.15rem', padding: '0 0.75rem' }}>
          {nav.map(item => (
            <NavLink key={item.to} to={item.to} style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.6rem 0.9rem',
              borderRadius: 'var(--radius-sm)', color: isActive ? '#fff' : 'var(--text-dim)',
              background: isActive ? 'var(--primary)' : 'transparent',
              fontSize: '0.85rem', fontWeight: isActive ? 600 : 400, transition: 'all 0.18s', textDecoration: 'none',
            })}>
              {item.icon}{item.label}
            </NavLink>
          ))}
        </nav>
        {/* User */}
        <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--border)', marginTop: '1rem' }}>
          <div style={{ marginBottom: '0.75rem' }}>
            <div style={{ fontWeight: 600, fontSize: '0.83rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
          </div>
          <button onClick={logout} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--danger-dim)', color: 'var(--danger)', border: 'none', borderRadius: 'var(--radius-sm)', padding: '0.5rem 0.75rem', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 500, width: '100%' }}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>
      {/* Main */}
      <main style={{ flex: 1, padding: '2rem', overflowY: 'auto', minHeight: '100vh' }}>
        {children}
      </main>
    </div>
  );
}
