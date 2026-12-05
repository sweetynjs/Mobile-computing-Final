import { useState } from 'react';
import { ArrowRight, Check, Code2, Copy, Download, FileCode2 } from 'lucide-react';
import { CAPSTONE_METADATA, triggerFileDownload } from '../data/datasets';
import { IMPLEMENTATION_CODE_FILES } from '../data/implementationCode';

export function CodeImplementationView() {
  const [selectedFileId, setSelectedFileId] = useState(IMPLEMENTATION_CODE_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeFile =
    IMPLEMENTATION_CODE_FILES.find((f) => f.id === selectedFileId) || IMPLEMENTATION_CODE_FILES[0];

  async function handleCopyCode() {
    await navigator.clipboard.writeText(activeFile.code);
    setCopiedId(activeFile.id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  function handleDownloadFile() {
    const simpleName = activeFile.filename.split('/').pop() || 'module_code.txt';
    triggerFileDownload(simpleName, activeFile.code, 'text/plain');
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h1 className="text-xl font-bold text-slate-900">
          System Implementation & Source Code
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Maps the complete Flutter (Dart) + SQLite mobile architecture and FastAPI (Python) +
          SQLAlchemy + MySQL backend implementation alongside the live full-stack web workspace.
        </p>
      </div>

      {/* End-to-End Architecture Flow */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">End-to-End Architecture Pipeline</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          {[
            {
              step: 'Connectivity',
              stack: 'Flutter Login + FastAPI JWT',
              detail: 'Authenticates users, validates credentials, and ingests uploaded/pasted mobile logs via HTTPS POST.',
            },
            {
              step: '4G / 5G Services',
              stack: 'Telemetry Parser + Aggregator',
              detail: 'Computes RSRP signal, RTT latency, packet loss %, and throughput differences across 4G and 5G logs.',
            },
            {
              step: 'Mobile Routing',
              stack: 'Named Routes + Cell Handoff',
              detail: 'Manages Login, Home, Tasks, Add Task, and Profile screens while adapting paths on tower handoffs.',
            },
            {
              step: 'Sync & Threads',
              stack: 'SQLite Cache + Isolate/Workers',
              detail: 'Caches offline edits locally, flushes queue on reconnect, and offloads heavy work to worker threads.',
            },
          ].map((block, idx) => (
            <div key={block.step} className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between text-blue-700 font-medium">
                <span>{block.step}</span>
                {idx < 3 && <ArrowRight className="w-3.5 h-3.5 hidden md:block text-slate-400" />}
              </div>
              <p className="font-mono text-[11px] font-semibold text-slate-900">{block.stack}</p>
              <p className="text-slate-600 leading-relaxed">{block.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Source Code Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2 px-2 py-1">
            <Code2 className="w-4 h-4 text-blue-700" />
            <h2 className="text-sm font-semibold text-slate-900">Implementation Files</h2>
          </div>

          <div className="space-y-1.5">
            {IMPLEMENTATION_CODE_FILES.map((file) => {
              const active = file.id === activeFile.id;
              return (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => setSelectedFileId(file.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-50/70 border-blue-300'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono font-medium text-slate-900">
                      <FileCode2 className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                      {file.filename}
                    </span>
                    <span className="text-[11px] text-slate-500 whitespace-nowrap">
                      {file.moduleNumber}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{file.title}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-mono text-blue-700">
                {activeFile.filename} · {activeFile.language.toUpperCase()}
              </p>
              <h3 className="text-sm font-semibold text-slate-900 mt-0.5">{activeFile.title}</h3>
              <p className="text-xs text-slate-600 mt-0.5">{activeFile.summary}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                {copiedId === activeFile.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Code
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadFile}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Download File
              </button>
            </div>
          </div>

          <pre className="p-5 bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed max-h-[540px]">
            <code>{activeFile.code}</code>
          </pre>
        </div>
      </div>

      {/* Conclusion Section from Capstone Report */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <h2 className="text-base font-semibold text-slate-900">System Takeaways</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {CAPSTONE_METADATA.conclusion.map((point, idx) => (
            <div key={idx} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
              {point}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
