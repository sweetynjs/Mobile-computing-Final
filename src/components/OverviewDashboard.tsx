import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Database,
  GitBranch,
  Layers,
  Network,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  CAPSTONE_METADATA,
  LITERATURE_REVIEW,
  TECHNOLOGIES_USED,
} from '../data/datasets';
import type { NetworkLogEntry, NetworkMode, SyncQueueItem, TaskItem } from '../types/capstone';

export type WorkspaceSection =
  | 'overview'
  | 'module1'
  | 'module2'
  | 'module3'
  | 'module4'
  | 'datasets'
  | 'code';

interface OverviewDashboardProps {
  tasks: TaskItem[];
  logs: NetworkLogEntry[];
  syncQueue: SyncQueueItem[];
  networkMode: NetworkMode;
  onNavigate: (section: WorkspaceSection) => void;
  onOpenNewTask: () => void;
}

export function OverviewDashboard({
  tasks,
  logs,
  syncQueue,
  networkMode,
  onNavigate,
  onOpenNewTask,
}: OverviewDashboardProps) {
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  const g5Logs = logs.filter((l) => l.networkType === '5G');
  const g4Logs = logs.filter((l) => l.networkType === '4G');
  const avg5GLatency = g5Logs.length
    ? Math.round(g5Logs.reduce((s, l) => s + l.latencyMs, 0) / g5Logs.length)
    : 0;
  const avg4GLatency = g4Logs.length
    ? Math.round(g4Logs.reduce((s, l) => s + l.latencyMs, 0) / g4Logs.length)
    : 0;
  const errorCount = logs.filter((l) => l.statusCategory === 'Error').length;

  const moduleCards: Array<{
    id: WorkspaceSection;
    title: string;
    subtitle: string;
    summary: string;
    metricLabel: string;
    icon: typeof ShieldCheck;
  }> = [
    {
      id: 'module1',
      title: 'Mobile Computing & Connectivity',
      subtitle: 'User Authentication & Log Ingestion',
      summary:
        'Authenticate team members via JWT credentials, handle login validation errors, and submit or paste mobile application logs to the backend.',
      metricLabel: `${logs.length} logs stored`,
      icon: ShieldCheck,
    },
    {
      id: 'module2',
      title: '4G / 5G Services',
      subtitle: 'Network Telemetry & Error Reporting',
      summary:
        'Analyze signal strength (RSRP), RTT latency, packet loss, and throughput across 4G LTE and 5G NR sessions with diagnostic anomaly reports.',
      metricLabel: `${avg5GLatency}ms 5G vs ${avg4GLatency}ms 4G`,
      icon: Network,
    },
    {
      id: 'module3',
      title: 'Mobile Routing',
      subtitle: 'Screen Navigation & Cell Handoff Paths',
      summary:
        'Navigate smoothly across Login, Home, Tasks, Add Task, Detail, and Profile views while tracing adaptive network routing across cell towers.',
      metricLabel: '6 mobile screens active',
      icon: GitBranch,
    },
    {
      id: 'module4',
      title: 'Synchronization & Multithreading',
      subtitle: 'Offline Cache, Sync Queue & Worker Threads',
      summary:
        'Manage collaborative tasks and comments offline, queue pending changes locally, auto-sync on reconnect, and execute background worker threads.',
      metricLabel: `${syncQueue.length} pending in queue`,
      icon: RefreshCw,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Summary Section */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-3xl">
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              {CAPSTONE_METADATA.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenNewTask}
              className="px-4 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Create Task
            </button>
            <button
              type="button"
              onClick={() => onNavigate('datasets')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Database className="w-4 h-4 text-slate-500" />
              Datasets
            </button>
            <button
              type="button"
              onClick={() => onNavigate('code')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Code2 className="w-4 h-4 text-slate-500" />
              Source Code
            </button>
          </div>
        </div>

        {/* 4-Column Quantitative Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-200">
          <div>
            <p className="text-xs text-slate-500">Collaborative Tasks</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
              {completedTasks}/{tasks.length}
            </p>
            <p className="text-xs text-slate-600 mt-0.5">Completed across team</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">4G / 5G Log Samples</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{logs.length}</p>
            <p className="text-xs text-slate-600 mt-0.5">{errorCount} network errors flagged</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Active Connectivity Mode</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{networkMode}</p>
            <p className="text-xs text-slate-600 mt-0.5">
              {networkMode === 'Offline' ? 'Writes queued in local cache' : 'Direct REST sync active'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Pending Sync Queue</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{syncQueue.length}</p>
            <p className="text-xs text-slate-600 mt-0.5">
              {syncQueue.length === 0 ? 'All devices consistent' : 'Awaiting reconnect flush'}
            </p>
          </div>
        </div>
      </section>

      {/* System Capabilities */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-900">System Capabilities</h2>
          <span className="text-xs text-slate-500">Select any area to launch its interactive workspace</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {moduleCards.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate(mod.id)}
                className="group text-left bg-white border border-slate-200 rounded-xl p-6 hover:border-blue-300 transition-colors cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-blue-700">
                      {mod.subtitle}
                    </span>
                    <Icon className="w-4 h-4 text-slate-400 group-hover:text-blue-700 transition-colors shrink-0" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{mod.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{mod.summary}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                  <span className="font-mono tabular-nums text-slate-600">{mod.metricLabel}</span>
                  <span className="inline-flex items-center gap-1 font-medium text-blue-700 group-hover:translate-x-0.5 transition-transform">
                    Open workspace
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Objectives & Technologies Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-blue-700" />
            <h2 className="text-base font-semibold text-slate-900">Project Objectives</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {CAPSTONE_METADATA.objectives.map((obj) => (
              <div key={obj.title} className="py-3 first:pt-0 last:pb-0">
                <h3 className="text-sm font-semibold text-slate-900">{obj.title}</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{obj.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-700" />
              <h2 className="text-base font-semibold text-slate-900">Technologies Used</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('code')}
              className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
            >
              Inspect source code
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-4 font-medium">Layer</th>
                  <th className="py-2 pr-4 font-medium">Technology</th>
                  <th className="py-2 font-medium">Role in System</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {TECHNOLOGIES_USED.map((row) => (
                  <tr key={row.layer} className="hover:bg-slate-50/70">
                    <td className="py-2.5 pr-4 font-medium text-slate-700 whitespace-nowrap">{row.layer}</td>
                    <td className="py-2.5 pr-4 font-mono text-slate-900 whitespace-nowrap">{row.tech}</td>
                    <td className="py-2.5 text-slate-600">{row.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Literature Review Table */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-blue-700" />
          <h2 className="text-base font-semibold text-slate-900">Literature Review Comparison</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pr-4 font-medium w-12">S.No.</th>
                <th className="py-2.5 pr-4 font-medium min-w-[220px]">Existing Research / System</th>
                <th className="py-2.5 pr-4 font-medium min-w-[240px]">Main Contribution</th>
                <th className="py-2.5 font-medium min-w-[240px]">Drawbacks Addressed by Our System</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {LITERATURE_REVIEW.map((paper) => (
                <tr key={paper.sno} className="hover:bg-slate-50/70 align-top">
                  <td className="py-3 pr-4 font-mono tabular-nums text-slate-500">{paper.sno}</td>
                  <td className="py-3 pr-4 font-medium text-slate-900">{paper.citation}</td>
                  <td className="py-3 pr-4 text-slate-600 leading-relaxed">{paper.contribution}</td>
                  <td className="py-3 text-slate-600 leading-relaxed">{paper.drawback}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
