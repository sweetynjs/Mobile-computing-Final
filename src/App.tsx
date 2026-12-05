import { useCallback, useEffect, useState } from 'react';
import {
  Code2,
  Database,
  GitBranch,
  LayoutDashboard,
  Menu,
  Network,
  Plus,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CodeImplementationView } from './components/CodeImplementationView';
import { DatasetExplorer } from './components/DatasetExplorer';
import { Module1Connectivity } from './components/Module1Connectivity';
import { Module2NetworkAnalytics } from './components/Module2NetworkAnalytics';
import { Module3MobileRouting } from './components/Module3MobileRouting';
import { Module4SyncCollaboration } from './components/Module4SyncCollaboration';
import { OverviewDashboard, type WorkspaceSection } from './components/OverviewDashboard';
import { NewTaskModal } from './components/NewTaskModal';
import {
  INITIAL_NETWORK_LOGS,
  INITIAL_ROUTING_EVENTS,
  INITIAL_TASKS,
  INITIAL_USERS,
} from './data/datasets';
import type {
  MobileRouteEvent,
  NetworkLogEntry,
  NetworkMode,
  SyncQueueItem,
  TaskComment,
  TaskItem,
  TaskPriority,
  UserProfile,
} from './types/capstone';
import { computeChecksum } from './utils/logWorker';

const CACHE_TASKS_KEY = 'tasksync_local_tasks_cache_v2';
const CACHE_QUEUE_KEY = 'tasksync_pending_sync_queue_v2';

const NAV_ITEMS: Array<{
  id: WorkspaceSection;
  label: string;
  subLabel: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Project Overview', subLabel: 'Abstract & Objectives', icon: LayoutDashboard },
  { id: 'module1', label: 'Connectivity', subLabel: 'Auth & Log Upload', icon: ShieldCheck },
  { id: 'module2', label: '4G / 5G Services', subLabel: 'Network Diagnostics', icon: Network },
  { id: 'module3', label: 'Mobile Routing', subLabel: 'Screens & Handoffs', icon: GitBranch },
  { id: 'module4', label: 'Sync & Threads', subLabel: 'Offline Queue & Workers', icon: RefreshCw },
  { id: 'datasets', label: 'Datasets Explorer', subLabel: 'CSV & JSON Data', icon: Database },
  { id: 'code', label: 'Source Code', subLabel: 'FastAPI, MySQL, Flutter', icon: Code2 },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newTaskOpen, setNewTaskOpen] = useState(false);

  const [users, setUsers] = useState<UserProfile[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<UserProfile>(INITIAL_USERS[0]);
  const [authToken, setAuthToken] = useState<string>('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.capstone-session');

  const [tasks, setTasks] = useState<TaskItem[]>(() => {
    try {
      const cached = localStorage.getItem(CACHE_TASKS_KEY);
      if (cached) return JSON.parse(cached) as TaskItem[];
    } catch {
      // Ignore parse errors
    }
    return INITIAL_TASKS;
  });

  const [syncQueue, setSyncQueue] = useState<SyncQueueItem[]>(() => {
    try {
      const cached = localStorage.getItem(CACHE_QUEUE_KEY);
      if (cached) return JSON.parse(cached) as SyncQueueItem[];
    } catch {
      // Ignore parse errors
    }
    return [];
  });

  const [logs, setLogs] = useState<NetworkLogEntry[]>(INITIAL_NETWORK_LOGS);
  const [routingEvents, setRoutingEvents] = useState<MobileRouteEvent[]>(INITIAL_ROUTING_EVENTS);
  const [networkMode, setNetworkMode] = useState<NetworkMode>('5G');
  const [isSyncing, setIsSyncing] = useState(false);

  // Persist local SQLite-style cache in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CACHE_TASKS_KEY, JSON.stringify(tasks));
      localStorage.setItem(CACHE_QUEUE_KEY, JSON.stringify(syncQueue));
    } catch {
      // Ignore storage quota errors
    }
  }, [tasks, syncQueue]);

  // Hydrate initial server data on mount (and issue real JWT for default user)
  useEffect(() => {
    async function bootstrap() {
      try {
        const [usersRes, tasksRes, logsRes, routingRes, authRes] = await Promise.all([
          fetch('/api/users'),
          fetch('/api/tasks'),
          fetch('/api/logs'),
          fetch('/api/routing'),
          fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: INITIAL_USERS[0].email, password: 'capstone123' }),
          }),
        ]);

        if (usersRes.ok) {
          const data = await usersRes.json();
          if (Array.isArray(data.users) && data.users.length > 0) setUsers(data.users);
        }
        if (tasksRes.ok) {
          const data = await tasksRes.json();
          const hasPending = localStorage.getItem(CACHE_QUEUE_KEY);
          const pendingList = hasPending ? (JSON.parse(hasPending) as SyncQueueItem[]) : [];
          if (Array.isArray(data.tasks) && pendingList.length === 0) {
            setTasks(data.tasks);
          }
        }
        if (logsRes.ok) {
          const data = await logsRes.json();
          if (Array.isArray(data.logs)) setLogs(data.logs);
        }
        if (routingRes.ok) {
          const data = await routingRes.json();
          if (Array.isArray(data.events)) setRoutingEvents(data.events);
        }
        if (authRes.ok) {
          const data = await authRes.json();
          if (data.token && data.user) {
            setAuthToken(data.token);
            setCurrentUser(data.user);
          }
        }
      } catch {
        // Fallback smoothly to local cached datasets
      }
    }
    bootstrap();
  }, []);

  const handleSyncQueue = useCallback(async () => {
    if (syncQueue.length === 0 || networkMode === 'Offline') return;
    setIsSyncing(true);
    try {
      const res = await fetch('/api/tasks/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ queue: syncQueue }),
      });
      if (res.ok) {
        const data = await res.json();
        setTasks(data.tasks);
        setSyncQueue([]);
      }
    } finally {
      setIsSyncing(false);
    }
  }, [syncQueue, networkMode, authToken]);

  // Auto-sync when connectivity returns from Offline to 4G/5G
  useEffect(() => {
    if (networkMode !== 'Offline' && syncQueue.length > 0) {
      handleSyncQueue();
    }
  }, [networkMode, syncQueue.length, handleSyncQueue]);

  async function handleCreateTask(input: {
    title: string;
    description: string;
    assignee: string;
    assigneeId: string;
    priority: TaskPriority;
    deadline: string;
    moduleTag: string;
  }) {
    const newId = `TSK-${Math.floor(200 + Math.random() * 799)}`;
    const draftTask: TaskItem = {
      id: newId,
      title: input.title,
      description: input.description,
      assignee: input.assignee,
      assigneeId: input.assigneeId,
      priority: input.priority,
      status: 'Todo',
      progress: 0,
      deadline: input.deadline,
      moduleTag: input.moduleTag,
      version: 1,
      updatedAt: new Date().toISOString(),
      pendingSync: networkMode === 'Offline',
      comments: [],
    };

    if (networkMode === 'Offline') {
      setTasks((prev) => [draftTask, ...prev]);
      const queueItem: SyncQueueItem = {
        id: `SYN-${Date.now().toString().slice(-5)}`,
        action: 'CREATE_TASK',
        entityId: newId,
        summary: `Create task "${input.title}"`,
        payload: draftTask,
        queuedAt: new Date().toISOString(),
        attempts: 0,
        checksum: computeChecksum(draftTask),
      };
      setSyncQueue((prev) => [queueItem, ...prev]);
      return;
    }

    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(draftTask),
    });
    if (res.ok) {
      const data = await res.json();
      setTasks((prev) => [data.task, ...prev]);
    }
  }

  async function handleUpdateTask(taskId: string, patch: Partial<TaskItem>) {
    if (networkMode === 'Offline') {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                ...patch,
                pendingSync: true,
                updatedAt: new Date().toISOString(),
              }
            : t,
        ),
      );
      const queueItem: SyncQueueItem = {
        id: `SYN-${Date.now().toString().slice(-5)}`,
        action: 'UPDATE_TASK',
        entityId: taskId,
        summary: `Update ${taskId} (${Object.keys(patch).join(', ')})`,
        payload: patch,
        queuedAt: new Date().toISOString(),
        attempts: 0,
        checksum: computeChecksum({ taskId, patch }),
      };
      setSyncQueue((prev) => [queueItem, ...prev]);
      return;
    }

    const res = await fetch(`/api/tasks/${taskId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === taskId ? data.task : t)));
    }
  }

  async function handleAddComment(taskId: string, content: string) {
    const comment: TaskComment = {
      id: `CMT-${Date.now().toString().slice(-5)}`,
      taskId,
      authorName: currentUser.name,
      authorId: currentUser.id,
      content,
      createdAt: new Date().toISOString(),
      pendingSync: networkMode === 'Offline',
    };

    if (networkMode === 'Offline') {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                pendingSync: true,
                comments: [...t.comments, comment],
              }
            : t,
        ),
      );
      const queueItem: SyncQueueItem = {
        id: `SYN-${Date.now().toString().slice(-5)}`,
        action: 'ADD_COMMENT',
        entityId: taskId,
        summary: `Comment on ${taskId} by ${currentUser.name}`,
        payload: comment,
        queuedAt: new Date().toISOString(),
        attempts: 0,
        checksum: computeChecksum(comment),
      };
      setSyncQueue((prev) => [queueItem, ...prev]);
      return;
    }

    const res = await fetch(`/api/tasks/${taskId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        authorName: currentUser.name,
        authorId: currentUser.id,
        content,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === taskId ? data.task : t)));
    }
  }

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeSection)?.label || 'Project Overview';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        <div className="h-14 px-5 border-b border-slate-200 flex items-center">
          <button
            type="button"
            onClick={() => setActiveSection('overview')}
            className="text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap cursor-pointer"
          >
            TaskSync
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-50 text-blue-800'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-blue-700' : 'text-slate-400'}`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{item.label}</p>
                  <p className="text-[11px] text-slate-500 truncate">{item.subLabel}</p>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 text-xs space-y-1">
          <p className="font-medium text-slate-900 truncate">{currentUser.name}</p>
          <p className="text-slate-500 truncate">
            {networkMode === 'Offline' ? 'Offline Cache' : `Online (${networkMode})`} ·{' '}
            {syncQueue.length} queued
          </p>
        </div>
      </aside>

      {/* Mobile Slide-Over Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-white h-full border-r border-slate-200 flex flex-col z-10">
            <div className="h-14 px-4 border-b border-slate-200 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">TaskSync</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 cursor-pointer ${
                      active ? 'bg-blue-50 text-blue-800' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${active ? 'text-blue-700' : 'text-slate-400'}`}
                    />
                    <div>
                      <p className="text-xs font-semibold">{item.label}</p>
                      <p className="text-[11px] text-slate-500">{item.subLabel}</p>
                    </div>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (Single Row, Clean Breadcrumb + Primary Action) */}
        <header className="h-14 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500 truncate">
              <span className="hidden sm:inline">TaskSync</span>
              <span className="hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 truncate">{activeNavLabel}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setNewTaskOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Task
          </button>
        </header>

        {/* Active Module Viewport */}
        <main className="flex-1 p-4 lg:p-8 max-w-[1280px] w-full mx-auto">
          {activeSection === 'overview' && (
            <OverviewDashboard
              tasks={tasks}
              logs={logs}
              syncQueue={syncQueue}
              networkMode={networkMode}
              onNavigate={setActiveSection}
              onOpenNewTask={() => setNewTaskOpen(true)}
            />
          )}

          {activeSection === 'module1' && (
            <Module1Connectivity
              currentUser={currentUser}
              authToken={authToken}
              users={users}
              logs={logs}
              onAuthenticated={(user, token) => {
                setCurrentUser(user);
                setAuthToken(token);
                setUsers((prev) => (prev.some((u) => u.id === user.id) ? prev : [...prev, user]));
              }}
              onLogsAdded={(newLogs) => setLogs((prev) => [...newLogs, ...prev])}
            />
          )}

          {activeSection === 'module2' && <Module2NetworkAnalytics logs={logs} />}

          {activeSection === 'module3' && (
            <Module3MobileRouting
              currentUser={currentUser}
              users={users}
              tasks={tasks}
              routingEvents={routingEvents}
              networkMode={networkMode}
              onNetworkModeChange={setNetworkMode}
              onRouteRecorded={(ev) => setRoutingEvents((prev) => [ev, ...prev].slice(0, 60))}
              onCreateTask={handleCreateTask}
            />
          )}

          {activeSection === 'module4' && (
            <Module4SyncCollaboration
              currentUser={currentUser}
              users={users}
              tasks={tasks}
              logs={logs}
              syncQueue={syncQueue}
              networkMode={networkMode}
              isSyncing={isSyncing}
              onNetworkModeChange={setNetworkMode}
              onTriggerSync={handleSyncQueue}
              onUpdateTask={handleUpdateTask}
              onAddComment={handleAddComment}
              onOpenNewTask={() => setNewTaskOpen(true)}
            />
          )}

          {activeSection === 'datasets' && (
            <DatasetExplorer logs={logs} tasks={tasks} routingEvents={routingEvents} />
          )}

          {activeSection === 'code' && <CodeImplementationView />}
        </main>
      </div>

      <NewTaskModal
        isOpen={newTaskOpen}
        users={users}
        currentUser={currentUser}
        networkMode={networkMode}
        onClose={() => setNewTaskOpen(false)}
        onCreateTask={handleCreateTask}
      />
    </div>
  );
}
