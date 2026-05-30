import { useState, useRef, useEffect } from 'react';
import { Upload, Send, Eye, FileSpreadsheet, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { sendApi, configApi } from '../api/client';
import { Button, Input, Select, Card, Modal } from '../components/ui';
import type { SmtpConfig, Contact } from '../types';
import toast from 'react-hot-toast';

export function SendEmailPage() {
  const [configs, setConfigs] = useState<SmtpConfig[]>([]);
  const [configId, setConfigId] = useState('');
  const [subject, setSubject] = useState('');
  const [htmlContent, setHtmlContent] = useState('<h1>Hello {{FirstName}},</h1>\n<p>Your message here.</p>\n<p>Best regards,<br>Your Team</p>');
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [fileName, setFileName] = useState('');
  const [useBatch, setUseBatch] = useState(false);
  const [batchSize, setBatchSize] = useState('20');
  const [emailDelay, setEmailDelay] = useState('45');
  const [batchDelay, setBatchDelay] = useState('60');
  const [scheduleEmail, setScheduleEmail] = useState(false);
  const [scheduledTime, setScheduledTime] = useState('');
  const [notifyEmail, setNotifyEmail] = useState('');
  const [emailRangeStart, setEmailRangeStart] = useState('0');
  const [emailRangeCount, setEmailRangeCount] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [sending, setSending] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const htmlRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    configApi.getAll().then(res => {
      const list: SmtpConfig[] = res.data?.userConfigs || [];
      setConfigs(list);
      const def = list.find(c => c.isDefault) || list[0];
      if (def) setConfigId(def.id);
    }).catch(() => {});
  }, []);

  const handleExcelChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExcelFile(file);
    setFileName(file.name);
    // Parse preview
    try {
      const fd = new FormData();
      fd.append('excelFile', file);
      const res = await sendApi.parseExcel(fd);
      setContacts(res.data?.contacts || []);
      const total = res.data?.totalCount || 0;
      setEmailRangeCount(String(total));
      toast.success(`Loaded ${total} contacts`);
    } catch {
      toast.error('Could not preview contacts');
    }
  };

  const handlePreview = () => {
    if (!htmlContent) { toast.error('Add content first'); return; }
    let preview = htmlContent;
    const sample = contacts[0] || { FirstName: 'John', LastName: 'Doe', Email: 'john@example.com', Company: 'ACME' };
    Object.entries(sample).forEach(([k, v]) => {
      preview = preview.replace(new RegExp(`{{${k}}}`, 'g'), v || '');
    });
    setPreviewHtml(preview);
    setPreviewOpen(true);
  };

  const handleSend = async () => {
    if (!configId) { toast.error('Select an SMTP config'); return; }
    if (!subject.trim()) { toast.error('Subject is required'); return; }
    if (!htmlContent.trim() || htmlContent === '<p><br></p>') { toast.error('Email content is required'); return; }
    if (!excelFile) { toast.error('Upload a contacts Excel file'); return; }
    if (scheduleEmail && !scheduledTime) { toast.error('Set a scheduled time'); return; }

    setSending(true);
    try {
      const fd = new FormData();
      fd.append('configId', configId);
      fd.append('subject', subject);
      fd.append('htmlContent', htmlContent);
      fd.append('excelFile', excelFile);
      fd.append('delay', '20');
      fd.append('emailRangeStart', emailRangeStart);
      fd.append('emailRangeCount', emailRangeCount || '999999');

      if (useBatch) {
        fd.append('useBatch', 'on');
        fd.append('batchSize', batchSize);
        fd.append('emailDelay', emailDelay);
        fd.append('batchDelay', batchDelay);
      }
      if (scheduleEmail) {
        fd.append('scheduleEmail', 'on');
        // Convert local datetime to UTC ISO string for backend
        const utcTime = new Date(scheduledTime).toISOString();
        fd.append('scheduledTime', utcTime);
      }
      if (notifyEmail) fd.append('notifyEmail', notifyEmail);

      const res = await sendApi.send(fd);
      if (res.data?.success) {
        toast.success(res.data.message || (scheduleEmail ? '🗓️ Scheduled!' : '🚀 Sending started!'));
      } else {
        toast.error(res.data?.message || 'Failed');
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Send failed');
    }
    setSending(false);
  };

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 860 }}>
      <div>
        <h1 style={{ fontWeight: 700, fontSize: '1.4rem', marginBottom: '0.2rem' }}>Send Email</h1>
        <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>Upload contacts, compose message and launch your campaign</p>
      </div>

      {/* Config + Subject */}
      <Card>
        <h2 style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '1rem' }}>Campaign Settings</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
          <Select label="SMTP Account" value={configId} onChange={e => setConfigId(e.target.value)}
            options={configs.length
              ? configs.map(c => ({ value: c.id, label: `${c.name}${c.isDefault ? ' ★' : ''}` }))
              : [{ value: '', label: '— No configs, add one first —' }]} />
          <Input label="Email Subject" placeholder="Your campaign subject..." value={subject} onChange={e => setSubject(e.target.value)} />
        </div>
      </Card>

      {/* Excel Upload */}
      <Card>
        <h2 style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '1rem' }}>Contact List (Excel / CSV)</h2>
        <div onClick={() => fileRef.current?.click()}
          onDragOver={e => e.preventDefault()}
          onDrop={async e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) await handleExcelChange({ target: { files: [f] } } as any); }}
          style={{ border: `2px dashed ${fileName ? 'var(--primary)' : 'var(--border)'}`, borderRadius: 'var(--radius)', padding: '2rem', textAlign: 'center', cursor: 'pointer', background: fileName ? 'var(--primary-dim)' : 'transparent', transition: 'all 0.2s' }}>
          <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={handleExcelChange} />
          {fileName ? (
            <div>
              <FileSpreadsheet size={32} color="var(--primary)" style={{ margin: '0 auto 0.5rem' }} />
              <p style={{ fontWeight: 600 }}>{fileName}</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '0.25rem' }}>{emailRangeCount} contacts loaded</p>
              <button onClick={e => { e.stopPropagation(); setExcelFile(null); setFileName(''); setContacts([]); setEmailRangeCount(''); if (fileRef.current) fileRef.current.value = ''; }}
                style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', marginTop: '0.5rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <Trash2 size={12} /> Remove
              </button>
            </div>
          ) : (
            <div>
              <Upload size={32} color="var(--text-muted)" style={{ margin: '0 auto 0.5rem' }} />
              <p style={{ fontWeight: 500 }}>Drop Excel / CSV file here</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '0.25rem' }}>Must have an "Email" column · Supports .xlsx, .xls, .csv</p>
            </div>
          )}
        </div>
        {contacts.length > 0 && (
          <div style={{ marginTop: '1rem', overflowX: 'auto' }}>
            <p style={{ fontSize: '0.77rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Preview (first 3 rows)</p>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
              <thead><tr>{Object.keys(contacts[0]).slice(0, 5).map(k => <th key={k} style={{ padding: '0.4rem 0.6rem', background: 'var(--bg3)', textAlign: 'left', color: 'var(--text-dim)', fontWeight: 500 }}>{k}</th>)}</tr></thead>
              <tbody>{contacts.slice(0, 3).map((c, i) => <tr key={i}>{Object.values(c).slice(0, 5).map((v, j) => <td key={j} style={{ padding: '0.4rem 0.6rem', borderBottom: '1px solid var(--border)', color: 'var(--text-dim)' }}>{String(v)}</td>)}</tr>)}</tbody>
            </table>
          </div>
        )}
        {emailRangeCount && (
          <div style={{ marginTop: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <Input label="Start from row" type="number" min="0" value={emailRangeStart} onChange={e => setEmailRangeStart(e.target.value)} hint="0 = first contact" />
            <Input label="Number of contacts" type="number" min="1" value={emailRangeCount} onChange={e => setEmailRangeCount(e.target.value)} hint="How many to send" />
          </div>
        )}
      </Card>

      {/* HTML Content */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h2 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Email Content (HTML)</h2>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button variant="ghost" size="sm" onClick={() => htmlRef.current?.click()}>📄 Upload HTML</Button>
            <Button variant="ghost" size="sm" onClick={handlePreview}><Eye size={14} />Preview</Button>
          </div>
        </div>
        <input ref={htmlRef} type="file" accept=".html,.htm" hidden onChange={async e => {
          const f = e.target.files?.[0]; if (!f) return;
          const text = await f.text(); setHtmlContent(text); toast.success('HTML template loaded');
        }} />
        <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
          Variables: <code style={{ background: 'var(--bg3)', padding: '0.1rem 0.35rem', borderRadius: 4 }}>{'{{FirstName}}'}</code>{' '}
          <code style={{ background: 'var(--bg3)', padding: '0.1rem 0.35rem', borderRadius: 4 }}>{'{{Email}}'}</code>{' '}
          <code style={{ background: 'var(--bg3)', padding: '0.1rem 0.35rem', borderRadius: 4 }}>{'{{Company}}'}</code>
        </p>
        <textarea value={htmlContent} onChange={e => setHtmlContent(e.target.value)}
          style={{ width: '100%', minHeight: 220, background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text)', padding: '0.75rem', fontFamily: 'JetBrains Mono,monospace', fontSize: '0.82rem', resize: 'vertical', outline: 'none', lineHeight: 1.6 }}
          onFocus={e => { e.target.style.borderColor = 'var(--primary)'; }}
          onBlur={e => { e.target.style.borderColor = 'var(--border)'; }} />
      </Card>

      {/* Send Options */}
      <Card>
        <h2 style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '1rem' }}>Send Options</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '0.75rem', background: useBatch ? 'var(--primary-dim)' : 'var(--bg3)', borderRadius: 'var(--radius-sm)', border: `1px solid ${useBatch ? 'var(--primary)' : 'var(--border)'}`, transition: 'all 0.2s' }}>
            <input type="checkbox" checked={useBatch} onChange={e => setUseBatch(e.target.checked)} style={{ width: 16, height: 16 }} />
            <div>
              <div style={{ fontWeight: 500, fontSize: '0.87rem' }}>Batch Mode</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Send in groups with delays to avoid spam filters</div>
            </div>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '0.75rem', background: scheduleEmail ? 'var(--info-dim)' : 'var(--bg3)', borderRadius: 'var(--radius-sm)', border: `1px solid ${scheduleEmail ? 'var(--info)' : 'var(--border)'}`, transition: 'all 0.2s' }}>
            <input type="checkbox" checked={scheduleEmail} onChange={e => setScheduleEmail(e.target.checked)} style={{ width: 16, height: 16 }} />
            <div>
              <div style={{ fontWeight: 500, fontSize: '0.87rem' }}>Schedule for Later</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Send campaign at a specific date and time</div>
            </div>
          </label>
        </div>

        {/* Advanced settings */}
        <button onClick={() => setShowAdvanced(p => !p)} style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', marginTop: '1rem' }}>
          {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          {showAdvanced ? 'Hide' : 'Show'} advanced settings
        </button>

        {showAdvanced && (
          <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {useBatch && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(155px,1fr))', gap: '1rem' }}>
                <Input label="Batch Size" type="number" min="1" value={batchSize} onChange={e => setBatchSize(e.target.value)} hint="Emails per batch" />
                <Input label="Email Delay (sec)" type="number" min="0" value={emailDelay} onChange={e => setEmailDelay(e.target.value)} hint="Seconds between emails" />
                <Input label="Batch Delay (min)" type="number" min="0" value={batchDelay} onChange={e => setBatchDelay(e.target.value)} hint="Minutes between batches" />
              </div>
            )}
            {scheduleEmail && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <Input label="Scheduled Date & Time" type="datetime-local" value={scheduledTime} onChange={e => setScheduledTime(e.target.value)} />
                <Input label="Notify Email (optional)" type="email" placeholder="you@example.com" value={notifyEmail} onChange={e => setNotifyEmail(e.target.value)} hint="Get notified when done" />
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Send Button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1rem' }}>
        {emailRangeCount && <span style={{ fontSize: '0.82rem', color: 'var(--text-dim)' }}>{emailRangeCount} recipients selected</span>}
        <Button size="lg" loading={sending} onClick={handleSend} style={{ minWidth: 180, justifyContent: 'center' }}>
          <Send size={16} />
          {scheduleEmail ? 'Schedule Campaign' : useBatch ? 'Start Batch Send' : 'Send Now'}
        </Button>
      </div>

      {/* Preview Modal */}
      <Modal open={previewOpen} onClose={() => setPreviewOpen(false)} title="Email Preview">
        <div style={{ background: '#fff', borderRadius: 'var(--radius-sm)', padding: '1rem', maxHeight: 440, overflowY: 'auto' }}>
          <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
        </div>
      </Modal>
    </div>
  );
}
