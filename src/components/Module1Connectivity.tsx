import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  KeyRound,
  LogIn,
  Send,
  UserPlus,
} from 'lucide-react';
import type { NetworkLogEntry, UserProfile } from '../types/capstone';

interface Module1ConnectivityProps {
  currentUser: UserProfile;
  authToken: string;
  users: UserProfile[];
  logs: NetworkLogEntry[];
  onAuthenticated: (user: UserProfile, token: string) => void;
  onLogsAdded: (newLogs: NetworkLogEntry[]) => void;
}

const SAMPLE_RAW_LOG = `2026-12-02T06:02:11Z, u-zara, Zara, Pixel 8 Pro, 5G, -73, 13, 0.0, 428.4, /api/tasks/sync, 200, Delta sync verified over 5G NR
[4G] /api/tasks/TSK-104 504 latency=238ms loss=3.2% rsrp=-109dBm throughput=8.1Mbps Gateway timeout at cell edge
[5G] /api/logs 201 latency=16ms loss=0.1% rsrp=-77dBm throughput=382Mbps Batch telemetry stored`;

export function Module1Connectivity({
  currentUser,
  authToken,
  users,
  logs,
  onAuthenticated,
  onLogsAdded,
}: Module1ConnectivityProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState(currentUser.email);
  const [password, setPassword] = useState('capstone123');
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [deviceModel, setDeviceModel] = useState('Pixel 8 Pro (Android 15)');
  const [preferredNetwork, setPreferredNetwork] = useState<'5G' | '4G'>('5G');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);

  // Log submission state
  const [rawLogText, setRawLogText] = useState(SAMPLE_RAW_LOG);
  const [structuredEndpoint, setStructuredEndpoint] = useState('/api/tasks/sync');
  const [structuredNetwork, setStructuredNetwork] = useState<'5G' | '4G'>('5G');
  const [structuredLatency, setStructuredLatency] = useState('18');
  const [structuredLoss, setStructuredLoss] = useState('0.1');
  const [structuredSignal, setStructuredSignal] = useState('-76');
  const [structuredStatus, setStructuredStatus] = useState('200');
  const [structuredMessage, setStructuredMessage] = useState('Mobile task progress committed');
  const [logSubmitting, setLogSubmitting] = useState(false);
  const [logFeedback, setLogFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleAuthSubmit(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    setAuthLoading(true);

    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        authMode === 'login'
          ? { email, password }
          : { name, email, password, rollNumber, deviceModel, preferredNetwork };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
      } else {
        onAuthenticated(data.user, data.token);
        setAuthSuccess(
          authMode === 'login'
            ? `Authenticated ${data.user.name} via JWT Bearer token.`
            : `Registered and authenticated ${data.user.name}.`,
        );
      }
    } catch {
      setAuthError('Unable to reach backend authentication service.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleRawLogSubmit(e: FormEvent) {
    e.preventDefault();
    setLogFeedback(null);
    if (!rawLogText.trim()) {
      setLogFeedback({ type: 'err', text: 'Paste or upload mobile log lines before submitting.' });
      return;
    }
    setLogSubmitting(true);
    try {
      const res = await fetch('/api/logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ rawText: rawLogText, userId: currentUser.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLogFeedback({ type: 'err', text: data.error || 'Log submission failed.' });
      } else {
        onLogsAdded(data.added);
        setLogFeedback({
          type: 'ok',
          text: `HTTP 201 · Parsed and stored ${data.storedCount} log record(s) for 4G/5G analysis.`,
        });
      }
    } catch {
      setLogFeedback({ type: 'err', text: 'Network error while transmitting logs to server.' });
    } finally {
      setLogSubmitting(false);
    }
  }

  async function handleStructuredLogSubmit(e: FormEvent) {
    e.preventDefault();
    setLogFeedback(null);
    setLogSubmitting(true);
    try {
      const res = await fetch('/api/logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          userId: currentUser.id,
          entry: {
            networkType: structuredNetwork,
            endpoint: structuredEndpoint,
            latencyMs: Number(structuredLatency),
            packetLossPct: Number(structuredLoss),
            signalStrengthDbm: Number(structuredSignal),
            httpStatus: Number(structuredStatus),
            throughputMbps: structuredNetwork === '5G' ? 360 : 34,
            message: structuredMessage,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLogFeedback({ type: 'err', text: data.error || 'Failed to store log entry.' });
      } else {
        onLogsAdded(data.added);
        setLogFeedback({
          type: 'ok',
          text: `HTTP 201 · Recorded ${structuredNetwork} event (${structuredEndpoint}) into telemetry store.`,
        });
      }
    } catch {
      setLogFeedback({ type: 'err', text: 'Unable to send log entry to backend.' });
    } finally {
      setLogSubmitting(false);
    }
  }

  function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawLogText(reader.result);
        setLogFeedback({
          type: 'ok',
          text: `Loaded ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB). Click Send Logs to Backend to ingest.`,
        });
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h1 className="text-xl font-bold text-slate-900">Mobile Computing and Connectivity</h1>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Authenticate team members against the backend REST service with JWT verification, validate
          credential errors, and upload or paste mobile application logs for downstream 4G/5G analysis.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Authentication & JWT Session */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900">User Authentication</h2>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError(null);
                  setAuthSuccess(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  authMode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError(null);
                  setAuthSuccess(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  authMode === 'register'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Register
              </button>
            </div>
          </div>

          {/* Quick-Switch Team Member Demo */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600">
              Quick-Fill Team Member (Demo Password: <code className="font-mono text-slate-800">capstone123</code>)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {users.slice(0, 6).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setEmail(u.email);
                    setPassword('capstone123');
                    setAuthError(null);
                  }}
                  className={`px-2.5 py-1 text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    email === u.email
                      ? 'bg-blue-50 border-blue-300 text-blue-800 font-medium'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {u.name}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3.5">
            {authMode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. A. Karthik"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Roll Number</label>
                    <input
                      type="text"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      placeholder="192421..."
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Preferred Radio</label>
                    <select
                      value={preferredNetwork}
                      onChange={(e) => setPreferredNetwork(e.target.value === '4G' ? '4G' : '5G')}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                    >
                      <option value="5G">5G NR</option>
                      <option value="4G">4G LTE</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Mobile Device</label>
                  <input
                    type="text"
                    value={deviceModel}
                    onChange={(e) => setDeviceModel(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            {authError && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{authError}</span>
              </div>
            )}

            {authSuccess && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{authSuccess}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {authMode === 'login' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
              {authLoading
                ? 'Validating...'
                : authMode === 'login'
                  ? 'Authenticate & Issue JWT'
                  : 'Create Account & Login'}
            </button>
          </form>

          {/* Active Session & JWT Token Card */}
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <KeyRound className="w-3.5 h-3.5 text-blue-700" />
                Active Session Token (HS256)
              </span>
              <span className="text-emerald-700 font-medium">Verified</span>
            </div>
            <p className="text-xs text-slate-600">
              {currentUser.name} · {currentUser.role} · {currentUser.deviceModel}
            </p>
            <pre className="p-2.5 rounded-lg bg-slate-900 text-slate-200 text-[11px] font-mono overflow-x-auto">
              {authToken}
            </pre>
          </div>
        </div>

        {/* Right: Application Log Submission */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Mobile Application Log Submission</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Upload `.csv`, `.json`, or `.log` files, paste raw log lines, or transmit a single telemetry event
              </p>
            </div>
            <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer whitespace-nowrap shrink-0">
              <FileUp className="w-3.5 h-3.5 text-slate-600" />
              Upload Log File
              <input
                type="file"
                accept=".log,.txt,.csv,.json"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>

          <form onSubmit={handleRawLogSubmit} className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-700">Paste Raw Mobile Log / CSV / JSON</label>
              <button
                type="button"
                onClick={() => setRawLogText(SAMPLE_RAW_LOG)}
                className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
              >
                Load sample logs
              </button>
            </div>
            <textarea
              rows={5}
              value={rawLogText}
              onChange={(e) => setRawLogText(e.target.value)}
              className="w-full p-3 text-xs font-mono bg-slate-900 text-slate-100 rounded-lg border border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-700"
              placeholder="[5G] /api/tasks/sync 200 latency=16ms loss=0.0% rsrp=-74dBm"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500 tabular-nums">
                Total backend log records: {logs.length}
              </span>
              <button
                type="submit"
                disabled={logSubmitting}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {logSubmitting ? 'Uploading...' : 'Send Logs to Backend'}
              </button>
            </div>
          </form>

          {logFeedback && (
            <div
              className={`flex items-start gap-2 p-3 rounded-lg border text-xs ${
                logFeedback.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {logFeedback.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              )}
              <span>{logFeedback.text}</span>
            </div>
          )}

          {/* Single Structured Log Composer */}
          <form onSubmit={handleStructuredLogSubmit} className="pt-4 border-t border-slate-200 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Record Individual Network Event</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Network</label>
                <select
                  value={structuredNetwork}
                  onChange={(e) => setStructuredNetwork(e.target.value === '4G' ? '4G' : '5G')}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="5G">5G NR</option>
                  <option value="4G">4G LTE</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Latency (ms)</label>
                <input
                  type="number"
                  min={1}
                  value={structuredLatency}
                  onChange={(e) => setStructuredLatency(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Packet Loss (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  value={structuredLoss}
                  onChange={(e) => setStructuredLoss(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">RSRP (dBm)</label>
                <input
                  type="number"
                  value={structuredSignal}
                  onChange={(e) => setStructuredSignal(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">HTTP Status</label>
                <select
                  value={structuredStatus}
                  onChange={(e) => setStructuredStatus(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg bg-white"
                >
                  <option value="200">200 OK</option>
                  <option value="201">201 Created</option>
                  <option value="408">408 Timeout</option>
                  <option value="503">503 Unavailable</option>
                  <option value="504">504 Gateway Timeout</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">API Endpoint</label>
                <input
                  type="text"
                  value={structuredEndpoint}
                  onChange={(e) => setStructuredEndpoint(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={structuredMessage}
                onChange={(e) => setStructuredMessage(e.target.value)}
                placeholder="Diagnostic message"
                className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
              <button
                type="submit"
                disabled={logSubmitting}
                className="px-4 py-2 text-xs font-medium text-slate-800 bg-slate-100 border border-slate-300 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Post Single Event
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
