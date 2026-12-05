export type NetworkMode = '5G' | '4G' | 'Offline';

export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'Todo' | 'In Progress' | 'Review' | 'Completed';

export interface UserProfile {
  id: string;
  name: string;
  rollNumber: string;
  email: string;
  role: string;
  deviceModel: string;
  preferredNetwork: '5G' | '4G';
}

export interface TaskComment {
  id: string;
  taskId: string;
  authorName: string;
  authorId: string;
  content: string;
  createdAt: string;
  pendingSync?: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  assignee: string;
  assigneeId: string;
  priority: TaskPriority;
  status: TaskStatus;
  progress: number;
  deadline: string;
  moduleTag: string;
  version: number;
  updatedAt: string;
  pendingSync?: boolean;
  comments: TaskComment[];
}

export interface NetworkLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  deviceModel: string;
  networkType: '4G' | '5G';
  signalStrengthDbm: number;
  latencyMs: number;
  packetLossPct: number;
  throughputMbps: number;
  endpoint: string;
  httpStatus: number;
  payloadKb: number;
  statusCategory: 'Nominal' | 'Degraded' | 'Error';
  message: string;
}

export interface MobileRouteEvent {
  id: string;
  timestamp: string;
  fromScreen: MobileScreenName;
  toScreen: MobileScreenName;
  networkType: '4G' | '5G' | 'Offline';
  cellTowerId: string;
  handoffOccurred: boolean;
  routeHopPath: string[];
  transitionMs: number;
  cacheSource: 'Network + SQLite' | 'SQLite Local Cache';
}

export type MobileScreenName =
  | 'Login'
  | 'Home'
  | 'Tasks'
  | 'AddTask'
  | 'TaskDetail'
  | 'Profile';

export interface SyncQueueItem {
  id: string;
  action: 'CREATE_TASK' | 'UPDATE_TASK' | 'ADD_COMMENT' | 'UPLOAD_LOG';
  entityId: string;
  summary: string;
  payload: unknown;
  queuedAt: string;
  attempts: number;
  checksum: string;
}

export interface WorkerThreadReport {
  threadId: string;
  jobName: string;
  durationMs: number;
  processedCount: number;
  avgLatency4G: number;
  avgLatency5G: number;
  avgPacketLoss4G: number;
  avgPacketLoss5G: number;
  avgThroughput4G: number;
  avgThroughput5G: number;
  anomaliesDetected: number;
  syncChecksumVerified: boolean;
  completedAt: string;
}

export interface CodeArtifactFile {
  id: string;
  filename: string;
  language: 'python' | 'dart' | 'sql' | 'typescript';
  moduleNumber: string;
  title: string;
  summary: string;
  code: string;
}
