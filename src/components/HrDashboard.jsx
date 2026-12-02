import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  Gift,
  MessageSquare,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { POLICY_META } from '../data/seedEmployees';
import {
  buildHrTeamNudgeText,
  computeDepartmentStats,
  TEAM_REWARD_LABEL,
} from '../utils/teamStats';
import { formatDisplayDate, validateEmployeeRecord } from '../utils/validation';
import {
  buildNovaRosterRows,
  downloadNovaCsv,
  generateNovaCsvString,
  getCleanVerifiedEmployees,
} from '../utils/csvExport';

export default function HrDashboard({
  employees,
  onResetDemo,
  onInspectAsEmployee,
}) {
  const [filterMode, setFilterMode] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [nudgedDept, setNudgedDept] = useState(null);
  const [downloadToast, setDownloadToast] = useState('');
  const [showCsvPreview, setShowCsvPreview] = useState(false);
  const [exportVerifiedOnly, setExportVerifiedOnly] = useState(true);

  const deptStats = useMemo(() => computeDepartmentStats(employees), [employees]);
  const cleanVerifiedEmployees = useMemo(
    () => getCleanVerifiedEmployees(employees),
    [employees]
  );

  const metrics = useMemo(() => {
    const total = employees.length;
    const verified = cleanVerifiedEmployees.length;
    const pending = total - verified;
    const pct = total > 0 ? Math.round((verified / total) * 100) : 0;
    const fixesApplied = cleanVerifiedEmployees.filter(
      (e) => (e.fixSummary?.length || 0) > 0
    ).length;
    const totalCoveredLives = employees.reduce(
      (sum, emp) => sum + 1 + (emp.dependents?.length || 0),
      0
    );
    const cleanCoveredLives = cleanVerifiedEmployees.reduce(
      (sum, emp) => sum + 1 + (emp.dependents?.length || 0),
      0
    );
    const totalDependents = employees.reduce(
      (sum, emp) => sum + (emp.dependents?.length || 0),
      0
    );
    return {
      total,
      verified,
      pending,
      pct,
      fixesApplied,
      totalCoveredLives,
      cleanCoveredLives,
      totalDependents,
    };
  }, [employees, cleanVerifiedEmployees]);

  const filteredEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return employees.filter((emp) => {
      if (filterMode === 'pending' && emp.verificationStatus === 'Verified') return false;
      if (filterMode === 'verified' && emp.verificationStatus !== 'Verified') return false;
      if (filterMode === 'fixed' && !(emp.fixSummary?.length > 0)) return false;

      if (!q) return true;
      return (
        emp.fullName.toLowerCase().includes(q) ||
        emp.employeeId.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q)
      );
    });
  }, [employees, filterMode, searchQuery]);

  const csvRowsCount = useMemo(
    () => buildNovaRosterRows(employees, { verifiedOnly: exportVerifiedOnly }).length,
    [employees, exportVerifiedOnly]
  );
  const csvPreviewText = useMemo(
    () =>
      showCsvPreview
        ? generateNovaCsvString(employees, { verifiedOnly: exportVerifiedOnly })
        : '',
    [employees, showCsvPreview, exportVerifiedOnly]
  );

  const handleDownloadCsv = () => {
    const { filename } = downloadNovaCsv(employees, { verifiedOnly: exportVerifiedOnly });
    setDownloadToast(
      `Downloaded ${filename} (${csvRowsCount} insured life rows • ${
        exportVerifiedOnly ? '0 errors — Nova-ready' : 'Full audit roster'
      })`
    );
    setTimeout(() => setDownloadToast(''), 4500);
  };

  const handleNudgeTeam = async (deptStat) => {
    const text = buildHrTeamNudgeText(deptStat);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // clipboard optional in restricted browsers
    }
    setNudgedDept({
      department: deptStat.department,
      message: text,
      whatsappUrl: `https://wa.me/?text=${encodeURIComponent(text)}`,
    });
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 pb-14">
      {/* Top Action Header Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-soft">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-800">
              <FileSpreadsheet className="h-3.5 w-3.5" />
              {POLICY_META.clientLabel} • Live Roster Readiness
            </div>
            <h1 className="mt-2 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              HR Renewal Command Center
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Policy Start: <strong className="text-slate-800">01 Apr 2027</strong> •{' '}
              {POLICY_META.sumInsuredDisplay} Cashless Cover • Social Reward:{' '}
              <strong className="text-slate-700">{TEAM_REWARD_LABEL}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
            <button
              type="button"
              onClick={() => setShowCsvPreview((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
            >
              <Eye className="h-3.5 w-3.5" />
              {showCsvPreview ? 'Hide CSV' : 'Preview CSV'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-nova-navy to-teal-700 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:opacity-95 active:scale-[0.99] sm:text-sm"
            >
              <Download className="h-4 w-4" />
              Download Clean CSV for Nova
            </button>
          </div>
        </div>

        {/* Clean File Data Quality Gate Bar */}
        <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2 text-xs">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <div>
              <p className="font-bold text-slate-900">
                Nova Clean-File Gate:{' '}
                <span className="text-emerald-700">
                  {metrics.verified} verified employees ({metrics.cleanCoveredLives} lives) • 0
                  errors
                </span>
              </p>
              <p className="text-[11px] text-slate-500">
                {exportVerifiedOnly
                  ? `Clean export excludes ${metrics.pending} unresolved employee(s) so dirty DOBs/IDs never reach Nova.`
                  : `Full audit export includes all ${metrics.total} employees (including ${metrics.pending} pending fixes).`}
              </p>
            </div>
          </div>

          <div className="inline-flex shrink-0 rounded-lg bg-slate-200/70 p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setExportVerifiedOnly(true)}
              className={`rounded-md px-2.5 py-1 transition ${
                exportVerifiedOnly
                  ? 'bg-white text-emerald-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Clean Verified Only
            </button>
            <button
              type="button"
              onClick={() => setExportVerifiedOnly(false)}
              className={`rounded-md px-2.5 py-1 transition ${
                !exportVerifiedOnly
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Full Audit ({metrics.total})
            </button>
          </div>
        </div>

        {downloadToast && (
          <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-900">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {downloadToast}
            </span>
          </div>
        )}
      </div>

      {/* Live CSV Preview Drawer */}
      {showCsvPreview && (
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 text-slate-100 shadow-soft">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-teal-300">
              Nova Roster CSV Preview ({csvRowsCount} insured life rows •{' '}
              {exportVerifiedOnly ? 'Clean Verified Only — 0 Errors' : 'Full Audit Roster'})
            </span>
            <span className="text-slate-400">Live synced with employee edits</span>
          </div>
          <pre className="max-h-60 overflow-auto rounded-xl bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-emerald-200">
            {csvPreviewText}
          </pre>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Verified Roster
          </p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums">
            {metrics.pct}%
          </p>
          <p className="mt-0.5 text-xs font-medium text-slate-500 tabular-nums">
            {metrics.verified} of {metrics.total} employees
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Errors Flagged
          </p>
          <p className="mt-1 text-2xl font-extrabold text-amber-600 tabular-nums">
            {metrics.pending}
          </p>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            Blocked from Nova upload
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Errors Fixed Live
          </p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600 tabular-nums">
            {metrics.fixesApplied}
          </p>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            Caught before Nova upload
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Clean Lives Ready
          </p>
          <p className="mt-1 text-2xl font-extrabold text-teal-700 tabular-nums">
            {metrics.cleanCoveredLives}
          </p>
          <p className="mt-0.5 text-xs font-medium text-slate-500 tabular-nums">
            of {metrics.totalCoveredLives} total lives
          </p>
        </div>
      </div>

      {/* Department Leaderboard */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Trophy className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Department Leaderboard &amp; Social Rewards
              </h2>
              <p className="text-xs text-slate-500">
                Teams hitting 100% unlock the {TEAM_REWARD_LABEL}
              </p>
            </div>
          </div>
        </div>

        {nudgedDept && (
          <div className="mt-3 flex flex-col justify-between gap-2 rounded-xl border border-teal-200 bg-teal-50/80 p-3 text-xs text-teal-950 sm:flex-row sm:items-center">
            <div>
              <p className="font-bold">
                Copied Slack/WhatsApp nudge for {nudgedDept.department}:
              </p>
              <p className="mt-0.5 text-teal-800">&ldquo;{nudgedDept.message}&rdquo;</p>
            </div>
            <a
              href={nudgedDept.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#25D366] px-3 py-1.5 font-bold text-white hover:bg-[#1ebe5d]"
            >
              Send on WhatsApp
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}

        <div className="mt-4 space-y-3">
          {deptStats.map((stat, idx) => (
            <div
              key={stat.department}
              className="flex flex-col gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold tabular-nums ${
                    idx === 0
                      ? 'bg-amber-100 text-amber-800'
                      : idx === 1
                      ? 'bg-slate-200 text-slate-700'
                      : 'bg-white text-slate-500 ring-1 ring-slate-200'
                  }`}
                >
                  #{idx + 1}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {stat.department}
                      </span>
                      {stat.rewardUnlocked ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          <Trophy className="h-2.5 w-2.5" />
                          Reward Unlocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                          <Gift className="h-2.5 w-2.5" />
                          {stat.pending} left for treat
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-slate-700 tabular-nums">
                      {stat.pct}% ({stat.verified}/{stat.total})
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        stat.pct === 100
                          ? 'bg-emerald-500'
                          : stat.pct >= 60
                          ? 'bg-teal-600'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${stat.pct}%` }}
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleNudgeTeam(stat)}
                className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                  stat.pct === 100
                    ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                {stat.pct === 100 ? 'Kudos Team' : 'Nudge Team'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Live Roster Audit & Error Fixes Table */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Live Employee Roster &amp; Error Tracker
            </h2>
            <p className="text-xs text-slate-500">
              Changes made in Employee View reflect here instantaneously
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, ID, team..."
                className="w-48 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs font-medium text-slate-900 outline-none focus:border-teal-600 focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: `All (${employees.length})` },
            { id: 'pending', label: `Needs Action (${metrics.pending})` },
            { id: 'verified', label: `Verified (${metrics.verified})` },
            { id: 'fixed', label: `Errors Fixed (${metrics.fixesApplied})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                filterMode === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Responsive Table */}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="pb-2.5 pr-3">Employee</th>
                <th className="pb-2.5 pr-3">Department</th>
                <th className="pb-2.5 pr-3">DOB &amp; Gender</th>
                <th className="pb-2.5 pr-3">Dependents</th>
                <th className="pb-2.5 pr-3">Status &amp; Audit Trail</th>
                <th className="pb-2.5 text-right">Test</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEmployees.map((emp) => {
                const errs = validateEmployeeRecord(emp, employees);
                const hasErr = Object.keys(errs).length > 0;
                const isVerified = emp.verificationStatus === 'Verified' && !hasErr;

                return (
                  <tr key={emp.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3">
                      <p className="font-bold text-slate-900">{emp.fullName}</p>
                      <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {emp.employeeId}
                      </p>
                    </td>

                    <td className="py-3 pr-3 font-semibold text-slate-700">
                      {emp.department}
                    </td>

                    <td className="py-3 pr-3">
                      <p
                        className={`font-semibold tabular-nums ${
                          errs.dob ? 'text-rose-600' : 'text-slate-800'
                        }`}
                      >
                        {formatDisplayDate(emp.dob)}
                      </p>
                      <p className="text-[11px] text-slate-400">{emp.gender}</p>
                    </td>

                    <td className="py-3 pr-3">
                      {emp.dependents?.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {emp.dependents.map((d) => (
                            <span
                              key={d.id}
                              className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800"
                            >
                              <Users className="h-3 w-3" />
                              {d.relation}: {d.name.split(' ')[0]}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-400">Self only</span>
                      )}
                    </td>

                    <td className="py-3 pr-3">
                      {isVerified ? (
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            Verified
                          </span>
                          {emp.fixSummary?.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {emp.fixSummary.map((fix, i) => (
                                <span
                                  key={i}
                                  className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-800"
                                >
                                  <Sparkles className="h-2.5 w-2.5" />
                                  {fix}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200/80">
                          <AlertTriangle className="h-3 w-3 text-amber-600" />
                          {emp.flaggedIssue?.label || 'Pending confirmation'}
                        </span>
                      )}
                    </td>

                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onInspectAsEmployee(emp.id)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 transition hover:bg-slate-100"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredEmployees.length === 0 && (
            <p className="py-8 text-center text-xs font-medium text-slate-400">
              No employees match this filter.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
