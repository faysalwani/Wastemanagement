import React, { useState, useEffect } from 'react';
import { Cpu, AlertCircle, BarChart3 } from 'lucide-react';
import api from '../../services/api';

export default function ModelEvaluationTab() {
  const [payload, setPayload] = useState(null);
  const [source, setSource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/ai/evaluation');
        if (res.data?.success) {
          setPayload(res.data.data);
          setSource(res.data.source);
        } else {
          setError('Evaluation artifact unavailable.');
        }
      } catch (err) {
        setError(
          err.response?.data?.error?.message ||
            'No stored ML evaluation artifact found. Run ai-service evaluation to generate metrics.json.'
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-[#526356] dark:text-[#A8B5C8]">
        Loading stored ML evaluation metrics…
      </div>
    );
  }

  if (error || !payload) {
    return (
      <div className="p-8 rounded-2xl bg-white dark:bg-[#101B30] border border-[#DCE6DF] dark:border-[#1E2C48] text-center space-y-2">
        <AlertCircle className="w-8 h-8 mx-auto text-amber-500" />
        <p className="text-sm font-bold text-[#26372B] dark:text-[#F8FAFC]">
          Evaluation Artifact Unavailable
        </p>
        <p className="text-xs text-[#526356] dark:text-[#A8B5C8] max-w-md mx-auto">
          {error}
        </p>
      </div>
    );
  }

  const m = payload.metrics || {};
  const perClass = payload.perClassPerformance || [];
  const matrix = payload.confusionMatrix || [];
  const labels = perClass.map((c) => c.class);

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-white dark:bg-[#101B30] border border-cyan-500/30 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-500" />
            <h3 className="font-bold text-base text-[#26372B] dark:text-[#F8FAFC]">
              {payload.modelName || 'Waste Classifier Evaluation'}
            </h3>
          </div>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
            Source: {source === 'ai-service' ? 'Live AI Service' : 'Stored Artifact (metrics.json)'}
          </span>
        </div>
        <p className="text-xs text-[#526356] dark:text-[#A8B5C8]">
          Dataset: {payload.dataset || 'N/A'} • Test Samples: {payload.testSampleSize ?? 'N/A'} • Best Epoch: {payload.bestEpoch ?? 'N/A'}
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Test Accuracy', value: m.accuracy != null ? `${(m.accuracy * 100).toFixed(2)}%` : 'N/A' },
          { label: 'Macro Precision', value: m.macroPrecision != null ? `${(m.macroPrecision * 100).toFixed(2)}%` : 'N/A' },
          { label: 'Macro F1 Score', value: m.macroF1Score != null ? `${(m.macroF1Score * 100).toFixed(2)}%` : 'N/A' },
          { label: 'Avg Inference', value: m.averageInferenceMs != null ? `${m.averageInferenceMs} ms` : 'N/A' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="p-5 rounded-2xl bg-white dark:bg-[#101B30] border border-[#DCE6DF] dark:border-[#1E2C48]"
          >
            <p className="text-xs font-semibold text-[#526356] dark:text-[#A8B5C8]">{kpi.label}</p>
            <p className="text-2xl font-extrabold text-[#26372B] dark:text-[#F8FAFC] mt-1 tabular-nums">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Per-Class Metrics */}
      {perClass.length > 0 && (
        <div className="rounded-2xl bg-white dark:bg-[#101B30] border border-[#DCE6DF] dark:border-[#1E2C48] overflow-hidden">
          <div className="p-4 border-b border-[#DCE6DF] dark:border-[#1E2C48] flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-500" />
            <h4 className="font-bold text-sm text-[#26372B] dark:text-[#F8FAFC]">
              Per-Class Performance (9 Categories)
            </h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAF8] dark:bg-[#14223A] text-[#526356] dark:text-[#A8B5C8]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Precision</th>
                  <th className="py-3 px-4 font-semibold">Recall</th>
                  <th className="py-3 px-4 font-semibold">F1 Score</th>
                  <th className="py-3 px-4 font-semibold">Support</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE6DF] dark:divide-[#1E2C48]">
                {perClass.map((row) => (
                  <tr key={row.class}>
                    <td className="py-2.5 px-4 font-semibold text-[#26372B] dark:text-[#F8FAFC]">{row.class}</td>
                    <td className="py-2.5 px-4 tabular-nums text-[#526356] dark:text-[#A8B5C8]">{(row.precision * 100).toFixed(1)}%</td>
                    <td className="py-2.5 px-4 tabular-nums text-[#526356] dark:text-[#A8B5C8]">{(row.recall * 100).toFixed(1)}%</td>
                    <td className="py-2.5 px-4 tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">{(row.f1 * 100).toFixed(1)}%</td>
                    <td className="py-2.5 px-4 tabular-nums text-[#526356] dark:text-[#A8B5C8]">{row.support}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Confusion Matrix */}
      {matrix.length > 0 && (
        <div className="rounded-2xl bg-white dark:bg-[#101B30] border border-[#DCE6DF] dark:border-[#1E2C48] p-4 space-y-3 overflow-x-auto">
          <h4 className="font-bold text-sm text-[#26372B] dark:text-[#F8FAFC]">
            Confusion Matrix (Rows: True • Columns: Predicted)
          </h4>
          <table className="text-[11px] border-collapse min-w-[600px]">
            <thead>
              <tr>
                <th className="p-1.5 text-left text-[#526356] dark:text-[#A8B5C8]">True \ Pred</th>
                {labels.map((lbl) => (
                  <th key={lbl} className="p-1.5 text-center text-[#526356] dark:text-[#A8B5C8] font-medium">
                    {lbl.split('/')[0].slice(0, 6)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.map((row, rIdx) => {
                const rowMax = Math.max(...row, 1);
                return (
                  <tr key={labels[rIdx] || rIdx}>
                    <td className="p-1.5 font-semibold text-[#26372B] dark:text-[#F8FAFC] whitespace-nowrap">
                      {labels[rIdx] || `C${rIdx}`}
                    </td>
                    {row.map((val, cIdx) => {
                      const intensity = val / rowMax;
                      const isDiag = rIdx === cIdx;
                      const bgStyle = isDiag
                        ? `rgba(34, 197, 94, ${Math.max(0.18, intensity * 0.7)})`
                        : val > 0
                        ? `rgba(244, 63, 94, ${Math.min(0.65, 0.15 + intensity * 0.6)})`
                        : 'transparent';
                      return (
                        <td
                          key={cIdx}
                          style={{ backgroundColor: bgStyle }}
                          className="p-2 text-center tabular-nums border border-[#DCE6DF]/50 dark:border-[#1E2C48] text-[#26372B] dark:text-[#F8FAFC] font-medium"
                        >
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
