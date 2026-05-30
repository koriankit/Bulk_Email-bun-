import type { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

// ── Button ────────────────────────────────────────────
type BtnVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'success' | 'warning';
interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant; size?: 'sm' | 'md' | 'lg'; loading?: boolean;
}
export function Button({ variant = 'primary', size = 'md', loading, children, disabled, style, ...rest }: BtnProps) {
  const pad = { sm: '0.38rem 0.85rem', md: '0.55rem 1.2rem', lg: '0.7rem 1.5rem' }[size];
  const fs = { sm: '0.78rem', md: '0.875rem', lg: '1rem' }[size];
  const vs: Record<BtnVariant, React.CSSProperties> = {
    primary: { background: 'var(--primary)', color: '#fff' },
    secondary: { background: 'var(--bg3)', color: 'var(--text)', border: '1px solid var(--border)' },
    danger: { background: 'var(--danger)', color: '#fff' },
    ghost: { background: 'transparent', color: 'var(--text-dim)', border: '1px solid var(--border)' },
    success: { background: 'var(--success)', color: '#fff' },
    warning: { background: 'var(--warning)', color: '#000' },
  };
  return (
    <button disabled={disabled || loading}
      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: pad, fontSize: fs,
        fontFamily: 'Inter,sans-serif', fontWeight: 500, border: 'none',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        borderRadius: 'var(--radius-sm)', transition: 'all 0.2s',
        opacity: disabled || loading ? 0.6 : 1, ...vs[variant], ...style }}
      {...rest}>
      {loading && <span style={{ width: 13, height: 13, border: '2px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block', flexShrink: 0 }} />}
      {children}
    </button>
  );
}

// ── Card ──────────────────────────────────────────────
export function Card({ children, style }: { children: ReactNode; style?: React.CSSProperties }) {
  return <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '1.5rem', ...style }}>{children}</div>;
}

// ── Input ─────────────────────────────────────────────
interface InputProps extends InputHTMLAttributes<HTMLInputElement> { label?: string; error?: string; hint?: string; }
export function Input({ label, error, hint, style, ...rest }: InputProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
      {label && <label style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 500 }}>{label}</label>}
      <input style={{ background: 'var(--bg3)', border: `1px solid ${error ? 'var(--danger)' : 'var(--border)'}`, borderRadius: 'var(--radius-sm)', color: 'var(--text)', padding: '0.6rem 0.9rem', fontSize: '0.875rem', fontFamily: 'Inter,sans-serif', outline: 'none', width: '100%', transition: 'border-color 0.2s', ...style }}
        onFocus={e => { e.target.style.borderColor = 'var(--primary)'; }}
        onBlur={e => { e.target.style.borderColor = error ? 'var(--danger)' : 'var(--border)'; }}
        {...rest} />
      {error && <span style={{ fontSize: '0.73rem', color: 'var(--danger)' }}>{error}</span>}
      {hint && !error && <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>{hint}</span>}
    </div>
  );
}

// ── Textarea ──────────────────────────────────────────
interface TAProps extends TextareaHTMLAttributes<HTMLTextAreaElement> { label?: string; error?: string; }
export function Textarea({ label, error, style, ...rest }: TAProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
      {label && <label style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 500 }}>{label}</label>}
      <textarea style={{ background: 'var(--bg3)', border: `1px solid ${error ? 'var(--danger)' : 'var(--border)'}`, borderRadius: 'var(--radius-sm)', color: 'var(--text)', padding: '0.6rem 0.9rem', fontSize: '0.875rem', fontFamily: 'Inter,sans-serif', outline: 'none', width: '100%', resize: 'vertical', ...style }}
        onFocus={e => { e.target.style.borderColor = 'var(--primary)'; }}
        onBlur={e => { e.target.style.borderColor = error ? 'var(--danger)' : 'var(--border)'; }}
        {...rest} />
      {error && <span style={{ fontSize: '0.73rem', color: 'var(--danger)' }}>{error}</span>}
    </div>
  );
}

// ── Select ────────────────────────────────────────────
interface SelProps extends SelectHTMLAttributes<HTMLSelectElement> { label?: string; error?: string; options: { value: string | number; label: string }[]; }
export function Select({ label, error, options, style, ...rest }: SelProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
      {label && <label style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 500 }}>{label}</label>}
      <select style={{ background: 'var(--bg3)', border: `1px solid ${error ? 'var(--danger)' : 'var(--border)'}`, borderRadius: 'var(--radius-sm)', color: 'var(--text)', padding: '0.6rem 0.9rem', fontSize: '0.875rem', fontFamily: 'Inter,sans-serif', outline: 'none', width: '100%', cursor: 'pointer', ...style }} {...rest}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {error && <span style={{ fontSize: '0.73rem', color: 'var(--danger)' }}>{error}</span>}
    </div>
  );
}

// ── Badge ─────────────────────────────────────────────
type BadgeV = 'success' | 'danger' | 'warning' | 'info' | 'default';
export function Badge({ children, variant = 'default' }: { children: ReactNode; variant?: BadgeV }) {
  const c: Record<BadgeV, [string, string]> = {
    success: ['var(--success-dim)', 'var(--success)'], danger: ['var(--danger-dim)', 'var(--danger)'],
    warning: ['var(--warning-dim)', 'var(--warning)'], info: ['var(--info-dim)', 'var(--info)'],
    default: ['var(--bg3)', 'var(--text-dim)'],
  };
  const [bg, color] = c[variant];
  return <span style={{ background: bg, color, padding: '0.2rem 0.6rem', borderRadius: 99, fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.03em', display: 'inline-block' }}>{children}</span>;
}

// ── Spinner ───────────────────────────────────────────
export function Spinner({ size = 24, color = 'var(--primary)' }: { size?: number; color?: string }) {
  return <span style={{ width: size, height: size, border: `2px solid ${color}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />;
}

// ── Modal ─────────────────────────────────────────────
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }} onClick={onClose}>
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '1.5rem', maxWidth: 560, width: '100%', animation: 'fadeIn 0.2s ease', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
        {title && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontWeight: 600, fontSize: '1rem' }}>{title}</h3>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', fontSize: '1.1rem' }}>✕</button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

// ── ProgressBar ───────────────────────────────────────
export function ProgressBar({ value, max, color = 'var(--primary)' }: { value: number; max: number; color?: string }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div style={{ background: 'var(--bg3)', borderRadius: 99, height: 8, overflow: 'hidden' }}>
      <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 99, transition: 'width 0.4s ease' }} />
    </div>
  );
}

// ── StatsCard ─────────────────────────────────────────
export function StatsCard({ label, value, icon, color = 'var(--primary)' }: { label: string; value: string | number; icon: ReactNode; color?: string }) {
  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.73rem', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
          <p style={{ fontSize: '1.75rem', fontWeight: 700, color }}>{value}</p>
        </div>
        <div style={{ background: color + '22', padding: '0.6rem', borderRadius: 'var(--radius-sm)', color }}>{icon}</div>
      </div>
    </Card>
  );
}

// ── EmptyState ────────────────────────────────────────
export function EmptyState({ icon, title, description }: { icon: ReactNode; title: string; description?: string }) {
  return (
    <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-dim)' }}>
      <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>{icon}</div>
      <p style={{ fontWeight: 600, marginBottom: '0.3rem', color: 'var(--text)' }}>{title}</p>
      {description && <p style={{ fontSize: '0.83rem' }}>{description}</p>}
    </div>
  );
}

// ── ErrorBanner ───────────────────────────────────────
export function ErrorBanner({ message }: { message: string }) {
  if (!message) return null;
  return <div style={{ background: 'var(--danger-dim)', border: '1px solid var(--danger)', borderRadius: 'var(--radius-sm)', padding: '0.65rem 1rem', color: 'var(--danger)', fontSize: '0.83rem' }}>{message}</div>;
}

// ── InfoRow ───────────────────────────────────────────
export function InfoRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem' }}>
      <span style={{ color: 'var(--text-muted)' }}>{icon}</span>
      <span style={{ color: 'var(--text-muted)' }}>{label}:</span>
      <span style={{ color: 'var(--text-dim)' }}>{value}</span>
    </div>
  );
}
