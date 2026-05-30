import { useState, useEffect, useCallback } from 'react';
import { Download, Trash2, RefreshCw, Search, CheckCircle, XCircle, Activity } from 'lucide-react';
import { reportApi } from '../api/client';
import { Button, Card, Badge, EmptyState, Spinner, StatsCard } from '../components/ui';
import type { EmailLog, LogStats } from '../types';
import toast from 'react-hot-toast';

export function ReportsPage() {
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [stats, setStats] = useState<LogStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [exporting, setExporting] = useState('');
  const [clearing, setClearing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await reportApi.getLogs();
      setLogs(res.data?.data?.logs || []);
      setStats(res.data?.data?.stats || null);
    } catch { toast.error('Failed to load logs'); }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = logs.filter(l => {
    const matchSearch = !search || l.email?.toLowerCase().includes(search.toLowerCase()) || l.subject?.toLowerCase().includes(search.toLowerCase()) || l.firstName?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || l.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleExport = async (type: 'csv' | 'json') => {
    setExporting(type);
    try {
      const res = type === 'csv' ? await reportApi.exportCsv() : await reportApi.exportJson();
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url; a.download = `email-logs.${type}`; a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported as ${type.toUpperCase()}`);
    } catch { toast.error('Export failed'); }
    setExporting('');
  };

  const handleClear = async () => {
    if (!confirm('Clear all email logs? Cannot be undone.')) return;
    setClearing(true);
    try { await reportApi.clearLogs(); toast.success('Logs cleared'); load(); }
    catch { toast.error('Clear failed'); }
    setClearing(false);
  };

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontWeight: 700, fontSize: '1.4rem', marginBottom: '0.2rem' }}>Reports</h1>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>Email send history and analytics</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Button variant="ghost" size="sm" onClick={load}><RefreshCw size={14} />Refresh</Button>
          <Button variant="ghost" size="sm" loading={exporting === 'csv'} onClick={() => handleExport('csv')}><Download size={14} />CSV</Button>
          <Button variant="ghost" size="sm" loading={exporting === 'json'} onClick={() => handleExport('json')}><Download size={14} />JSON</Button>
          <Button variant="danger" size="sm" loading={clearing} onClick={handleClear}><Trash2 size={14} />Clear</Button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: '1rem' }}>
          <StatsCard label="Total" value={stats.total} icon={<Activity size={18} />} color="var(--info)" />
          <StatsCard label="Sent" value={stats.sent} icon={<CheckCircle size={18} />} color="var(--success)" />
          <StatsCard label="Failed" value={stats.failed} icon={<XCircle size={18} />} color="var(--danger)" />
          <StatsCard label="Errors" value={stats.errors} icon={<XCircle size={18} />} color="var(--warning)" />
        </div>
      )}

      {/* Filters */}
      <Card style={{ padding: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input placeholder="Search by email, name, subject..." value={search} onChange={e => setSearch(e.target.value)}
              style={{ width: '100%', paddingLeft: 32, paddingRight: 12, paddingTop: '0.5rem', paddingBottom: '0.5rem', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text)', fontSize: '0.85rem', fontFamily: 'Inter,sans-serif', outline: 'none' }}
              onFocus={e => { e.target.style.borderColor = 'var(--primary)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--border)'; }} />
          </div>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {['', 'Sent', 'Failed', 'Error'].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)}
                style={{ padding: '0.4rem 0.85rem', borderRadius: 'var(--radius-sm)', border: `1px solid ${statusFilter === s ? 'var(--primary)' : 'var(--border)'}`, background: statusFilter === s ? 'var(--primary-dim)' : 'transparent', color: statusFilter === s ? 'var(--primary)' : 'var(--text-dim)', cursor: 'pointer', fontSize: '0.8rem', fontFamily: 'Inter,sans-serif' }}>
                {s || 'All'}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {loading
          ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><Spinner size={28} /></div>
          : filtered.length === 0
            ? <EmptyState icon="📭" title="No logs found" description="Send some emails to see the history here" />
            : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      {['Email', 'Name', 'Subject', 'Status', 'Sent At'].map(h =>
                        <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 500, whiteSpace: 'nowrap' }}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((log, i) => (
                      <tr key={log.id || i} style={{ borderBottom: '1px solid var(--border)', background: i % 2 ? 'rgba(255,255,255,0.01)' : 'transparent' }}>
                        <td style={{ padding: '0.7rem 1rem', color: 'var(--text)' }}>{log.email}</td>
                        <td style={{ padding: '0.7rem 1rem', color: 'var(--text-dim)' }}>{log.firstName || '—'}</td>
                        <td style={{ padding: '0.7rem 1rem', color: 'var(--text-dim)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.subject || '—'}</td>
                        <td style={{ padding: '0.7rem 1rem' }}>
                          <Badge variant={log.status === 'Sent' ? 'success' : log.status === 'Failed' ? 'danger' : 'warning'}>{log.status}</Badge>
                        </td>
                        <td style={{ padding: '0.7rem 1rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                          {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
      </Card>
    </div>
  );
}
