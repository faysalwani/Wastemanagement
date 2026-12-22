import React, { useState, useEffect } from 'react';
import {
  AlertOctagon,
  Clock,
  CheckCircle2,
  MapPin,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import api from '../../services/api';

const STATUS_OPTIONS = ['SUBMITTED', 'UNDER_REVIEW', 'VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'];

export default function DumpingReportsTab() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [feedback, setFeedback] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'ALL') params.status = statusFilter;
      const res = await api.get('/reports', { params });
      if (res.data?.success) setReports(res.data.data);
    } catch (err) {
      console.error('Failed to load dumping reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [statusFilter]);

  const handleUpdate = async (id, payload) => {
    setUpdatingId(id);
    setFeedback(null);
    try {
      const res = await api.patch(`/reports/${id}/verify`, payload);
      if (res.data?.success) {
        const creditNote = res.data.creditsAwarded ? ` (+${res.data.creditsAwarded} EC awarded)` : '';
        setFeedback(`${res.data.message}${creditNote}`);
        fetchReports();
      }
    } catch (err) {
      setFeedback(err.response?.data?.error?.message || 'Failed to update report.');
    } finally {
      setUpdatingId(null);
    }
  };

  const overdueCount = reports.filter((r) => r.isOverdue).length;

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-white dark:bg-[#101B30] border border-[#DCE6DF] dark:border-[#1E2C48] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-base text-[#26372B] dark:text-[#F8FAFC]">
            Open-Dumping Report Triage & SLA Queue
          </h3>
          <p className="text-xs text-[#526356] dark:text-[#A8B5C8] mt-0.5">
            Verify reports, escalate overdue complaints, and award server-verified Eco-Credits.
            {overdueCount > 0 && (
              <span className="ml-2 font-semibold text-rose-600 dark:text-rose-400">
                {overdueCount} overdue SLA
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Filter dumping reports by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#DCE6DF] dark:border-[#1E2C48] text-xs font-semibold bg-[#F8FAF8] dark:bg-[#14223A] text-[#26372B] dark:text-[#F8FAFC]"
          >
            <option value="ALL">All Statuses</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>{st.replace(/_/g, ' ')}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={fetchReports}
            aria-label="Refresh dumping reports"
            className="p-2 rounded-xl border border-[#DCE6DF] dark:border-[#1E2C48] hover:bg-[#F2F7F3] dark:hover:bg-[#14223A] text-[#26372B] dark:text-[#F8FAFC]"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-[#526356] dark:text-[#A8B5C8]">
          Loading dumping reports…
        </div>
      ) : reports.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white dark:bg-[#101B30] border border-[#DCE6DF] dark:border-[#1E2C48] text-center space-y-2">
          <AlertOctagon className="w-8 h-8 mx-auto text-[#526356] dark:text-[#A8B5C8] opacity-60" />
          <p className="text-sm font-semibold text-[#26372B] dark:text-[#F8FAFC]">
            No dumping reports match this filter
          </p>
          <p className="text-xs text-[#526356] dark:text-[#A8B5C8]">
            Submitted citizen complaints will appear here for verification and cleanup dispatch.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <div
              key={report._id}
              className="p-5 rounded-2xl bg-white dark:bg-[#101B30] border border-[#DCE6DF] dark:border-[#1E2C48] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-500/10 text-[#26372B] dark:text-[#F8FAFC] border border-[#DCE6DF] dark:border-[#1E2C48]">
                    {report.status.replace(/_/g, ' ')}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/25">
                    {report.severity}
                  </span>
                  {report.isOverdue && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                      <Clock className="w-3 h-3" />
                      SLA Overdue
                    </span>
                  )}
                  {report.escalated && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/30">
                      <ShieldAlert className="w-3 h-3" />
                      Escalated
                    </span>
                  )}
                </div>

                <p className="text-sm font-bold text-[#26372B] dark:text-[#F8FAFC] break-words">
                  {report.wasteCategory?.replace(/_/g, ' ')} — {report.wardName}
                </p>
                <p className="text-xs text-[#526356] dark:text-[#A8B5C8] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{report.address || 'Location pinned'}</span>
                </p>
                {report.description && (
                  <p className="text-xs text-[#526356] dark:text-[#A8B5C8]">{report.description}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                {report.status !== 'VERIFIED' && report.status !== 'RESOLVED' && (
                  <button
                    type="button"
                    disabled={updatingId === report._id}
                    onClick={() => handleUpdate(report._id, { status: 'VERIFIED' })}
                    className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    Verify
                  </button>
                )}
                {report.status !== 'RESOLVED' && (
                  <button
                    type="button"
                    disabled={updatingId === report._id}
                    onClick={() => handleUpdate(report._id, { status: 'RESOLVED' })}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    Mark Resolved
                  </button>
                )}
                {!report.escalated && report.status !== 'RESOLVED' && (
                  <button
                    type="button"
                    disabled={updatingId === report._id}
                    onClick={() => handleUpdate(report._id, { escalated: true })}
                    className="px-3 py-2 rounded-xl border border-rose-500/30 text-rose-700 dark:text-rose-300 hover:bg-rose-500/10 text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    Escalate
                  </button>
                )}
                {report.status !== 'REJECTED' && report.status !== 'RESOLVED' && (
                  <button
                    type="button"
                    disabled={updatingId === report._id}
                    onClick={() => handleUpdate(report._id, { status: 'REJECTED' })}
                    className="px-3 py-2 rounded-xl border border-[#DCE6DF] dark:border-[#1E2C48] text-[#526356] dark:text-[#A8B5C8] hover:bg-[#F2F7F3] dark:hover:bg-[#14223A] text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    Close
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
