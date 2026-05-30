export interface User {
  id: string;
  name: string;
  email: string;
}

export interface SmtpConfig {
  id: string;
  name: string;
  host: string;
  port: number;
  secure: boolean;
  user: string;
  fromEmail: string;
  fromName?: string;
  isDefault: boolean;
  createdAt?: string;
}

export interface EmailLog {
  id: string;
  email: string;
  firstName?: string;
  company?: string;
  status: 'Sent' | 'Failed' | 'Error';
  message?: string;
  timestamp: string;
  messageId?: string;
  subject?: string;
}

export interface LogStats {
  total: number;
  sent: number;
  failed: number;
  errors: number;
}

export interface BatchStatus {
  isRunning: boolean;
  isPaused: boolean;
  totalEmails: number;
  sentEmails: number;
  failedEmails: number;
  currentBatch: number;
  totalBatches: number;
  nextBatchTime?: string;
  jobId?: string;
  startTime?: string;
  estimatedCompletion?: string;
}

export interface ScheduledJob {
  id: string;
  userId: string;
  status: 'scheduled' | 'running' | 'completed' | 'cancelled' | 'failed';
  scheduledTime: string;
  contactCount: number;
  subject?: string;
  configName?: string;
  notifyEmail?: string;
  batchConfig?: {
    batchSize: number;
    emailDelay: number;
    batchDelay: number;
  };
  createdAt?: string;
  startedAt?: string;
  completedAt?: string;
}

export interface Contact {
  Email: string;
  FirstName?: string;
  LastName?: string;
  Company?: string;
  [key: string]: string | undefined;
}

export interface DashboardPollData {
  pollNeeded: boolean;
  pollInterval: number;
  hasActiveBatch: boolean;
  hasScheduledJobs: boolean;
  hasRunningScheduledJobs: boolean;
  activeBatchCount: number;
  scheduledJobCount: number;
  lastUpdated: string;
}
