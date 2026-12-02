import React from 'react';
import { ShieldCheck, Sparkles, AlertCircle, Users, HeartPulse } from 'lucide-react';
import { POLICY_META } from '../data/seedEmployees';
import { formatDisplayDate, validateEmployeeRecord } from '../utils/validation';

export default function ECardPreview({ employee, allEmployees, isLockedJustNow = false }) {
  const validationErrors = validateEmployeeRecord(employee, allEmployees);
  const hasErrors = Object.keys(validationErrors).length > 0;
  const isVerified = employee.verificationStatus === 'Verified' && !hasErrors;

  const formattedDob = formatDisplayDate(employee.dob);
  const dobInvalid = Boolean(validationErrors.dob);
  const idInvalid = Boolean(validationErrors.employeeId);
  const nameInvalid = Boolean(validationErrors.fullName);

  const coveredCount = 1 + (employee.dependents?.length || 0);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl p-5 text-white shadow-card transition-all duration-300 ${
        isVerified
          ? 'bg-gradient-to-br from-[#0B132B] via-[#13294B] to-[#0D5C63]'
          : 'bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#162C46]'
      }`}
    >
      {/* Subtle glossy shimmer overlay */}
      <div className="pointer-events-none absolute inset-0 card-shimmer" />
      <div className="pointer-events-none -right-10 -top-10 absolute h-36 w-36 rounded-full bg-teal-400/15 blur-2xl" />
      <div className="pointer-events-none -bottom-12 -left-10 absolute h-32 w-32 rounded-full bg-emerald-400/10 blur-2xl" />

      {/* Header row */}
      <div className="relative flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20 backdrop-blur-sm">
            <HeartPulse className="h-4 w-4 text-teal-300" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-200/90">
              Nova Care • Cashless
            </p>
            <p className="text-[11px] text-slate-300/80">{POLICY_META.companyName}</p>
          </div>
        </div>

        {isVerified ? (
          <span
            className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 transition-all ${
              isLockedJustNow
                ? 'bg-emerald-400/25 text-emerald-100 ring-emerald-300/50 scale-105'
                : 'bg-emerald-400/20 text-emerald-200 ring-emerald-300/40'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
            Verified • 01 Apr
          </span>
        ) : (
          <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-1 text-[11px] font-semibold text-amber-200 ring-1 ring-amber-300/40">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            {hasErrors ? 'Needs Fix' : 'Ready to Lock'}
          </span>
        )}
      </div>

      {/* Member Identity */}
      <div className="relative mt-4">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              Primary Insured
            </p>
            <h3
              className={`mt-0.5 text-lg font-bold tracking-tight ${
                nameInvalid ? 'text-amber-300' : 'text-white'
              }`}
            >
              {employee.fullName?.trim() || 'Enter Full Name'}
            </h3>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              Sum Insured
            </p>
            <p className="mt-0.5 text-base font-extrabold text-teal-300 tabular-nums">
              {POLICY_META.sumInsuredDisplay}
            </p>
          </div>
        </div>

        {/* Metadata strip */}
        <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-white/[0.07] px-3 py-2 text-xs ring-1 ring-white/10">
          <div>
            <p className="text-[10px] text-slate-400">Emp ID</p>
            <p
              className={`mt-0.5 font-semibold tabular-nums ${
                idInvalid ? 'text-amber-300' : 'text-slate-100'
              }`}
            >
              {employee.employeeId || '—'}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400">DOB</p>
            <p
              className={`mt-0.5 font-semibold tabular-nums ${
                dobInvalid ? 'text-amber-300' : 'text-slate-100'
              }`}
            >
              {dobInvalid ? 'Check DOB' : formattedDob}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400">Policy Live</p>
            <p className="mt-0.5 font-semibold text-teal-200 tabular-nums">
              {POLICY_META.policyStartDisplay}
            </p>
          </div>
        </div>
      </div>

      {/* Covered Members Footer */}
      <div className="relative mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-medium text-slate-100">
            <Users className="h-3 w-3 text-teal-300" />
            {coveredCount} {coveredCount === 1 ? 'Life' : 'Lives'}:
          </span>
          <span className="rounded-md bg-teal-400/15 px-2 py-0.5 text-[11px] font-medium text-teal-100">
            Self
          </span>
          {employee.dependents?.map((dep) => (
            <span
              key={dep.id}
              className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-medium text-slate-100"
            >
              {dep.relation}: {(dep.name || '').split(' ')[0]}
            </span>
          ))}
        </div>
        {isVerified && (
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-300">
            <Sparkles className="h-3 w-3" />
            Cashless Ready
          </span>
        )}
      </div>
    </div>
  );
}
