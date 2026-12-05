import type {
  MobileRouteEvent,
  NetworkLogEntry,
  TaskItem,
  UserProfile,
} from '../types/capstone';

export const CAPSTONE_METADATA = {
  title: 'Mobile Collaborative Task Management System',
  guide: 'Leo',
  team: [
    { name: 'Zara', rollNumber: 'TM-101', role: 'Mobile UI & Routing Lead' },
    { name: 'Luna', rollNumber: 'TM-102', role: 'FastAPI & JWT Auth Lead' },
    { name: 'Nora', rollNumber: 'TM-103', role: '4G/5G Telemetry & Analytics' },
    { name: 'Noah', rollNumber: 'TM-104', role: 'Offline SQLite Sync & Multithreading' },
    { name: 'Leo', rollNumber: 'TM-105', role: 'Architecture & Review Lead' },
    { name: 'Ishaan', rollNumber: 'TM-106', role: 'Backend & QA Engineer' },
  ],
  objectives: [
    {
      title: 'Task Management',
      description: 'Create, assign, prioritize, and track collaborative team tasks with deadline visibility.',
    },
    {
      title: 'Team Collaboration',
      description: 'Share real-time progress updates and task comments across distributed team members.',
    },
    {
      title: 'Real-Time Access',
      description: 'View and update shared task information reliably over 4G LTE and 5G NR mobile connectivity.',
    },
    {
      title: 'Data Consistency',
      description: 'Cache offline mutations locally and synchronize task versions seamlessly across devices.',
    },
  ],
  conclusion: [
    'Provides a unified, device-agnostic workflow to organize and track team tasks from mobile and web clients.',
    'Leverages 4G LTE and 5G NR network monitoring to diagnose latency, packet loss, and signal degradation.',
    'Maintains reliable mobile screen routing and server path handoffs as connectivity conditions shift.',
    'Guarantees data consistency through offline local caching and background multithreaded synchronization.',
  ],
};

export const LITERATURE_REVIEW = [
  {
    sno: 1,
    citation: 'Schelble et al. (2024) — Collaborative Technology, Sage Journals',
    contribution: 'Evaluates Slack, Google Hangouts, and Microsoft Teams for team performance and usability.',
    drawback: 'Does not focus specifically on mobile task assignment and offline synchronization.',
  },
  {
    sno: 2,
    citation: 'Georganta, Peus & Niess (2024) — Interactive Technologies, Technical University of Munich',
    contribution: 'Reviews how interactive technologies affect team effectiveness and collaboration.',
    drawback: 'Identifies limitations in existing empirical evidence about team outcomes and effectiveness.',
  },
  {
    sno: 3,
    citation: 'Pothineni (2024) — Offline-First Mobile Architecture, IDEAS/RePEc',
    contribution: 'Discusses offline access, local storage caching, and data synchronization in mobile systems.',
    drawback: 'Does not implement a complete end-to-end collaborative task-management application.',
  },
  {
    sno: 4,
    citation: 'Flathmann, Schelble & Galeano (2024) — Collaborative Task Performance, Sage Journals',
    contribution: 'Studies how individual and collaborative training affects task performance in human-AI teams.',
    drawback: 'Focuses on human-AI teamwork rather than general mobile team task management.',
  },
  {
    sno: 5,
    citation: 'Pal et al. (2024) — Collaborative Dynamics in Open-Source Software Development, Wiley Online Library',
    contribution: 'Examines how team communication networks and project-manager participation relate to performance.',
    drawback: 'Focuses on open-source repositories rather than mobile task tracking and offline functionality.',
  },
];

export const TECHNOLOGIES_USED = [
  { layer: 'Frontend', tech: 'Flutter (Dart)', purpose: 'Mobile application UI, screen state, and smooth multi-screen navigation.' },
  { layer: 'Backend', tech: 'FastAPI (Python)', purpose: 'High-throughput REST API development, JWT validation, and task processing.' },
  { layer: 'Database', tech: 'MySQL', purpose: 'Relational persistence for users, teams, tasks, comments, and task history.' },
  { layer: 'ORM', tech: 'SQLAlchemy', purpose: 'Type-safe object-relational mapping connecting FastAPI services to MySQL.' },
  { layer: 'API Communication', tech: 'REST API (HTTPS + JSON)', purpose: 'Structured payload transfer between mobile clients and backend services.' },
  { layer: 'Authentication', tech: 'JWT (JSON Web Tokens)', purpose: 'Stateless bearer authentication and role-scoped API access control.' },
  { layer: 'Local Storage', tech: 'SQLite', purpose: 'On-device task caching and pending mutation queue for offline-first resilience.' },
  { layer: 'Development Tools', tech: 'Android Studio / VS Code', purpose: 'Mobile emulator profiling, log inspection, and endpoint verification.' },
];

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'u-zara',
    name: 'Zara',
    rollNumber: 'TM-101',
    email: 'zara@tasksync.app',
    role: 'Mobile UI & Routing Lead',
    deviceModel: 'Pixel 8 Pro (Android 15)',
    preferredNetwork: '5G',
  },
  {
    id: 'u-luna',
    name: 'Luna',
    rollNumber: 'TM-102',
    email: 'luna@tasksync.app',
    role: 'FastAPI & JWT Auth Lead',
    deviceModel: 'OnePlus 12 (Android 14)',
    preferredNetwork: '5G',
  },
  {
    id: 'u-nora',
    name: 'Nora',
    rollNumber: 'TM-103',
    email: 'nora@tasksync.app',
    role: '4G/5G Telemetry Analyst',
    deviceModel: 'Samsung Galaxy S24 (Android 14)',
    preferredNetwork: '4G',
  },
  {
    id: 'u-noah',
    name: 'Noah',
    rollNumber: 'TM-104',
    email: 'noah@tasksync.app',
    role: 'Sync & Multithreading Lead',
    deviceModel: 'iPhone 15 (iOS 18)',
    preferredNetwork: '5G',
  },
  {
    id: 'u-leo',
    name: 'Leo',
    rollNumber: 'TM-105',
    email: 'leo@tasksync.app',
    role: 'Architecture & Review Lead',
    deviceModel: 'iPad Pro M2',
    preferredNetwork: '5G',
  },
  {
    id: 'u-ishaan',
    name: 'Ishaan',
    rollNumber: 'TM-106',
    email: 'ishaan@tasksync.app',
    role: 'Backend & QA Engineer',
    deviceModel: 'Pixel 9 (Android 15)',
    preferredNetwork: '5G',
  },
];

export const INITIAL_TASKS: TaskItem[] = [
  {
    id: 'TSK-101',
    title: 'Implement Flutter Login & Registration Screen with JWT Validation',
    description:
      'Build credential validation UI, handle HTTP 401/422 errors gracefully, and persist signed JWT access token securely.',
    assignee: 'Zara',
    assigneeId: 'u-zara',
    priority: 'High',
    status: 'Completed',
    progress: 100,
    deadline: '2026-12-05',
    moduleTag: 'Connectivity',
    version: 3,
    updatedAt: '2026-12-01T14:20:00Z',
    comments: [
      {
        id: 'CMT-1',
        taskId: 'TSK-101',
        authorName: 'Luna',
        authorId: 'u-luna',
        content: 'FastAPI /auth/login endpoint verified with 200 OK and 24-hour JWT expiry.',
        createdAt: '2026-12-01T15:05:00Z',
      },
      {
        id: 'CMT-2',
        taskId: 'TSK-101',
        authorName: 'Zara',
        authorId: 'u-zara',
        content: 'Added inline form error banners for invalid email format and rejected tokens.',
        createdAt: '2026-12-01T16:40:00Z',
      },
    ],
  },
  {
    id: 'TSK-102',
    title: 'Build Log Submission Uploader (CSV, JSON & Raw Paste)',
    description:
      'Allow mobile users to attach or paste 4G/5G network log payloads and transmit them to FastAPI for MySQL storage.',
    assignee: 'Luna',
    assigneeId: 'u-luna',
    priority: 'High',
    status: 'Completed',
    progress: 100,
    deadline: '2026-12-06',
    moduleTag: 'Connectivity',
    version: 2,
    updatedAt: '2026-12-01T18:10:00Z',
    comments: [
      {
        id: 'CMT-3',
        taskId: 'TSK-102',
        authorName: 'Nora',
        authorId: 'u-nora',
        content: 'Batch parser handles 100-row CSV uploads cleanly in under 45ms on 5G.',
        createdAt: '2026-12-01T18:45:00Z',
      },
    ],
  },
  {
    id: 'TSK-103',
    title: '4G LTE vs 5G NR Signal Strength & Latency Comparative Engine',
    description:
      'Aggregate RSRP signal strength, packet loss percentage, and RTT latency across collected mobile logs to flag network anomalies.',
    assignee: 'Nora',
    assigneeId: 'u-nora',
    priority: 'High',
    status: 'In Progress',
    progress: 78,
    deadline: '2026-12-09',
    moduleTag: '4G / 5G Services',
    version: 4,
    updatedAt: '2026-12-02T04:15:00Z',
    comments: [
      {
        id: 'CMT-4',
        taskId: 'TSK-103',
        authorName: 'Leo',
        authorId: 'u-leo',
        content: 'Include explicit threshold markers for packet loss above 2.0% on 4G handoffs.',
        createdAt: '2026-12-02T04:55:00Z',
      },
    ],
  },
  {
    id: 'TSK-104',
    title: 'Automated Network Error & Packet Drop Report Generator',
    description:
      'Generate exportable diagnostic reports isolating 503/504 timeouts, weak RSRP (< -105 dBm), and congested 4G cells.',
    assignee: 'Ishaan',
    assigneeId: 'u-ishaan',
    priority: 'Medium',
    status: 'Review',
    progress: 90,
    deadline: '2026-12-10',
    moduleTag: '4G / 5G Services',
    version: 2,
    updatedAt: '2026-12-02T05:10:00Z',
    comments: [],
  },
  {
    id: 'TSK-105',
    title: 'Multi-Screen Flutter Mobile Router (Home, Tasks, Add Task, Profile)',
    description:
      'Configure named routes with state preservation, Add Task transition modal, and back-stack management across mobile views.',
    assignee: 'Zara',
    assigneeId: 'u-zara',
    priority: 'High',
    status: 'In Progress',
    progress: 82,
    deadline: '2026-12-11',
    moduleTag: 'Mobile Routing',
    version: 3,
    updatedAt: '2026-12-02T05:30:00Z',
    comments: [
      {
        id: 'CMT-5',
        taskId: 'TSK-105',
        authorName: 'Noah',
        authorId: 'u-noah',
        content: 'Verified deep link routing into TaskDetail screen preserves offline SQLite cache state.',
        createdAt: '2026-12-02T05:45:00Z',
      },
    ],
  },
  {
    id: 'TSK-106',
    title: 'Adaptive Path Routing During 5G-to-4G Cell Tower Handoff',
    description:
      'Track packet path transitions from edge gNodeB/eNodeB gateways to FastAPI backend when mobile devices roam across towers.',
    assignee: 'Luna',
    assigneeId: 'u-luna',
    priority: 'Medium',
    status: 'Todo',
    progress: 35,
    deadline: '2026-12-14',
    moduleTag: 'Mobile Routing',
    version: 1,
    updatedAt: '2026-12-01T21:00:00Z',
    comments: [],
  },
  {
    id: 'TSK-107',
    title: 'Offline SQLite Pending Queue & Automatic Reconnect Sync Engine',
    description:
      'Queue task creates, progress edits, and comments locally during offline periods and reconcile version numbers when network returns.',
    assignee: 'Noah',
    assigneeId: 'u-noah',
    priority: 'High',
    status: 'In Progress',
    progress: 88,
    deadline: '2026-12-08',
    moduleTag: 'Sync & Threads',
    version: 5,
    updatedAt: '2026-12-02T05:50:00Z',
    comments: [
      {
        id: 'CMT-6',
        taskId: 'TSK-107',
        authorName: 'Noah',
        authorId: 'u-noah',
        content: 'Optimistic version conflict detector tested with 12 concurrent offline mutations.',
        createdAt: '2026-12-02T05:58:00Z',
      },
    ],
  },
  {
    id: 'TSK-108',
    title: 'Background Isolate / Web Worker Pool for Non-Blocking Sync',
    description:
      'Offload heavy log aggregation, SHA-256 sync checksums, and notification fan-out to background worker threads.',
    assignee: 'Ishaan',
    assigneeId: 'u-ishaan',
    priority: 'Medium',
    status: 'Review',
    progress: 92,
    deadline: '2026-12-12',
    moduleTag: 'Sync & Threads',
    version: 3,
    updatedAt: '2026-12-02T06:00:00Z',
    comments: [],
  },
];

export const INITIAL_NETWORK_LOGS: NetworkLogEntry[] = [
  { id: 'LOG-001', timestamp: '2026-12-02T05:00:12Z', userId: 'u-zara', userName: 'Zara', deviceModel: 'Pixel 8 Pro', networkType: '5G', signalStrengthDbm: -74, latencyMs: 14, packetLossPct: 0.0, throughputMbps: 412.5, endpoint: '/api/auth/login', httpStatus: 200, payloadKb: 1.8, statusCategory: 'Nominal', message: 'JWT issued over 5G NR n78 band' },
  { id: 'LOG-002', timestamp: '2026-12-02T05:01:05Z', userId: 'u-luna', userName: 'Luna', deviceModel: 'OnePlus 12', networkType: '5G', signalStrengthDbm: -78, latencyMs: 18, packetLossPct: 0.1, throughputMbps: 368.2, endpoint: '/api/tasks', httpStatus: 200, payloadKb: 14.2, statusCategory: 'Nominal', message: 'Fetched 8 team tasks cleanly' },
  { id: 'LOG-003', timestamp: '2026-12-02T05:02:19Z', userId: 'u-nora', userName: 'Nora', deviceModel: 'Galaxy S24', networkType: '4G', signalStrengthDbm: -92, latencyMs: 64, packetLossPct: 0.6, throughputMbps: 46.8, endpoint: '/api/tasks', httpStatus: 200, payloadKb: 14.2, statusCategory: 'Nominal', message: 'LTE Band 40 sync completed' },
  { id: 'LOG-004', timestamp: '2026-12-02T05:03:44Z', userId: 'u-nora', userName: 'Nora', deviceModel: 'Galaxy S24', networkType: '4G', signalStrengthDbm: -108, latencyMs: 245, packetLossPct: 3.4, throughputMbps: 7.9, endpoint: '/api/tasks/sync', httpStatus: 504, payloadKb: 38.6, statusCategory: 'Error', message: 'Gateway timeout during weak LTE cell edge handoff' },
  { id: 'LOG-005', timestamp: '2026-12-02T05:04:30Z', userId: 'u-noah', userName: 'Noah', deviceModel: 'iPhone 15', networkType: '5G', signalStrengthDbm: -71, latencyMs: 12, packetLossPct: 0.0, throughputMbps: 448.0, endpoint: '/api/tasks/sync', httpStatus: 200, payloadKb: 38.6, statusCategory: 'Nominal', message: 'Batch offline queue reconciled (6 mutations)' },
  { id: 'LOG-006', timestamp: '2026-12-02T05:05:51Z', userId: 'u-zara', userName: 'Zara', deviceModel: 'Pixel 8 Pro', networkType: '4G', signalStrengthDbm: -97, latencyMs: 88, packetLossPct: 1.2, throughputMbps: 29.4, endpoint: '/api/tasks/TSK-105', httpStatus: 200, payloadKb: 4.5, statusCategory: 'Degraded', message: 'Fallback from 5G to 4G indoor basement corridor' },
  { id: 'LOG-007', timestamp: '2026-12-02T05:07:10Z', userId: 'u-luna', userName: 'Luna', deviceModel: 'OnePlus 12', networkType: '5G', signalStrengthDbm: -80, latencyMs: 21, packetLossPct: 0.2, throughputMbps: 318.9, endpoint: '/api/logs', httpStatus: 201, payloadKb: 62.1, statusCategory: 'Nominal', message: 'Batch telemetry upload committed' },
  { id: 'LOG-008', timestamp: '2026-12-02T05:08:22Z', userId: 'u-nora', userName: 'Nora', deviceModel: 'Galaxy S24', networkType: '4G', signalStrengthDbm: -102, latencyMs: 142, packetLossPct: 1.9, throughputMbps: 16.4, endpoint: '/api/tasks/TSK-103/comments', httpStatus: 201, payloadKb: 2.3, statusCategory: 'Degraded', message: 'Comment posted with retry backoff (attempt 2)' },
  { id: 'LOG-009', timestamp: '2026-12-02T05:09:40Z', userId: 'u-noah', userName: 'Noah', deviceModel: 'iPhone 15', networkType: '5G', signalStrengthDbm: -76, latencyMs: 16, packetLossPct: 0.0, throughputMbps: 394.1, endpoint: '/api/tasks/TSK-107', httpStatus: 200, payloadKb: 5.2, statusCategory: 'Nominal', message: 'Progress updated to 88% in real time' },
  { id: 'LOG-010', timestamp: '2026-12-02T05:11:03Z', userId: 'u-zara', userName: 'Zara', deviceModel: 'Pixel 8 Pro', networkType: '4G', signalStrengthDbm: -112, latencyMs: 318, packetLossPct: 4.8, throughputMbps: 4.2, endpoint: '/api/logs', httpStatus: 503, payloadKb: 54.0, statusCategory: 'Error', message: 'Service unavailable: high packet drop on congested eNodeB' },
  { id: 'LOG-011', timestamp: '2026-12-02T05:12:18Z', userId: 'u-leo', userName: 'Leo', deviceModel: 'iPad Pro M2', networkType: '5G', signalStrengthDbm: -69, latencyMs: 11, packetLossPct: 0.0, throughputMbps: 486.7, endpoint: '/api/tasks', httpStatus: 200, payloadKb: 15.1, statusCategory: 'Nominal', message: 'Review board refreshed cleanly' },
  { id: 'LOG-012', timestamp: '2026-12-02T05:13:47Z', userId: 'u-luna', userName: 'Luna', deviceModel: 'OnePlus 12', networkType: '4G', signalStrengthDbm: -94, latencyMs: 72, packetLossPct: 0.8, throughputMbps: 39.2, endpoint: '/api/auth/me', httpStatus: 200, payloadKb: 1.1, statusCategory: 'Nominal', message: 'Session token validated on LTE' },
  { id: 'LOG-013', timestamp: '2026-12-02T05:15:09Z', userId: 'u-nora', userName: 'Nora', deviceModel: 'Galaxy S24', networkType: '5G', signalStrengthDbm: -83, latencyMs: 24, packetLossPct: 0.3, throughputMbps: 279.5, endpoint: '/api/logs/report', httpStatus: 200, payloadKb: 22.8, statusCategory: 'Nominal', message: 'Generated 4G/5G variance summary' },
  { id: 'LOG-014', timestamp: '2026-12-02T05:16:33Z', userId: 'u-noah', userName: 'Noah', deviceModel: 'iPhone 15', networkType: '4G', signalStrengthDbm: -99, latencyMs: 118, packetLossPct: 1.5, throughputMbps: 21.6, endpoint: '/api/tasks/sync', httpStatus: 200, payloadKb: 18.4, statusCategory: 'Degraded', message: 'Worker thread throttled batch size during 4G jitter' },
  { id: 'LOG-015', timestamp: '2026-12-02T05:18:01Z', userId: 'u-zara', userName: 'Zara', deviceModel: 'Pixel 8 Pro', networkType: '5G', signalStrengthDbm: -75, latencyMs: 15, packetLossPct: 0.1, throughputMbps: 405.3, endpoint: '/api/routing', httpStatus: 201, payloadKb: 3.1, statusCategory: 'Nominal', message: 'Mobile route telemetry logged (Tasks -> AddTask)' },
  { id: 'LOG-016', timestamp: '2026-12-02T05:19:26Z', userId: 'u-ishaan', userName: 'Ishaan', deviceModel: 'Pixel 9', networkType: '5G', signalStrengthDbm: -89, latencyMs: 42, packetLossPct: 0.5, throughputMbps: 192.4, endpoint: '/api/tasks', httpStatus: 201, payloadKb: 3.9, statusCategory: 'Nominal', message: 'Created task TSK-106 on 5G NSA' },
  { id: 'LOG-017', timestamp: '2026-12-02T05:21:14Z', userId: 'u-nora', userName: 'Nora', deviceModel: 'Galaxy S24', networkType: '4G', signalStrengthDbm: -106, latencyMs: 196, packetLossPct: 2.7, throughputMbps: 11.2, endpoint: '/api/tasks', httpStatus: 408, payloadKb: 14.5, statusCategory: 'Error', message: 'Request timeout due to elevated 4G uplink loss' },
  { id: 'LOG-018', timestamp: '2026-12-02T05:22:45Z', userId: 'u-noah', userName: 'Noah', deviceModel: 'iPhone 15', networkType: '5G', signalStrengthDbm: -73, latencyMs: 13, packetLossPct: 0.0, throughputMbps: 432.6, endpoint: '/api/tasks/sync', httpStatus: 200, payloadKb: 9.7, statusCategory: 'Nominal', message: 'Delta sync completed in 13ms' },
  { id: 'LOG-019', timestamp: '2026-12-02T05:24:12Z', userId: 'u-zara', userName: 'Zara', deviceModel: 'Pixel 8 Pro', networkType: '4G', signalStrengthDbm: -91, latencyMs: 61, packetLossPct: 0.7, throughputMbps: 48.5, endpoint: '/api/tasks/TSK-101', httpStatus: 200, payloadKb: 4.1, statusCategory: 'Nominal', message: 'Task detail loaded on LTE carrier aggregation' },
  { id: 'LOG-020', timestamp: '2026-12-02T05:25:38Z', userId: 'u-leo', userName: 'Leo', deviceModel: 'iPad Pro M2', networkType: '5G', signalStrengthDbm: -72, latencyMs: 14, packetLossPct: 0.0, throughputMbps: 461.8, endpoint: '/api/logs', httpStatus: 200, payloadKb: 28.0, statusCategory: 'Nominal', message: 'Audit log stream retrieved' },
  { id: 'LOG-021', timestamp: '2026-12-02T05:27:04Z', userId: 'u-luna', userName: 'Luna', deviceModel: 'OnePlus 12', networkType: '5G', signalStrengthDbm: -95, latencyMs: 58, packetLossPct: 0.9, throughputMbps: 145.0, endpoint: '/api/tasks/sync', httpStatus: 200, payloadKb: 24.4, statusCategory: 'Degraded', message: '5G mmWave obstruction caused transient jitter' },
  { id: 'LOG-022', timestamp: '2026-12-02T05:28:50Z', userId: 'u-ishaan', userName: 'Ishaan', deviceModel: 'Pixel 9', networkType: '4G', signalStrengthDbm: -95, latencyMs: 79, packetLossPct: 1.0, throughputMbps: 34.1, endpoint: '/api/logs', httpStatus: 201, payloadKb: 41.2, statusCategory: 'Nominal', message: 'Uploaded field test log batch' },
  { id: 'LOG-023', timestamp: '2026-12-02T05:30:11Z', userId: 'u-noah', userName: 'Noah', deviceModel: 'iPhone 15', networkType: '5G', signalStrengthDbm: -70, latencyMs: 12, packetLossPct: 0.0, throughputMbps: 455.9, endpoint: '/api/tasks/TSK-108', httpStatus: 200, payloadKb: 4.8, statusCategory: 'Nominal', message: 'Worker pool metrics synchronized' },
  { id: 'LOG-024', timestamp: '2026-12-02T05:31:29Z', userId: 'u-zara', userName: 'Zara', deviceModel: 'Pixel 8 Pro', networkType: '4G', signalStrengthDbm: -110, latencyMs: 284, packetLossPct: 4.1, throughputMbps: 5.6, endpoint: '/api/tasks/TSK-105/comments', httpStatus: 502, payloadKb: 2.1, statusCategory: 'Error', message: 'Bad gateway during tunnel signal drop' },
];

export const INITIAL_ROUTING_EVENTS: MobileRouteEvent[] = [
  {
    id: 'RTE-01',
    timestamp: '2026-12-02T05:00:12Z',
    fromScreen: 'Login',
    toScreen: 'Home',
    networkType: '5G',
    cellTowerId: 'gNB-CHN-402',
    handoffOccurred: false,
    routeHopPath: ['Flutter Router', '5G gNodeB (402)', 'Edge Gateway', 'FastAPI Auth', 'MySQL'],
    transitionMs: 38,
    cacheSource: 'Network + SQLite',
  },
  {
    id: 'RTE-02',
    timestamp: '2026-12-02T05:05:51Z',
    fromScreen: 'Home',
    toScreen: 'Tasks',
    networkType: '4G',
    cellTowerId: 'eNB-CHN-118',
    handoffOccurred: true,
    routeHopPath: ['Flutter Router', '4G eNodeB (118)', 'Regional Core', 'FastAPI Tasks', 'MySQL'],
    transitionMs: 92,
    cacheSource: 'Network + SQLite',
  },
  {
    id: 'RTE-03',
    timestamp: '2026-12-02T05:14:20Z',
    fromScreen: 'Tasks',
    toScreen: 'AddTask',
    networkType: 'Offline',
    cellTowerId: 'LOCAL-DEVICE',
    handoffOccurred: false,
    routeHopPath: ['Flutter Router', 'SQLite Local Store', 'Pending Sync Queue'],
    transitionMs: 14,
    cacheSource: 'SQLite Local Cache',
  },
  {
    id: 'RTE-04',
    timestamp: '2026-12-02T05:18:01Z',
    fromScreen: 'AddTask',
    toScreen: 'TaskDetail',
    networkType: '5G',
    cellTowerId: 'gNB-CHN-405',
    handoffOccurred: true,
    routeHopPath: ['Flutter Router', '5G gNodeB (405)', 'Edge Gateway', 'FastAPI Sync', 'MySQL'],
    transitionMs: 41,
    cacheSource: 'Network + SQLite',
  },
  {
    id: 'RTE-05',
    timestamp: '2026-12-02T05:24:12Z',
    fromScreen: 'TaskDetail',
    toScreen: 'Profile',
    networkType: '4G',
    cellTowerId: 'eNB-CHN-121',
    handoffOccurred: false,
    routeHopPath: ['Flutter Router', '4G eNodeB (121)', 'Regional Core', 'FastAPI Profile', 'MySQL'],
    transitionMs: 67,
    cacheSource: 'Network + SQLite',
  },
];

export function convertToCsv(rows: ReadonlyArray<object>): string {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const escapeCell = (val: unknown): string => {
    const str = typeof val === 'object' && val !== null ? JSON.stringify(val) : String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const headerLine = headers.join(',');
  const dataLines = rows.map((row) => {
    const record = row as Record<string, unknown>;
    return headers.map((h) => escapeCell(record[h])).join(',');
  });
  return [headerLine, ...dataLines].join('\n');
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
