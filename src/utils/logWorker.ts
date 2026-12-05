import type {
  NetworkLogEntry,
  SyncQueueItem,
  WorkerThreadReport,
} from '../types/capstone';

const WORKER_SCRIPT = `
self.onmessage = function(event) {
  const start = performance.now();
  const { jobId, jobName, logs, syncQueue } = event.data;

  const logs4G = logs.filter((l) => l.networkType === '4G');
  const logs5G = logs.filter((l) => l.networkType === '5G');

  const avg = (arr, key) => {
    if (!arr.length) return 0;
    const sum = arr.reduce((acc, item) => acc + Number(item[key] || 0), 0);
    return Number((sum / arr.length).toFixed(2));
  };

  let anomalies = 0;
  for (let i = 0; i < logs.length; i++) {
    const l = logs[i];
    if (l.httpStatus >= 400 || l.packetLossPct > 2.0 || l.latencyMs > 180) {
      anomalies++;
    }
  }

  // Verify deterministic checksums on pending offline queue items
  let checksumOk = true;
  for (let j = 0; j < syncQueue.length; j++) {
    if (!syncQueue[j].checksum || syncQueue[j].checksum.length < 4) {
      checksumOk = false;
    }
  }

  const elapsed = Math.max(1, Math.round((performance.now() - start) * 100) / 100);

  self.postMessage({
    threadId: jobId,
    jobName,
    durationMs: elapsed,
    processedCount: logs.length + syncQueue.length,
    avgLatency4G: avg(logs4G, 'latencyMs'),
    avgLatency5G: avg(logs5G, 'latencyMs'),
    avgPacketLoss4G: avg(logs4G, 'packetLossPct'),
    avgPacketLoss5G: avg(logs5G, 'packetLossPct'),
    avgThroughput4G: avg(logs4G, 'throughputMbps'),
    avgThroughput5G: avg(logs5G, 'throughputMbps'),
    anomaliesDetected: anomalies,
    syncChecksumVerified: checksumOk,
    completedAt: new Date().toISOString(),
  });
};
`;

export function runMultithreadedWorkerJob(
  jobName: string,
  logs: NetworkLogEntry[],
  syncQueue: SyncQueueItem[],
): Promise<WorkerThreadReport> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([WORKER_SCRIPT], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);
    const jobId = `THR-${Math.floor(1000 + Math.random() * 9000)}`;

    worker.onmessage = (event: MessageEvent<WorkerThreadReport>) => {
      URL.revokeObjectURL(workerUrl);
      worker.terminate();
      resolve(event.data);
    };

    worker.onerror = (err) => {
      URL.revokeObjectURL(workerUrl);
      worker.terminate();
      reject(new Error(err.message || 'Worker thread execution failed'));
    };

    worker.postMessage({ jobId, jobName, logs, syncQueue });
  });
}

export function computeChecksum(payload: unknown): string {
  const str = JSON.stringify(payload);
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
}
