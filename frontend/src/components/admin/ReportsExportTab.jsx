import React, { useState } from 'react';
import { Download, FileText, CheckCircle2, Table, Database, Cpu } from 'lucide-react';
import api from '../../services/api';

function toCsv(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return '';
  const flatRows = rows.map((r) => {
    const out = {};
    Object.entries(r || {}).forEach(([k, v]) => {
      if (v === null || v === undefined) out[k] = '';
      else if (typeof v === 'object') out[k] = JSON.stringify(v);
      else out[k] = String(v);
    });
    return out;
  });
  const headers = Array.from(new Set(flatRows.flatMap((r) => Object.keys(r))));
  const escape = (val) => `"${String(val).replace(/"/g, '""')}"`;
  return [
    headers.map(escape).join(','),
    ...flatRows.map((r) => headers.map((h) => escape(r[h] ?? '')).join(',')),
  ].join('\n');
}

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function ReportsExportTab() {
  const [downloading, setDownloading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [errMsg, setErrMsg] = useState(null);

  const downloadDataset = async (endpoint, filename, format = 'json') => {
    setDownloading(true);
    setMsg(null);
    setErrMsg(null);
    try {
      const res = await api.get(endpoint);
      const data = res.data?.data ?? res.data;
      const dateStr = new Date().toISOString().split('T')[0];

      if (format === 'csv' && Array.isArray(data)) {
        triggerDownload(toCsv(data), `${filename}_${dateStr}.csv`, 'text/csv;charset=utf-8;');
        setMsg(`Downloaded ${filename}_${dateStr}.csv (${data.length} records).`);
      } else {
        triggerDownload(JSON.stringify(data, null, 2), `${filename}_${dateStr}.json`, 'application/json');
        setMsg(`Downloaded ${filename}_${dateStr}.json.`);
      }
      setTimeout(() => setMsg(null), 4000);
    } catch (err) {
      setErrMsg(err.response?.data?.error?.message || 'Failed to export report data.');
    } finally {
      setDownloading(false);
    }
  };

  const exportsList = [
    {
      title: 'Collection Runs History',
      desc: 'Dispatched collection routes, completed stops, skip reasons, and driver timestamps.',
      endpoint: '/collection-runs/history',
      filename: 'clearwaste_collection_runs',
      icon: FileText,
      supportsCsv: true,
    },
    {
      title: 'Smart Bins & Telemetry',
      desc: 'Registered smart bin coordinates, calibration metadata, fill levels, weight, and gas readings.',
      endpoint: '/iot/bins',
      filename: 'clearwaste_smart_bins',
      icon: Database,
      supportsCsv: true,
    },
    {
      title: 'Dumping Reports & SLA Queue',
      desc: 'Open-dumping reports, verification statuses, SLA deadlines, and coordinates.',
      endpoint: '/reports',
      filename: 'clearwaste_dumping_reports',
      icon: Table,
      supportsCsv: true,
    },
    {
      title: 'ML Evaluation Snapshot',
      desc: 'Stored MobileNetV3-Small evaluation metrics, per-class F1, and 9×9 confusion matrix for viva defense.',
      endpoint: '/ai/evaluation',
      filename: 'clearwaste_ml_evaluation',
      icon: Cpu,
      supportsCsv: false,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-white dark:bg-[#101B30] border border-[#DCE6DF] dark:border-[#1E2C48]">
        <h3 className="font-bold text-base text-[#26372B] dark:text-[#F8FAFC]">
          Reports & Viva Evaluation Exports
        </h3>
        <p className="text-xs text-[#526356] dark:text-[#A8B5C8] mt-0.5">
          Export structured JSON or CSV snapshots generated directly from MongoDB and stored evaluation artifacts.
        </p>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {errMsg && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-semibold text-rose-700 dark:text-rose-300">
          {errMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {exportsList.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="p-5 rounded-2xl bg-white dark:bg-[#101B30] border border-[#DCE6DF] dark:border-[#1E2C48] flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-sm text-[#26372B] dark:text-[#F8FAFC] pt-1">{item.title}</h4>
                <p className="text-xs text-[#526356] dark:text-[#A8B5C8]">{item.desc}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadDataset(item.endpoint, item.filename, 'json')}
                  disabled={downloading}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-[#21834A] hover:bg-[#1B6E3E] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>JSON</span>
                </button>
                {item.supportsCsv && (
                  <button
                    type="button"
                    onClick={() => downloadDataset(item.endpoint, item.filename, 'csv')}
                    disabled={downloading}
                    className="flex-1 py-2.5 px-3 rounded-xl border border-[#DCE6DF] dark:border-[#1E2C48] hover:bg-[#F2F7F3] dark:hover:bg-[#14223A] text-[#26372B] dark:text-[#F8FAFC] text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
