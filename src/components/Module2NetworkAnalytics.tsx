import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  Wifi,
  XCircle,
} from 'lucide-react';
import { convertToCsv, triggerFileDownload } from '../data/datasets';
import type { NetworkLogEntry } from '../types/capstone';

interface Module2NetworkAnalyticsProps {
  logs: NetworkLogEntry[];
}

export function Module2NetworkAnalytics({ logs }: Module2NetworkAnalyticsProps) {
  const [networkFilter, setNetworkFilter] = useState<'ALL' | '5G' | '4G'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Nominal' | 'Degraded' | 'Error'>('ALL');
  const [reportGeneratedAt, setReportGeneratedAt] = useState<string | null>(null);

  const stats = useMemo(() => {
    const g4 = logs.filter((l) => l.networkType === '4G');
    const g5 = logs.filter((l) => l.networkType === '5G');

    const avg = (items: NetworkLogEntry[], key: keyof NetworkLogEntry) => {
      if (!items.length) return 0;
      const sum = items.reduce((acc, item) => acc + Number(item[key] || 0), 0);
      return Number((sum / items.length).toFixed(2));
    };

    const issues = logs.filter((l) => l.statusCategory !== 'Nominal');
    const g4Errors = g4.filter((l) => l.statusCategory === 'Error').length;
    const g5Errors = g5.filter((l) => l.statusCategory === 'Error').length;

    return {
      g4: {
        count: g4.length,
        latency: avg(g4, 'latencyMs'),
        loss: avg(g4, 'packetLossPct'),
        throughput: avg(g4, 'throughputMbps'),
        signal: avg(g4, 'signalStrengthDbm'),
        errors: g4Errors,
      },
      g5: {
        count: g5.length,
        latency: avg(g5, 'latencyMs'),
        loss: avg(g5, 'packetLossPct'),
        throughput: avg(g5, 'throughputMbps'),
        signal: avg(g5, 'signalStrengthDbm'),
        errors: g5Errors,
      },
      issues,
    };
  }, [logs]);

  const filteredLogs = useMemo(() => {
    return logs.filter((item) => {
      if (networkFilter !== 'ALL' && item.networkType !== networkFilter) return false;
      if (statusFilter !== 'ALL' && item.statusCategory !== statusFilter) return false;
      return true;
    });
  }, [logs, networkFilter, statusFilter]);

  function handleExportReport() {
    const report = {
      generatedAt: new Date().toISOString(),
      totalAnalyzedLogs: logs.length,
      comparison4Gvs5G: {
        network4G: stats.g4,
        network5G: stats.g5,
      },
      flaggedNetworkIssues: stats.issues,
    };
    triggerFileDownload(
      'module2_4g_5g_network_report.json',
      JSON.stringify(report, null, 2),
      'application/json',
    );
    setReportGeneratedAt(new Date().toLocaleTimeString());
  }

  function handleExportFilteredCsv() {
    const csv = convertToCsv(filteredLogs);
    triggerFileDownload('module2_filtered_network_logs.csv', csv, 'text/csv');
  }

  const maxLatency = Math.max(stats.g4.latency, stats.g5.latency, 1);
  const maxThroughput = Math.max(stats.g4.throughput, stats.g5.throughput, 1);
  const maxLoss = Math.max(stats.g4.loss, stats.g5.loss, 0.5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">4G / 5G Network Services & Log Analyzer</h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Monitors signal strength (RSRP), RTT latency, packet loss, and data transfer throughput across
            mobile sessions to isolate connectivity bottlenecks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Generate Diagnostic Report
          </button>
          <button
            type="button"
            onClick={handleExportFilteredCsv}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {reportGeneratedAt && (
        <div className="flex items-center gap-2 px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            Diagnostic report downloaded at {reportGeneratedAt} covering {logs.length} mobile logs and{' '}
            {stats.issues.length} flagged network issues.
          </span>
        </div>
      )}

      {/* 4G vs 5G Side-by-Side Comparison Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">4G LTE vs 5G NR Performance Benchmark</h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {stats.g5.count} 5G · {stats.g4.count} 4G samples
            </span>
          </div>

          {/* Horizontal Comparative SVG/CSS Bars */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">Average Latency (lower is better)</span>
                <span className="font-mono tabular-nums text-slate-600">
                  5G: {stats.g5.latency} ms · 4G: {stats.g4.latency} ms
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-7 text-[11px] font-mono text-slate-500">5G</span>
                  <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-700 rounded-full"
                      style={{ width: `${Math.min(100, (stats.g5.latency / maxLatency) * 100)}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-7 text-[11px] font-mono text-slate-500">4G</span>
                  <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-600 rounded-full"
                      style={{ width: `${Math.min(100, (stats.g4.latency / maxLatency) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">Average Throughput (higher is better)</span>
                <span className="font-mono tabular-nums text-slate-600">
                  5G: {stats.g5.throughput} Mbps · 4G: {stats.g4.throughput} Mbps
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-7 text-[11px] font-mono text-slate-500">5G</span>
                  <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-700 rounded-full"
                      style={{ width: `${Math.min(100, (stats.g5.throughput / maxThroughput) * 100)}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-7 text-[11px] font-mono text-slate-500">4G</span>
                  <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-600 rounded-full"
                      style={{ width: `${Math.min(100, (stats.g4.throughput / maxThroughput) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">Average Packet Loss (%)</span>
                <span className="font-mono tabular-nums text-slate-600">
                  5G: {stats.g5.loss}% · 4G: {stats.g4.loss}%
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-7 text-[11px] font-mono text-slate-500">5G</span>
                  <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-700 rounded-full"
                      style={{ width: `${Math.min(100, (stats.g5.loss / maxLoss) * 100)}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-7 text-[11px] font-mono text-slate-500">4G</span>
                  <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-600 rounded-full"
                      style={{ width: `${Math.min(100, (stats.g4.loss / maxLoss) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-100 text-xs">
            <div>
              <span className="text-slate-500">Mean 5G Signal (RSRP)</span>
              <p className="text-base font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                {stats.g5.signal} dBm
              </p>
            </div>
            <div>
              <span className="text-slate-500">Mean 4G Signal (RSRP)</span>
              <p className="text-base font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                {stats.g4.signal} dBm
              </p>
            </div>
          </div>
        </div>

        {/* Network Error & Anomaly Report */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Detected Network Issues & Anomalies</h2>
            <span className="text-xs font-mono tabular-nums text-red-700 font-medium">
              {stats.issues.length} incidents
            </span>
          </div>
          <div className="divide-y divide-slate-100 max-h-[290px] overflow-y-auto pr-1">
            {stats.issues.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                No packet loss or latency anomalies detected in the current log dataset.
              </p>
            ) : (
              stats.issues.map((issue) => (
                <div key={issue.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-900">
                      {issue.statusCategory === 'Error' ? (
                        <XCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      )}
                      <span>
                        {issue.networkType} · HTTP {issue.httpStatus} · {issue.endpoint}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{issue.message}</p>
                    <p className="text-[11px] font-mono tabular-nums text-slate-500">
                      {issue.userName} · RSRP {issue.signalStrengthDbm} dBm · Latency {issue.latencyMs}ms · Loss{' '}
                      {issue.packetLossPct}%
                    </p>
                  </div>
                  <span
                    className={`text-xs font-medium shrink-0 ${
                      issue.statusCategory === 'Error' ? 'text-red-700' : 'text-amber-700'
                    }`}
                  >
                    {issue.statusCategory}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Filterable Telemetry Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <Wifi className="w-4 h-4 text-blue-700" />
            <h2 className="text-base font-semibold text-slate-900">Collected Mobile Application Logs</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['ALL', '5G', '4G'] as const).map((net) => (
                <button
                  key={net}
                  type="button"
                  onClick={() => setNetworkFilter(net)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    networkFilter === net
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {net === 'ALL' ? 'All Radios' : net}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['ALL', 'Nominal', 'Degraded', 'Error'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === st
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pr-3 font-medium">ID</th>
                <th className="py-2.5 pr-3 font-medium">User / Device</th>
                <th className="py-2.5 pr-3 font-medium">Radio</th>
                <th className="py-2.5 pr-3 font-medium text-right">RSRP</th>
                <th className="py-2.5 pr-3 font-medium text-right">Latency</th>
                <th className="py-2.5 pr-3 font-medium text-right">Loss</th>
                <th className="py-2.5 pr-3 font-medium text-right">Throughput</th>
                <th className="py-2.5 pr-3 font-medium">Endpoint</th>
                <th className="py-2.5 pr-3 font-medium">State</th>
                <th className="py-2.5 font-medium">Diagnostic Message</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70">
                  <td className="py-2.5 pr-3 font-mono tabular-nums text-slate-500 whitespace-nowrap">{log.id}</td>
                  <td className="py-2.5 pr-3 text-slate-900 whitespace-nowrap">
                    {log.userName} · <span className="text-slate-500">{log.deviceModel}</span>
                  </td>
                  <td className="py-2.5 pr-3 font-mono font-medium text-slate-900 whitespace-nowrap">
                    {log.networkType}
                  </td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums text-right text-slate-700 whitespace-nowrap">
                    {log.signalStrengthDbm} dBm
                  </td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums text-right text-slate-900 whitespace-nowrap">
                    {log.latencyMs} ms
                  </td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums text-right text-slate-700 whitespace-nowrap">
                    {log.packetLossPct}%
                  </td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums text-right text-slate-700 whitespace-nowrap">
                    {log.throughputMbps} Mbps
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-slate-700 whitespace-nowrap">{log.endpoint}</td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <span
                      className={`font-medium ${
                        log.statusCategory === 'Error'
                          ? 'text-red-700'
                          : log.statusCategory === 'Degraded'
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                      }`}
                    >
                      {log.statusCategory} ({log.httpStatus})
                    </span>
                  </td>
                  <td className="py-2.5 text-slate-600 min-w-[200px]">{log.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
