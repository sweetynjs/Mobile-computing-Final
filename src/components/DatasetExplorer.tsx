import { useMemo, useState } from 'react';
import { Database, Download, Search } from 'lucide-react';
import { convertToCsv, triggerFileDownload } from '../data/datasets';
import type { MobileRouteEvent, NetworkLogEntry, TaskItem } from '../types/capstone';

interface DatasetExplorerProps {
  logs: NetworkLogEntry[];
  tasks: TaskItem[];
  routingEvents: MobileRouteEvent[];
}

type DatasetKey = 'logs' | 'tasks' | 'routing';

export function DatasetExplorer({ logs, tasks, routingEvents }: DatasetExplorerProps) {
  const [selectedDataset, setSelectedDataset] = useState<DatasetKey>('logs');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewFormat, setViewFormat] = useState<'table' | 'json'>('table');

  const activeRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (selectedDataset === 'logs') {
      return logs.filter(
        (l) =>
          !q ||
          l.id.toLowerCase().includes(q) ||
          l.userName.toLowerCase().includes(q) ||
          l.networkType.toLowerCase().includes(q) ||
          l.endpoint.toLowerCase().includes(q) ||
          l.message.toLowerCase().includes(q),
      );
    }
    if (selectedDataset === 'tasks') {
      return tasks.filter(
        (t) =>
          !q ||
          t.id.toLowerCase().includes(q) ||
          t.title.toLowerCase().includes(q) ||
          t.assignee.toLowerCase().includes(q) ||
          t.moduleTag.toLowerCase().includes(q),
      );
    }
    return routingEvents.filter(
      (r) =>
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.fromScreen.toLowerCase().includes(q) ||
        r.toScreen.toLowerCase().includes(q) ||
        r.cellTowerId.toLowerCase().includes(q),
    );
  }, [selectedDataset, searchQuery, logs, tasks, routingEvents]);

  function handleDownload(format: 'csv' | 'json') {
    const filenameBase =
      selectedDataset === 'logs'
        ? 'mobile_4g_5g_network_logs'
        : selectedDataset === 'tasks'
          ? 'collaborative_tasks_dataset'
          : 'mobile_routing_handoffs';

    if (format === 'json') {
      triggerFileDownload(
        `${filenameBase}.json`,
        JSON.stringify(activeRows, null, 2),
        'application/json',
      );
    } else {
      triggerFileDownload(`${filenameBase}.csv`, convertToCsv(activeRows), 'text/csv');
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Datasets Explorer</h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Inspect, search, and download the live datasets powering the workspace in CSV or JSON format,
            including 4G/5G network telemetry logs, collaborative tasks, and mobile routing handoffs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleDownload('csv')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download CSV
          </button>
          <button
            type="button"
            onClick={() => handleDownload('json')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download JSON
          </button>
        </div>
      </div>

      {/* Dataset Selector & Search Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { key: 'logs', label: `4G/5G Network Logs (${logs.length})` },
                { key: 'tasks', label: `Collaborative Tasks (${tasks.length})` },
                { key: 'routing', label: `Mobile Routing Events (${routingEvents.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSelectedDataset(tab.key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedDataset === tab.key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter rows..."
                className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700 w-48 sm:w-56"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setViewFormat('table')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  viewFormat === 'table' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Table
              </button>
              <button
                type="button"
                onClick={() => setViewFormat('json')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  viewFormat === 'json' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Raw JSON
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Database className="w-3.5 h-3.5 text-blue-700" />
          <span className="tabular-nums">Showing {activeRows.length} matching records</span>
        </div>

        {viewFormat === 'json' ? (
          <pre className="p-4 rounded-lg bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto max-h-[520px]">
            {JSON.stringify(activeRows, null, 2)}
          </pre>
        ) : (
          <div className="overflow-x-auto">
            {selectedDataset === 'logs' && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-medium">ID</th>
                    <th className="py-2 pr-3 font-medium">Timestamp</th>
                    <th className="py-2 pr-3 font-medium">User</th>
                    <th className="py-2 pr-3 font-medium">Network</th>
                    <th className="py-2 pr-3 font-medium text-right">RSRP</th>
                    <th className="py-2 pr-3 font-medium text-right">Latency</th>
                    <th className="py-2 pr-3 font-medium text-right">Loss</th>
                    <th className="py-2 pr-3 font-medium text-right">Mbps</th>
                    <th className="py-2 pr-3 font-medium">Endpoint</th>
                    <th className="py-2 font-medium">HTTP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(activeRows as NetworkLogEntry[]).map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="py-2 pr-3 font-mono tabular-nums text-slate-600 whitespace-nowrap">{row.id}</td>
                      <td className="py-2 pr-3 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                        {row.timestamp.replace('T', ' ').slice(0, 19)}
                      </td>
                      <td className="py-2 pr-3 text-slate-900 whitespace-nowrap">{row.userName}</td>
                      <td className="py-2 pr-3 font-mono font-medium text-slate-900 whitespace-nowrap">
                        {row.networkType}
                      </td>
                      <td className="py-2 pr-3 font-mono tabular-nums text-right text-slate-700">
                        {row.signalStrengthDbm}
                      </td>
                      <td className="py-2 pr-3 font-mono tabular-nums text-right text-slate-900">
                        {row.latencyMs}ms
                      </td>
                      <td className="py-2 pr-3 font-mono tabular-nums text-right text-slate-700">
                        {row.packetLossPct}%
                      </td>
                      <td className="py-2 pr-3 font-mono tabular-nums text-right text-slate-700">
                        {row.throughputMbps}
                      </td>
                      <td className="py-2 pr-3 font-mono text-slate-700 whitespace-nowrap">{row.endpoint}</td>
                      <td className="py-2 font-mono tabular-nums text-slate-900">{row.httpStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {selectedDataset === 'tasks' && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-medium">ID</th>
                    <th className="py-2 pr-3 font-medium">Title</th>
                    <th className="py-2 pr-3 font-medium">Assignee</th>
                    <th className="py-2 pr-3 font-medium">Area</th>
                    <th className="py-2 pr-3 font-medium">Priority</th>
                    <th className="py-2 pr-3 font-medium">Status</th>
                    <th className="py-2 pr-3 font-medium text-right">Progress</th>
                    <th className="py-2 pr-3 font-medium">Deadline</th>
                    <th className="py-2 font-medium text-right">Ver</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(activeRows as TaskItem[]).map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="py-2 pr-3 font-mono tabular-nums text-slate-600 whitespace-nowrap">{row.id}</td>
                      <td className="py-2 pr-3 font-medium text-slate-900 min-w-[240px]">{row.title}</td>
                      <td className="py-2 pr-3 text-slate-700 whitespace-nowrap">{row.assignee}</td>
                      <td className="py-2 pr-3 text-slate-600 whitespace-nowrap">{row.moduleTag}</td>
                      <td className="py-2 pr-3 text-slate-700 whitespace-nowrap">{row.priority}</td>
                      <td className="py-2 pr-3 text-slate-800 whitespace-nowrap">{row.status}</td>
                      <td className="py-2 pr-3 font-mono tabular-nums text-right text-slate-900">
                        {row.progress}%
                      </td>
                      <td className="py-2 pr-3 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                        {row.deadline}
                      </td>
                      <td className="py-2 font-mono tabular-nums text-right text-slate-500">v{row.version}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {selectedDataset === 'routing' && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-medium">ID</th>
                    <th className="py-2 pr-3 font-medium">Screen Transition</th>
                    <th className="py-2 pr-3 font-medium">Network</th>
                    <th className="py-2 pr-3 font-medium">Cell Tower</th>
                    <th className="py-2 pr-3 font-medium">Handoff</th>
                    <th className="py-2 pr-3 font-medium text-right">Duration</th>
                    <th className="py-2 font-medium">Hop Path</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(activeRows as MobileRouteEvent[]).map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="py-2 pr-3 font-mono tabular-nums text-slate-600 whitespace-nowrap">{row.id}</td>
                      <td className="py-2 pr-3 font-medium text-slate-900 whitespace-nowrap">
                        {row.fromScreen} → {row.toScreen}
                      </td>
                      <td className="py-2 pr-3 font-mono text-slate-800 whitespace-nowrap">{row.networkType}</td>
                      <td className="py-2 pr-3 font-mono text-slate-700 whitespace-nowrap">{row.cellTowerId}</td>
                      <td className="py-2 pr-3 whitespace-nowrap">{row.handoffOccurred ? 'Yes' : 'No'}</td>
                      <td className="py-2 pr-3 font-mono tabular-nums text-right text-slate-900">
                        {row.transitionMs}ms
                      </td>
                      <td className="py-2 font-mono text-slate-600">{row.routeHopPath.join(' → ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
