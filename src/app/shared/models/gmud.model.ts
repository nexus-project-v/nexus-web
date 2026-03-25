export type GmudStatus =
  | 'CREATED' | 'PREPARED' | 'COMPLETED' | 'FAILED'
  | 'DRAFT' | 'VALIDATED' | 'PREPARED_FOR_DEPLOY' | 'REJECTED' | 'ROLLBACK' | 'DEPLOYED';

export interface ChangeEvent {
  event: string;
  timestamp: string;
}

export interface ChangeTimeline {
  id: string;
  changeStatus: string;
  changeId: string;
  createdDate: string;
}

export interface Change {
  id: string;
  title: string;
  description: string;
  componentId: string;
  environment: 'DEV' | 'QA' | 'PROD';
  changeType: 'STANDARD' | 'NORMAL' | 'EMERGENCY';
  requestBy: string;
  status: GmudStatus;
  createdAt: string;
  updatedAt: string;
  timeline?: ChangeEvent[];
}

export interface CreateChangeRequest {
  title: string;
  description: string;
  componentId: string;
  environment: 'DEV' | 'QA' | 'PROD';
  changeType: 'STANDARD' | 'NORMAL' | 'EMERGENCY';
  requestBy: string;
}

export interface KafkaLog {
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR';
  message: string;
}

export interface ChangeStatusResponse {
  changeId: string;
  status: GmudStatus;
  timeline: ChangeEvent[];
  log_change?: KafkaLog[];
}

export interface Scheduled {
  id: string;
  responsible: string;
  start: string;
  end: string;
  changeId: string;
}

export interface CreateScheduledRequest {
  responsible: string;
  start: string;
  end: string;
  changeId: string;
}
