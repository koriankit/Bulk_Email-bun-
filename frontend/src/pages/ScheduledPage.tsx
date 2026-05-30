import { useState, useEffect, useCallback } from 'react';
import { Calendar, Trash2, RefreshCw, Clock, Users } from 'lucide-react';
import { scheduleApi } from '../api/client';
import { Button, Card, Badge, EmptyState, Spinner, InfoRow } from '../components/ui';
import type { ScheduledJob } from '../types';
import toast from 'react-hot-toast';

export function ScheduledPage() {
  const [jobs, setJobs] = useState<ScheduledJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await scheduleApi.getJobs();
      // Backend returns { success, data: [...] }
      setJobs(res.data?.data || []);
    } catch { toast.error('Failed to load jobs'); }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 15000);
    return () => clearInterval(id);
  }, [load]);

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel this scheduled job?')) return;
    setCancelling(id);
    try {
      await scheduleApi.cancelJob(id);
      toast.success('Job cancelled');
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Cancel failed');
    }
    setCancelling('');
  };

  const badgeVariant = (s: string): any =>
    ({ scheduled: 'info', running: 'warning', completed: 'success', cancelled: 'default', failed: 'danger' }[s] || 'default');

  const active = jobs.filter(j => ['scheduled', 'running'].includes(j.status));
  const past = jobs.filter(j => !['scheduled', 'running'].includes(j.status));

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontWeight: 700, fontSize: '1.4rem', marginBottom: '0.2rem' }}>Scheduled Jobs</h1>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>View and manage your scheduled campaigns</p>
        </div>
        <Button variant="ghost" size="sm" onClick={load}><RefreshCw size={14} />Refresh</Button>
      </div>

      {loading
        ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><Spinner size={32} /></div>
        : jobs.length === 0
          ? <Card><EmptyState icon={<Calendar size={36} />} title="No scheduled jobs" description='Schedule a campaign from "Send Email" → enable "Schedule for Later"' /></Card>
          : (
            <>
              {active.length > 0 && (
                <section>
                  <p style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-dim)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Active ({active.length})
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {active.map(j => (
                      <Card key={j.id}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
                              <h3 style={{ fontWeight: 600, fontSize: '0.95rem' }}>{j.subject || 'Scheduled Campaign'}</h3>
                              <Badge variant={badgeVariant(j.status)}>{j.status}</Badge>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(175px,1fr))', gap: '0.4rem' }}>
                              <InfoRow icon={<Clock size={13} />} label="Scheduled" value={new Date(j.scheduledTime).toLocaleString()} />
                              <InfoRow icon={<Users size={13} />} label="Recipients" value={`${j.contactCount} contacts`} />
                              {j.configName && <InfoRow icon={<span>📧</span>} label="SMTP" value={j.configName} />}
                            </div>
                          </div>
                          {j.status === 'scheduled' && (
                            <Button variant="danger" size="sm" loading={cancelling === j.id} onClick={() => handleCancel(j.id)}>
                              <Trash2 size={13} />Cancel
                            </Button>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                </section>
              )}

              {past.length > 0 && (
                <section>
                  <p style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-dim)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    History ({past.length})
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {past.map(j => (
                      <Card key={j.id} style={{ opacity: 0.75 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
                              <h3 style={{ fontWeight: 600, fontSize: '0.9rem' }}>{j.subject || 'Campaign'}</h3>
                              <Badge variant={badgeVariant(j.status)}>{j.status}</Badge>
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              Scheduled: {new Date(j.scheduledTime).toLocaleString()} · {j.contactCount} contacts
                              {j.completedAt && ` · Completed: ${new Date(j.completedAt).toLocaleString()}`}
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
    </div>
  );
}
