import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Button, Input, ErrorBanner } from '../components/ui';
import toast from 'react-hot-toast';

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: '1rem' }}>
      <div style={{ position: 'fixed', top: '15%', left: '50%', transform: 'translateX(-50%)', width: 500, height: 500, background: 'var(--primary)', opacity: 0.04, borderRadius: '50%', filter: 'blur(100px)', pointerEvents: 'none' }} />
      <div style={{ width: '100%', maxWidth: 420, animation: 'fadeIn 0.35s ease' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: 50, height: 50, background: 'linear-gradient(135deg,var(--primary),#8b5cf6)', borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <Mail size={24} color="#fff" />
          </div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.25rem' }}>{title}</h1>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>{subtitle}</p>
        </div>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '2rem' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const e: Record<string, string> = {};
    if (!email) e.email = 'Email required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email';
    if (!password) e.password = 'Password required';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err: any) {
      setServerError(err?.response?.data?.message || err?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <AuthShell title="Sign in" subtitle="Welcome back to BulkMail Sender">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <Input label="Email" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} error={errors.email} />
        <div style={{ position: 'relative' }}>
          <Input label="Password" type={showPass ? 'text' : 'password'} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} error={errors.password} />
          <button type="button" onClick={() => setShowPass(p => !p)} style={{ position: 'absolute', right: 10, top: 28, background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer' }}>
            {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        <ErrorBanner message={serverError} />
        <Button type="submit" loading={loading} size="lg" style={{ width: '100%', justifyContent: 'center', marginTop: '0.25rem' }}>Sign In</Button>
        <p style={{ textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-dim)' }}>
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Name required';
    if (!email) e.email = 'Email required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email';
    if (!password) e.password = 'Password required';
    else if (password.length < 6) e.password = 'Min 6 characters';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      await register(name, email, password);
      toast.success('Account created!');
      navigate('/dashboard');
    } catch (err: any) {
      setServerError(err?.response?.data?.message || err?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <AuthShell title="Create account" subtitle="Get started with BulkMail Sender">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <Input label="Full Name" placeholder="John Doe" value={name} onChange={e => setName(e.target.value)} error={errors.name} />
        <Input label="Email" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} error={errors.email} />
        <div style={{ position: 'relative' }}>
          <Input label="Password" type={showPass ? 'text' : 'password'} placeholder="Min 6 characters" value={password} onChange={e => setPassword(e.target.value)} error={errors.password} />
          <button type="button" onClick={() => setShowPass(p => !p)} style={{ position: 'absolute', right: 10, top: 28, background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer' }}>
            {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        <ErrorBanner message={serverError} />
        <Button type="submit" loading={loading} size="lg" style={{ width: '100%', justifyContent: 'center', marginTop: '0.25rem' }}>Create Account</Button>
        <p style={{ textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-dim)' }}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
