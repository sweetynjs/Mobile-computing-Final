import { useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Cpu,
  MessageSquare,
  Plus,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import type {
  NetworkLogEntry,
  NetworkMode,
  SyncQueueItem,
  TaskItem,
  TaskStatus,
  UserProfile,
  WorkerThreadReport,
} from '../types/capstone';
import { runMultithreadedWorkerJob } from '../utils/logWorker';

interface Module4SyncCollaborationProps {
  currentUser: UserProfile;
  users: UserProfile[];
  tasks: TaskItem[];
  logs: NetworkLogEntry[];
  syncQueue: SyncQueueItem[];
  networkMode: NetworkMode;
  isSyncing: boolean;
  onNetworkModeChange: (mode: NetworkMode) => void;
  onTriggerSync: () => Promise<void>;
  onUpdateTask: (taskId: string, patch: Partial<TaskItem>) => Promise<void>;
  onAddComment: (taskId: string, content: string) => Promise<void>;
  onOpenNewTask: () => void;
}

export function Module4SyncCollaboration({
  currentUser,
  users,
  tasks,
  logs,
  syncQueue,
  networkMode,
  isSyncing,
  onNetworkModeChange,
  onTriggerSync,
  onUpdateTask,
  onAddComment,
  onOpenNewTask,
}: Module4SyncCollaborationProps) {
  const [statusFilter, setStatusFilter] = useState<'ALL' | TaskStatus>('ALL');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('ALL');
  const [selectedTaskId, setSelectedTaskId] = useState<string>(tasks[0]?.id || 'TSK-101');
  const [commentDraft, setCommentDraft] = useState('');
  const [workerReports, setWorkerReports] = useState<WorkerThreadReport[]>([]);
  const [runningThreads, setRunningThreads] = useState(false);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (assigneeFilter !== 'ALL' && t.assigneeId !== assigneeFilter) return false;
      return true;
    });
  }, [tasks, statusFilter, assigneeFilter]);

  const activeTask = tasks.find((t) => t.id === selectedTaskId) || filteredTasks[0] || tasks[0];

  async function handleCommentSubmit(e: FormEvent) {
    e.preventDefault();
    if (!activeTask || !commentDraft.trim()) return;
    await onAddComment(activeTask.id, commentDraft.trim());
    setCommentDraft('');
  }

  async function handleRunMultithreadedPool() {
    setRunningThreads(true);
    try {
      // Spawn 2 parallel real Web Worker threads simultaneously
      const [reportA, reportB] = await Promise.all([
        runMultithreadedWorkerJob('4G/5G Log Telemetry Aggregation', logs, syncQueue),
        runMultithreadedWorkerJob('Offline Queue Checksum Verification', logs, syncQueue),
      ]);
      setWorkerReports((prev) => [reportA, reportB, ...prev].slice(0, 6));
    } finally {
      setRunningThreads(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Connectivity Simulator */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Synchronization and Multithreading Workspace
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Manage team tasks and comments in real time. Switch to Offline mode to queue changes in
            local cache, then restore connectivity to automatically synchronize across devices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['5G', '4G', 'Offline'] as NetworkMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onNetworkModeChange(mode)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  networkMode === mode
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode === 'Offline' ? 'Go Offline' : `Online (${mode})`}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenNewTask}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Task
          </button>
        </div>
      </div>

      {/* Offline Banner when disconnected */}
      {networkMode === 'Offline' && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          <div className="flex items-start sm:items-center gap-2.5">
            <WifiOff className="w-4 h-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              Offline mode active: Task edits, new tasks, and comments are cached locally and queued.
              Switching back to Online (4G or 5G) will auto-sync all pending changes.
            </span>
          </div>
          <span className="font-mono font-semibold tabular-nums whitespace-nowrap">
            {syncQueue.length} queued
          </span>
        </div>
      )}

      {/* Main Collaborative Split: Task List + Task Detail & Comments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Collaborative Task List */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900">
              Team Tasks ({filteredTasks.length})
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'ALL' | TaskStatus)}
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="ALL">All Statuses</option>
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Review">Review</option>
                <option value="Completed">Completed</option>
              </select>

              <select
                value={assigneeFilter}
                onChange={(e) => setAssigneeFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="ALL">All Members</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredTasks.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                No tasks match the selected filters.
              </p>
            ) : (
              filteredTasks.map((task) => {
                const isSelected = activeTask?.id === task.id;
                return (
                  <div
                    key={task.id}
                    onClick={() => setSelectedTaskId(task.id)}
                    className={`py-3.5 px-3 -mx-3 rounded-lg cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono tabular-nums">{task.id}</span>
                          <span>·</span>
                          <span>{task.moduleTag}</span>
                          <span>·</span>
                          <span
                            className={
                              task.priority === 'High'
                                ? 'text-red-700 font-medium'
                                : task.priority === 'Medium'
                                  ? 'text-amber-700 font-medium'
                                  : 'text-slate-600'
                            }
                          >
                            {task.priority} priority
                          </span>
                          {task.pendingSync && (
                            <>
                              <span>·</span>
                              <span className="text-amber-700 font-medium">Pending offline sync</span>
                            </>
                          )}
                        </div>
                        <h3 className="text-sm font-semibold text-slate-900">{task.title}</h3>
                        <p className="text-xs text-slate-600">
                          Assigned to {task.assignee} · Due {task.deadline} · {task.comments.length}{' '}
                          comment(s)
                        </p>
                      </div>

                      <div className="text-right shrink-0 space-y-1">
                        <span className="block text-xs font-medium text-slate-800">{task.status}</span>
                        <span className="block text-xs font-mono tabular-nums text-slate-500">
                          {task.progress}% · v{task.version}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Selected Task Inspector & Comments */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          {activeTask ? (
            <>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-mono tabular-nums">
                    {activeTask.id} · Version {activeTask.version}
                  </span>
                  {activeTask.pendingSync ? (
                    <span className="text-amber-700 font-medium">Cached offline</span>
                  ) : (
                    <span className="text-emerald-700 font-medium inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Synced
                    </span>
                  )}
                </div>
                <h2 className="text-base font-semibold text-slate-900">{activeTask.title}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{activeTask.description}</p>
              </div>

              {/* Status & Progress Controls */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Task Status</label>
                  <select
                    value={activeTask.status}
                    onChange={(e) => {
                      const nextStatus = e.target.value as TaskStatus;
                      onUpdateTask(activeTask.id, {
                        status: nextStatus,
                        progress: nextStatus === 'Completed' ? 100 : activeTask.progress,
                      });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Todo">Todo</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Review">Review</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1 tabular-nums">
                    Progress ({activeTask.progress}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={activeTask.progress}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      onUpdateTask(activeTask.id, {
                        progress: val,
                        status: val === 100 ? 'Completed' : val > 0 ? 'In Progress' : 'Todo',
                      });
                    }}
                    className="w-full accent-blue-700 mt-1.5 cursor-pointer"
                  />
                </div>
              </div>

              {/* Comments Feed */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                  <MessageSquare className="w-3.5 h-3.5 text-blue-700" />
                  Team Collaboration Comments ({activeTask.comments.length})
                </div>

                <div className="space-y-2.5 max-h-[200px] overflow-y-auto pr-1">
                  {activeTask.comments.length === 0 ? (
                    <p className="text-xs text-slate-500">No updates posted on this task yet.</p>
                  ) : (
                    activeTask.comments.map((cmt) => (
                      <div key={cmt.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                        <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                          <span className="font-medium text-slate-900">{cmt.authorName}</span>
                          <span>{cmt.pendingSync ? 'Queued offline' : 'Synced'}</span>
                        </div>
                        <p className="text-slate-700">{cmt.content}</p>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleCommentSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={commentDraft}
                    onChange={(e) => setCommentDraft(e.target.value)}
                    placeholder={`Comment as ${currentUser.name}...`}
                    className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Post
                  </button>
                </form>
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-500">Select a task to inspect details.</p>
          )}
        </div>
      </div>

      {/* Bottom Split: Pending Sync Queue + Real Web Worker Multithreading */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Offline Pending Sync Queue */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Offline SQLite Sync Queue</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Pending local mutations waiting for backend reconciliation
              </p>
            </div>
            <button
              type="button"
              disabled={syncQueue.length === 0 || networkMode === 'Offline' || isSyncing}
              onClick={onTriggerSync}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              {isSyncing ? 'Syncing...' : `Sync Queue (${syncQueue.length})`}
            </button>
          </div>

          {syncQueue.length === 0 ? (
            <div className="p-6 rounded-lg bg-slate-50 border border-slate-200 text-center space-y-1">
              <p className="text-xs font-medium text-slate-800">All local changes are synchronized</p>
              <p className="text-xs text-slate-500">
                Switch connectivity to "Go Offline" above and edit a task or add a comment to see the
                offline queue in action.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {syncQueue.map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-medium text-slate-900">{item.summary}</p>
                    <p className="text-[11px] font-mono text-slate-500">
                      {item.action} · {item.entityId} · Checksum {item.checksum}
                    </p>
                  </div>
                  <span className="text-amber-700 font-medium whitespace-nowrap">Pending</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Real Web Worker Multithreading Console */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Background Multithreading Worker Pool
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Spawns concurrent browser Web Worker threads for non-blocking log & sync processing
              </p>
            </div>
            <button
              type="button"
              disabled={runningThreads}
              onClick={handleRunMultithreadedPool}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-slate-100 border border-slate-300 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Cpu className="w-3.5 h-3.5 text-blue-700" />
              {runningThreads ? 'Executing Threads...' : 'Run Parallel Worker Pool'}
            </button>
          </div>

          {workerReports.length === 0 ? (
            <div className="p-6 rounded-lg bg-slate-50 border border-slate-200 text-center space-y-1">
              <p className="text-xs font-medium text-slate-800">Worker pool idle</p>
              <p className="text-xs text-slate-500">
                Click "Run Parallel Worker Pool" to spawn two real OS-backed Web Workers for 4G/5G
                aggregation and sync queue verification.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {workerReports.map((rep) => (
                <div key={rep.threadId} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <p className="font-medium text-slate-900">
                      <span className="font-mono text-blue-700">{rep.threadId}</span> · {rep.jobName}
                    </p>
                    <p className="text-[11px] font-mono tabular-nums text-slate-600">
                      Processed {rep.processedCount} items · 5G avg {rep.avgLatency5G}ms · 4G avg{' '}
                      {rep.avgLatency4G}ms · {rep.anomaliesDetected} anomalies
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-emerald-700 font-medium whitespace-nowrap">
                    {rep.durationMs} ms
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
