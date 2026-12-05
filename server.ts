import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_NETWORK_LOGS,
  INITIAL_ROUTING_EVENTS,
  INITIAL_TASKS,
  INITIAL_USERS,
} from './src/data/datasets.ts';
import type {
  MobileRouteEvent,
  NetworkLogEntry,
  TaskComment,
  TaskItem,
  UserProfile,
} from './src/types/capstone.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'capstone-mobile-task-secret-key';

interface StoredUser extends UserProfile {
  passwordHash: string;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 32).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 32);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function base64UrlEncode(data: string): string {
  return Buffer.from(data)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function signJwt(payload: Record<string, unknown>): string {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64UrlEncode(
    JSON.stringify({
      ...payload,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24,
    }),
  );
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `${header}.${body}.${signature}`;
}

function verifyJwt(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expected = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  if (sig !== expected) return null;
  try {
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as Record<
      string,
      unknown
    >;
    if (typeof decoded.exp === 'number' && decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

// Seed server-side state from capstone datasets
const defaultDemoHash = hashPassword('capstone123');
const usersStore: StoredUser[] = INITIAL_USERS.map((u) => ({
  ...u,
  passwordHash: defaultDemoHash,
}));

let tasksStore: TaskItem[] = INITIAL_TASKS.map((t) => ({
  ...t,
  comments: [...t.comments],
}));

let logsStore: NetworkLogEntry[] = [...INITIAL_NETWORK_LOGS];
let routingStore: MobileRouteEvent[] = [...INITIAL_ROUTING_EVENTS];

function sanitizeUser(user: StoredUser): UserProfile {
  const { passwordHash: _ignored, ...safe } = user;
  return safe;
}

function parseRawLogText(rawText: string, defaultUser: UserProfile): NetworkLogEntry[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  // Try JSON array or object first
  if (rawText.trim().startsWith('[') || rawText.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(rawText);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      return items.map((item, idx) => {
        const net = String(item.networkType || item.network || '5G').toUpperCase() === '4G' ? '4G' : '5G';
        const latency = Number(item.latencyMs ?? item.latency ?? (net === '5G' ? 18 : 78));
        const loss = Number(item.packetLossPct ?? item.packetLoss ?? (net === '5G' ? 0.1 : 1.1));
        const httpStatus = Number(item.httpStatus ?? item.status ?? 200);
        const category: 'Nominal' | 'Degraded' | 'Error' =
          httpStatus >= 400 || loss > 2.0 || latency > 180
            ? 'Error'
            : loss > 0.8 || latency > 85
              ? 'Degraded'
              : 'Nominal';

        return {
          id: String(item.id || `LOG-UP-${Date.now()}-${idx}`),
          timestamp: String(item.timestamp || new Date().toISOString()),
          userId: String(item.userId || defaultUser.id),
          userName: String(item.userName || defaultUser.name),
          deviceModel: String(item.deviceModel || defaultUser.deviceModel),
          networkType: net,
          signalStrengthDbm: Number(item.signalStrengthDbm ?? (net === '5G' ? -76 : -94)),
          latencyMs: latency,
          packetLossPct: loss,
          throughputMbps: Number(item.throughputMbps ?? (net === '5G' ? 350 : 38)),
          endpoint: String(item.endpoint || '/api/tasks'),
          httpStatus,
          payloadKb: Number(item.payloadKb ?? 8.4),
          statusCategory: category,
          message: String(item.message || 'Uploaded JSON mobile log record'),
        };
      });
    } catch {
      // Fall through to CSV/line parser
    }
  }

  const parsedEntries: NetworkLogEntry[] = [];
  lines.forEach((line, idx) => {
    // Skip CSV header if present
    if (idx === 0 && line.toLowerCase().includes('networktype') && line.toLowerCase().includes('latency')) {
      return;
    }

    const parts = line.split(',').map((p) => p.trim());
    if (parts.length >= 6) {
      const netRaw = parts.find((p) => p === '4G' || p === '5G') || (line.includes('4G') ? '4G' : '5G');
      const net: '4G' | '5G' = netRaw === '4G' ? '4G' : '5G';
      const nums = parts
        .map((p) => Number(p))
        .filter((n) => !Number.isNaN(n));
      const signal = nums.find((n) => n < 0) ?? (net === '5G' ? -77 : -96);
      const latency = nums.find((n) => n >= 1 && n < 1000 && !Number.isInteger(n) === false && n !== 200 && n !== 201 && n !== 503 && n !== 504) ?? (net === '5G' ? 19 : 84);
      const status = nums.find((n) => n >= 100 && n <= 599 && Number.isInteger(n)) ?? 200;
      const loss = Number(parts.find((p) => /^\d+(\.\d+)?$/.test(p) && Number(p) <= 25 && p.includes('.')) ?? (net === '5G' ? 0.1 : 1.2));
      const throughput = Number(parts.find((p) => /^\d+(\.\d+)?$/.test(p) && Number(p) > 25 && Number(p) < 1200) ?? (net === '5G' ? 310 : 36));
      const endpoint = parts.find((p) => p.startsWith('/')) || '/api/tasks/sync';
      const category: 'Nominal' | 'Degraded' | 'Error' =
        status >= 400 || loss > 2.0 || latency > 180
          ? 'Error'
          : loss > 0.8 || latency > 85
            ? 'Degraded'
            : 'Nominal';

      parsedEntries.push({
        id: `LOG-${Date.now().toString().slice(-5)}-${idx + 1}`,
        timestamp: new Date().toISOString(),
        userId: defaultUser.id,
        userName: defaultUser.name,
        deviceModel: defaultUser.deviceModel,
        networkType: net,
        signalStrengthDbm: signal,
        latencyMs: latency,
        packetLossPct: loss,
        throughputMbps: throughput,
        endpoint,
        httpStatus: status,
        payloadKb: 12.5,
        statusCategory: category,
        message: parts[parts.length - 1] || 'Parsed uploaded log entry',
      });
    } else {
      // Unstructured log text line parser: e.g. "[5G] /api/tasks 200 latency=16ms loss=0.0% rsrp=-74dBm"
      const net: '4G' | '5G' = line.toUpperCase().includes('4G') ? '4G' : '5G';
      const latencyMatch = line.match(/latency[=:\s]+(\d+(?:\.\d+)?)/i);
      const lossMatch = line.match(/loss[=:\s]+(\d+(?:\.\d+)?)/i);
      const rsrpMatch = line.match(/rsrp[=:\s]+(-\d+)/i);
      const throughputMatch = line.match(/(?:throughput|bw|speed)[=:\s]+(\d+(?:\.\d+)?)/i);
      const statusMatch = line.match(/\b([245]\d{2})\b/);
      const endpointMatch = line.match(/(\/api\/[a-zA-Z0-9/_-]+)/);

      const latency = latencyMatch ? Number(latencyMatch[1]) : net === '5G' ? 17 : 86;
      const loss = lossMatch ? Number(lossMatch[1]) : net === '5G' ? 0.1 : 1.4;
      const signal = rsrpMatch ? Number(rsrpMatch[1]) : net === '5G' ? -76 : -97;
      const throughput = throughputMatch ? Number(throughputMatch[1]) : net === '5G' ? 342 : 34;
      const status = statusMatch ? Number(statusMatch[1]) : 200;
      const endpoint = endpointMatch ? endpointMatch[1] : '/api/tasks';
      const category: 'Nominal' | 'Degraded' | 'Error' =
        status >= 400 || loss > 2.0 || latency > 180
          ? 'Error'
          : loss > 0.8 || latency > 85
            ? 'Degraded'
            : 'Nominal';

      parsedEntries.push({
        id: `LOG-${Date.now().toString().slice(-5)}-${idx + 1}`,
        timestamp: new Date().toISOString(),
        userId: defaultUser.id,
        userName: defaultUser.name,
        deviceModel: defaultUser.deviceModel,
        networkType: net,
        signalStrengthDbm: signal,
        latencyMs: latency,
        packetLossPct: loss,
        throughputMbps: throughput,
        endpoint,
        httpStatus: status,
        payloadKb: Number((line.length / 128 + 1.5).toFixed(1)),
        statusCategory: category,
        message: line.slice(0, 120),
      });
    }
  });

  return parsedEntries;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Module 1: Authentication & User Management
  app.get('/api/users', (_req, res) => {
    res.json({ users: usersStore.map(sanitizeUser) });
  });

  app.post('/api/auth/register', (req, res) => {
    const { name, email, password, rollNumber, role, deviceModel, preferredNetwork } = req.body || {};
    if (!name || !email || !password) {
      res.status(400).json({ error: 'Name, email, and password are required.' });
      return;
    }
    if (String(password).length < 6) {
      res.status(422).json({ error: 'Password must be at least 6 characters.' });
      return;
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    if (usersStore.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const newUser: StoredUser = {
      id: `u-${Date.now()}`,
      name: String(name).trim(),
      rollNumber: String(rollNumber || `STU-${Math.floor(100000 + Math.random() * 899999)}`),
      email: normalizedEmail,
      role: String(role || 'Team Member'),
      deviceModel: String(deviceModel || 'Android Mobile Client'),
      preferredNetwork: preferredNetwork === '4G' ? '4G' : '5G',
      passwordHash: hashPassword(String(password)),
    };
    usersStore.push(newUser);
    const token = signJwt({ sub: newUser.id, email: newUser.email, name: newUser.name });
    res.status(201).json({ token, user: sanitizeUser(newUser) });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const found = usersStore.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!found || !verifyPassword(String(password), found.passwordHash)) {
      res.status(401).json({ error: 'Invalid credentials. Check email and password.' });
      return;
    }
    const token = signJwt({ sub: found.id, email: found.email, name: found.name });
    res.json({ token, user: sanitizeUser(found) });
  });

  app.get('/api/auth/me', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    const decoded = token ? verifyJwt(token) : null;
    if (!decoded) {
      res.status(401).json({ error: 'Invalid or expired JWT token.' });
      return;
    }
    const found = usersStore.find((u) => u.id === decoded.sub);
    if (!found) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: sanitizeUser(found), claims: decoded });
  });

  // Module 1 & 2: Log Submission & 4G/5G Analytics
  app.get('/api/logs', (_req, res) => {
    res.json({ logs: logsStore });
  });

  app.post('/api/logs', (req, res) => {
    const { rawText, entry, userId } = req.body || {};
    const actingUser = usersStore.find((u) => u.id === userId) || usersStore[0];

    let added: NetworkLogEntry[] = [];
    if (entry && typeof entry === 'object') {
      const net: '4G' | '5G' = entry.networkType === '4G' ? '4G' : '5G';
      const latency = Number(entry.latencyMs ?? 20);
      const loss = Number(entry.packetLossPct ?? 0);
      const httpStatus = Number(entry.httpStatus ?? 200);
      const category: 'Nominal' | 'Degraded' | 'Error' =
        httpStatus >= 400 || loss > 2.0 || latency > 180
          ? 'Error'
          : loss > 0.8 || latency > 85
            ? 'Degraded'
            : 'Nominal';

      added = [
        {
          id: `LOG-${Date.now().toString().slice(-5)}`,
          timestamp: new Date().toISOString(),
          userId: actingUser.id,
          userName: actingUser.name,
          deviceModel: String(entry.deviceModel || actingUser.deviceModel),
          networkType: net,
          signalStrengthDbm: Number(entry.signalStrengthDbm ?? -78),
          latencyMs: latency,
          packetLossPct: loss,
          throughputMbps: Number(entry.throughputMbps ?? 250),
          endpoint: String(entry.endpoint || '/api/tasks'),
          httpStatus,
          payloadKb: Number(entry.payloadKb ?? 6.4),
          statusCategory: category,
          message: String(entry.message || 'Submitted via Mobile Connectivity Console'),
        },
      ];
    } else if (typeof rawText === 'string' && rawText.trim().length > 0) {
      added = parseRawLogText(rawText, sanitizeUser(actingUser));
    } else {
      res.status(400).json({ error: 'Provide either rawText log content or a structured log entry.' });
      return;
    }

    logsStore = [...added, ...logsStore];
    res.status(201).json({
      storedCount: added.length,
      added,
      totalLogs: logsStore.length,
    });
  });

  app.get('/api/logs/report', (_req, res) => {
    const g4 = logsStore.filter((l) => l.networkType === '4G');
    const g5 = logsStore.filter((l) => l.networkType === '5G');
    const avg = (items: NetworkLogEntry[], field: keyof NetworkLogEntry) => {
      if (items.length === 0) return 0;
      const sum = items.reduce((acc, item) => acc + Number(item[field] || 0), 0);
      return Number((sum / items.length).toFixed(2));
    };

    const issues = logsStore.filter((l) => l.statusCategory !== 'Nominal');
    res.json({
      generatedAt: new Date().toISOString(),
      totalSamples: logsStore.length,
      summary4G: {
        count: g4.length,
        avgLatencyMs: avg(g4, 'latencyMs'),
        avgPacketLossPct: avg(g4, 'packetLossPct'),
        avgThroughputMbps: avg(g4, 'throughputMbps'),
        avgSignalDbm: avg(g4, 'signalStrengthDbm'),
      },
      summary5G: {
        count: g5.length,
        avgLatencyMs: avg(g5, 'latencyMs'),
        avgPacketLossPct: avg(g5, 'packetLossPct'),
        avgThroughputMbps: avg(g5, 'throughputMbps'),
        avgSignalDbm: avg(g5, 'signalStrengthDbm'),
      },
      issues,
    });
  });

  // Module 3: Mobile Routing Telemetry
  app.get('/api/routing', (_req, res) => {
    res.json({ events: routingStore });
  });

  app.post('/api/routing', (req, res) => {
    const { fromScreen, toScreen, networkType, cellTowerId, handoffOccurred, routeHopPath, transitionMs, cacheSource } =
      req.body || {};
    if (!fromScreen || !toScreen) {
      res.status(400).json({ error: 'fromScreen and toScreen are required.' });
      return;
    }
    const newEvent: MobileRouteEvent = {
      id: `RTE-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString(),
      fromScreen,
      toScreen,
      networkType: networkType || '5G',
      cellTowerId: cellTowerId || 'gNB-CHN-402',
      handoffOccurred: Boolean(handoffOccurred),
      routeHopPath: Array.isArray(routeHopPath)
        ? routeHopPath
        : ['Flutter Router', '5G gNodeB', 'FastAPI', 'MySQL'],
      transitionMs: Number(transitionMs ?? 32),
      cacheSource: cacheSource || 'Network + SQLite',
    };
    routingStore = [newEvent, ...routingStore].slice(0, 60);
    res.status(201).json({ event: newEvent });
  });

  // Module 4: Collaborative Tasks & Offline Queue Sync
  app.get('/api/tasks', (_req, res) => {
    res.json({ tasks: tasksStore });
  });

  app.post('/api/tasks', (req, res) => {
    const { id, title, description, assignee, assigneeId, priority, status, progress, deadline, moduleTag } =
      req.body || {};
    if (!title || !assignee) {
      res.status(400).json({ error: 'Task title and assignee are required.' });
      return;
    }
    const created: TaskItem = {
      id: id || `TSK-${Math.floor(200 + Math.random() * 799)}`,
      title: String(title).trim(),
      description: String(description || ''),
      assignee: String(assignee),
      assigneeId: String(assigneeId || 'u-zara'),
      priority: priority === 'High' || priority === 'Low' ? priority : 'Medium',
      status:
        status === 'In Progress' || status === 'Review' || status === 'Completed'
          ? status
          : 'Todo',
      progress: Number(progress ?? 0),
      deadline: String(deadline || '2026-12-18'),
      moduleTag: String(moduleTag || 'Sync & Threads'),
      version: 1,
      updatedAt: new Date().toISOString(),
      pendingSync: false,
      comments: [],
    };
    tasksStore = [created, ...tasksStore];
    res.status(201).json({ task: created });
  });

  app.patch('/api/tasks/:id', (req, res) => {
    const { id } = req.params;
    const idx = tasksStore.findIndex((t) => t.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    const existing = tasksStore[idx];
    const updated: TaskItem = {
      ...existing,
      ...req.body,
      id: existing.id,
      version: existing.version + 1,
      updatedAt: new Date().toISOString(),
      pendingSync: false,
      comments: existing.comments,
    };
    tasksStore[idx] = updated;
    res.json({ task: updated });
  });

  app.delete('/api/tasks/:id', (req, res) => {
    const { id } = req.params;
    const before = tasksStore.length;
    tasksStore = tasksStore.filter((t) => t.id !== id);
    if (tasksStore.length === before) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    res.json({ deletedId: id });
  });

  app.post('/api/tasks/:id/comments', (req, res) => {
    const { id } = req.params;
    const { authorName, authorId, content } = req.body || {};
    const idx = tasksStore.findIndex((t) => t.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    if (!content || !String(content).trim()) {
      res.status(400).json({ error: 'Comment content is required.' });
      return;
    }
    const comment: TaskComment = {
      id: `CMT-${Date.now().toString().slice(-5)}`,
      taskId: id,
      authorName: String(authorName || 'Team Member'),
      authorId: String(authorId || 'u-zara'),
      content: String(content).trim(),
      createdAt: new Date().toISOString(),
      pendingSync: false,
    };
    tasksStore[idx] = {
      ...tasksStore[idx],
      version: tasksStore[idx].version + 1,
      updatedAt: new Date().toISOString(),
      comments: [...tasksStore[idx].comments, comment],
    };
    res.status(201).json({ comment, task: tasksStore[idx] });
  });

  app.post('/api/tasks/sync', (req, res) => {
    const { queue } = req.body || {};
    if (!Array.isArray(queue)) {
      res.status(400).json({ error: 'Expected queue array.' });
      return;
    }

    let reconciledCount = 0;
    for (const item of queue) {
      if (item.action === 'CREATE_TASK' && item.payload) {
        const exists = tasksStore.some((t) => t.id === item.payload.id);
        if (!exists) {
          tasksStore = [
            {
              ...item.payload,
              pendingSync: false,
              version: 1,
              updatedAt: new Date().toISOString(),
            },
            ...tasksStore,
          ];
        }
        reconciledCount++;
      } else if (item.action === 'UPDATE_TASK' && item.payload) {
        const idx = tasksStore.findIndex((t) => t.id === item.entityId);
        if (idx !== -1) {
          tasksStore[idx] = {
            ...tasksStore[idx],
            ...item.payload,
            pendingSync: false,
            version: tasksStore[idx].version + 1,
            updatedAt: new Date().toISOString(),
          };
        }
        reconciledCount++;
      } else if (item.action === 'ADD_COMMENT' && item.payload) {
        const idx = tasksStore.findIndex((t) => t.id === item.entityId);
        if (idx !== -1) {
          const exists = tasksStore[idx].comments.some((c) => c.id === item.payload.id);
          if (!exists) {
            tasksStore[idx] = {
              ...tasksStore[idx],
              version: tasksStore[idx].version + 1,
              updatedAt: new Date().toISOString(),
              comments: [
                ...tasksStore[idx].comments,
                { ...item.payload, pendingSync: false },
              ],
            };
          }
        }
        reconciledCount++;
      }
    }

    res.json({
      reconciledCount,
      syncedAt: new Date().toISOString(),
      tasks: tasksStore,
    });
  });

  // Vite dev middleware or static dist serving
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Capstone server running at http://localhost:${PORT}`);
  });
}

startServer();
