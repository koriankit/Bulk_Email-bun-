import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { DashboardPage } from './pages/DashboardPage';
import { SendEmailPage } from './pages/SendEmailPage';
import { ConfigPage } from './pages/ConfigPage';
import { ReportsPage } from './pages/ReportsPage';
import { ScheduledPage } from './pages/ScheduledPage';
import { Spinner } from './components/ui';

function Protected({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Spinner size={40} /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return <AppLayout>{children}</AppLayout>;
}

function Public({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Spinner size={40} /></div>;
  if (user) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login"     element={<Public><LoginPage /></Public>} />
      <Route path="/register"  element={<Public><RegisterPage /></Public>} />
      <Route path="/dashboard" element={<Protected><DashboardPage /></Protected>} />
      <Route path="/send"      element={<Protected><SendEmailPage /></Protected>} />
      <Route path="/config"    element={<Protected><ConfigPage /></Protected>} />
      <Route path="/reports"   element={<Protected><ReportsPage /></Protected>} />
      <Route path="/scheduled" element={<Protected><ScheduledPage /></Protected>} />
      <Route path="*"          element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{
          style: { background: 'var(--bg2)', color: 'var(--text)', border: '1px solid var(--border)', fontFamily: 'Inter,sans-serif', fontSize: '0.85rem' },
          success: { iconTheme: { primary: 'var(--success)', secondary: 'var(--bg2)' } },
          error:   { iconTheme: { primary: 'var(--danger)',  secondary: 'var(--bg2)' } },
        }} />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
