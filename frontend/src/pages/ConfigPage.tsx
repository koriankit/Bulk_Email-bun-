import { useState, useEffect, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, CheckCircle, Wifi, Star } from 'lucide-react';
import { configApi } from '../api/client';
import { Button, Input, Select, Card, Modal, Badge, EmptyState, Spinner } from '../components/ui';
import type { SmtpConfig } from '../types';
import toast from 'react-hot-toast';

const EMPTY = { name: '', host: '', port: '587', secure: 'false', user: '', pass: '', fromEmail: '', fromName: '', isDefault: false };

export function ConfigPage() {
  const [configs, setConfigs] = useState<SmtpConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SmtpConfig | null>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const load = async () => {
    setLoading(true);
    try {
      const res = await configApi.getAll();
      setConfigs(res.data?.userConfigs || []);
    } catch { toast.error('Failed to load configs'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditing(null); setForm({ ...EMPTY }); setErrors({}); setTestResult(null); setModalOpen(true); };
  const openEdit = (c: SmtpConfig) => {
    setEditing(c);
    setForm({ name: c.name, host: c.host, port: String(c.port), secure: String(c.secure), user: c.user, pass: '', fromEmail: c.fromEmail, fromName: c.fromName || '', isDefault: c.isDefault });
    setErrors({}); setTestResult(null); setModalOpen(true);
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!form.host.trim()) e.host = 'Required';
    if (!form.port || isNaN(Number(form.port))) e.port = 'Invalid';
    if (!form.user.trim()) e.user = 'Required';
    if (!editing && !form.pass.trim()) e.pass = 'Required';
    if (!form.fromEmail.trim()) e.fromEmail = 'Required';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleTest = async () => {
    if (!form.host || !form.user || !form.pass) {
      toast.error('Fill host, user and password to test');
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      await configApi.test({ host: form.host, port: Number(form.port), secure: form.secure === 'true', user: form.user, pass: form.pass });
      setTestResult({ ok: true, msg: '✅ Connection successful!' });
    } catch (err: any) {
      setTestResult({ ok: false, msg: err?.response?.data?.message || '❌ Connection failed' });
    }
    setTesting(false);
  };

  const handleSave = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      // Backend expects: name, host, port, secure, user, pass, fromEmail, fromName, isDefault
      const payload: any = { name: form.name, host: form.host, port: Number(form.port), secure: form.secure === 'true', user: form.user, fromEmail: form.fromEmail, fromName: form.fromName, isDefault: form.isDefault };
      if (form.pass) payload.pass = form.pass;
      if (editing) { await configApi.update(editing.id, payload); toast.success('Config updated'); }
      else { await configApi.create(payload); toast.success('Config added'); }
      setModalOpen(false); load();
    } catch (err: any) { toast.error(err?.response?.data?.message || 'Save failed'); }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this SMTP config?')) return;
    try { await configApi.delete(id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  const handleSetDefault = async (id: string) => {
    try { await configApi.setDefault(id); toast.success('Set as default'); load(); }
    catch { toast.error('Failed'); }
  };

  const f = (field: string, val: string | boolean) => setForm(p => ({ ...p, [field]: val }));

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontWeight: 700, fontSize: '1.4rem', marginBottom: '0.2rem' }}>SMTP Configuration</h1>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>Manage your email sending accounts</p>
        </div>
        <Button onClick={openAdd}><Plus size={16} />Add Config</Button>
      </div>

      {loading
        ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><Spinner size={32} /></div>
        : configs.length === 0
          ? <Card><EmptyState icon={<Wifi size={36} />} title="No SMTP configs" description="Add your SMTP configuration to start sending emails" /></Card>
          : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {configs.map(c => (
                <Card key={c.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
                        <h3 style={{ fontWeight: 600, fontSize: '1rem' }}>{c.name}</h3>
                        {c.isDefault && <Badge variant="success">Default</Badge>}
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(175px,1fr))', gap: '0.3rem' }}>
                        {[['Host', `${c.host}:${c.port}`], ['User', c.user], ['From', c.fromEmail], ['Security', c.secure ? 'SSL/TLS' : 'STARTTLS']].map(([l, v]) => (
                          <div key={l} style={{ fontSize: '0.8rem' }}>
                            <span style={{ color: 'var(--text-muted)' }}>{l}: </span>
                            <span style={{ color: 'var(--text-dim)' }}>{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {!c.isDefault && <Button variant="ghost" size="sm" onClick={() => handleSetDefault(c.id)}><Star size={13} />Default</Button>}
                      <Button variant="ghost" size="sm" onClick={() => openEdit(c)}><Pencil size={13} />Edit</Button>
                      <Button variant="danger" size="sm" onClick={() => handleDelete(c.id)}><Trash2 size={13} />Delete</Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

      {/* Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit SMTP Config' : 'Add SMTP Config'}>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <Input label="Config Name *" placeholder="My Gmail Account" value={form.name} onChange={e => f('name', e.target.value)} error={errors.name} />
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.75rem' }}>
            <Input label="SMTP Host *" placeholder="smtp.gmail.com" value={form.host} onChange={e => f('host', e.target.value)} error={errors.host} />
            <Input label="Port *" type="number" value={form.port} onChange={e => f('port', e.target.value)} error={errors.port} />
          </div>
          <Select label="Security" value={form.secure} onChange={e => f('secure', e.target.value)}
            options={[{ value: 'false', label: 'STARTTLS (Port 587)' }, { value: 'true', label: 'SSL/TLS (Port 465)' }]} />
          <Input label="Username / Email *" placeholder="you@gmail.com" value={form.user} onChange={e => f('user', e.target.value)} error={errors.user} />
          <Input label={editing ? 'Password (blank = keep current)' : 'Password *'} type="password" placeholder="App password" value={form.pass} onChange={e => f('pass', e.target.value)} error={errors.pass} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <Input label="From Email *" placeholder="no-reply@example.com" value={form.fromEmail} onChange={e => f('fromEmail', e.target.value)} error={errors.fromEmail} />
            <Input label="From Name" placeholder="My Company" value={form.fromName} onChange={e => f('fromName', e.target.value)} />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem' }}>
            <input type="checkbox" checked={form.isDefault} onChange={e => f('isDefault', e.target.checked)} />
            Set as default config
          </label>

          {/* Test Connection */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Button type="button" variant="ghost" size="sm" loading={testing} onClick={handleTest}><CheckCircle size={13} />Test Connection</Button>
            {testResult && <span style={{ fontSize: '0.8rem', color: testResult.ok ? 'var(--success)' : 'var(--danger)' }}>{testResult.msg}</span>}
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Save Config</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
