import { useEffect, useState, useCallback } from 'react';
import { Send, CheckCircle, XCircle, Clock, Activity, Pause, Play, StopCircle } from 'lucide-react';
import { dashboardApi, sendApi, reportApi, scheduleApi } from '../api/client';
import { StatsCard, Card, Badge, ProgressBar, Button, EmptyState, Spinner } from '../components/ui';
import type { BatchStatus, ScheduledJob, LogStats } from '../types';
import toast from 'react-hot-toast';

export function DashboardPage() {
  const [batch, setBatch] = useState<BatchStatus | null>(null);
  const [scheduled, setScheduled] = useState<ScheduledJob[]>([]);
  const [stats, setStats] = useState<LogStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');

  const fetchAll = useCallback(async () => {
    try {
      const [, batchRes, logsRes, jobsRes] = await Promise.allSettled([
        dashboardApi.pollStatus(),
        sendApi.getBatchStatus(),
        reportApi.getLogs(),
        scheduleApi.getJobs(),
      ]);
      if (batchRes.status === 'fulfilled') setBatch(batchRes.value.data?.data || null);
      if (logsRes.status === 'fulfilled') setStats(logsRes.value.data?.data?.stats || null);
      if (jobsRes.status === 'fulfilled') setScheduled(jobsRes.value.data?.data || []);
    } catch (_) {}
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
    const id = setInterval(fetchAll, 4000);
    return () => clearInterval(id);
  }, [fetchAll]);

  const action = async (type: 'pause' | 'resume' | 'cancel') => {
    setActionLoading(type);
    try {
      if (type === 'pause') await sendApi.pauseBatch();
      else if (type === 'resume') await sendApi.resumeBatch();
      else await sendApi.cancelBatch();
      toast.success(`Batch ${type}d`);
      fetchAll();
    } catch { toast.error('Action failed'); }
    setActionLoading('');
  };

  const badgeVariant = (status: string): any =>
    ({ scheduled: 'info', running: 'warning', completed: 'success', cancelled: 'default', failed: 'danger' }[status] || 'default');

  const sent = batch?.sentEmails || 0;
  const failed = batch?.failedEmails || 0;
  const total = batch?.totalEmails || 0;

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontWeight: 700, fontSize: '1.4rem', marginBottom: '0.2rem' }}>Dashboard</h1>
        <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>Monitor your email campaigns in real-time</p>
      </div>

      {/* Stats */}
      {loading
        ? <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}><Spinner size={32} /></div>
        : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(185px,1fr))', gap: '1rem' }}>
            <StatsCard label="Total Sent" value={stats?.sent ?? 0} icon={<CheckCircle size={20} />} color="var(--success)" />
            <StatsCard label="Total Failed" value={(stats?.failed ?? 0) + (stats?.errors ?? 0)} icon={<XCircle size={20} />} color="var(--danger)" />
            <StatsCard label="Total Emails" value={stats?.total ?? 0} icon={<Activity size={20} />} color="var(--primary)" />
            <StatsCard label="Scheduled Jobs" value={scheduled.filter(j => j.status === 'scheduled').length} icon={<Clock size={20} />} color="var(--warning)" />
          </div>
        )}

      {/* Batch Monitor */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <h2 style={{ fontWeight: 600, fontSize: '1rem' }}>Live Batch Monitor</h2>
            {batch?.isRunning && (
              <span style={{ position: 'relative', display: 'inline-flex', width: 10, height: 10 }}>
                <span style={{ position: 'absolute', inset: 0, background: 'var(--success)', borderRadius: '50%', animation: 'pulse-ring 1.5s ease-out infinite' }} />
                <span style={{ position: 'relative', width: 10, height: 10, background: 'var(--success)', borderRadius: '50%', display: 'inline-block' }} />
              </span>
            )}
          </div>
          {batch?.isRunning && (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {!batch.isPaused
                ? <Button variant="ghost" size="sm" loading={actionLoading === 'pause'} onClick={() => action('pause')}><Pause size={13} />Pause</Button>
                : <Button variant="success" size="sm" loading={actionLoading === 'resume'} onClick={() => action('resume')}><Play size={13} />Resume</Button>}
              <Button variant="danger" size="sm" loading={actionLoading === 'cancel'} onClick={() => action('cancel')}><StopCircle size={13} />Cancel</Button>
            </div>
          )}
        </div>

        {batch?.isRunning ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-dim)' }}>
              <span>Progress: {sent + failed} / {total}</span>
              <span>Batch {batch.currentBatch} of {batch.totalBatches}</span>
            </div>
            <ProgressBar value={sent + failed} max={total} color={batch.isPaused ? 'var(--warning)' : 'var(--primary)'} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.75rem' }}>
              {[['Sent', sent, 'var(--success)'], ['Failed', failed, 'var(--danger)'], ['Remaining', total - sent - failed, 'var(--info)']].map(([l, v, c]) => (
                <div key={l as string} style={{ background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', padding: '0.75rem', textAlign: 'center' }}>
                  <div style={{ fontWeight: 700, fontSize: '1.5rem', color: c as string }}>{v as number}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{l as string}</div>
                </div>
              ))}
            </div>
            {batch.isPaused && (
              <div style={{ background: 'var(--warning-dim)', border: '1px solid var(--warning)', borderRadius: 'var(--radius-sm)', padding: '0.6rem 1rem', color: 'var(--warning)', fontSize: '0.82rem', textAlign: 'center' }}>
                ⏸ Batch paused — click Resume to continue
              </div>
            )}
            {batch.nextBatchTime && !batch.isPaused && (
              <p style={{ fontSize: '0.77rem', color: 'var(--text-muted)', textAlign: 'right' }}>
                Next batch: {new Date(batch.nextBatchTime).toLocaleTimeString()}
              </p>
            )}
          </div>
        ) : (
          <EmptyState icon={<Send size={34} />} title="No active batch" description="Start a bulk email campaign to see live progress here" />
        )}
      </Card>

      {/* Scheduled Jobs */}
      <Card>
        <h2 style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '1rem' }}>Upcoming Scheduled Jobs</h2>
        {scheduled.filter(j => j.status === 'scheduled' || j.status === 'running').length === 0
          ? <EmptyState icon={<Clock size={28} />} title="No scheduled jobs" description='Schedule a campaign from "Send Email" page' />
          : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {scheduled.filter(j => ['scheduled', 'running'].includes(j.status)).slice(0, 5).map(job => (
                <div key={job.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'var(--bg3)', borderRadius: 'var(--radius-sm)' }}>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: '0.87rem' }}>{job.subject || 'Scheduled Campaign'}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                      {new Date(job.scheduledTime).toLocaleString()} · {job.contactCount} recipients
                    </div>
                  </div>
                  <Badge variant={badgeVariant(job.status)}>{job.status}</Badge>
                </div>
              ))}
            </div>
          )}
      </Card>
    </div>
  );
}
