import React, { useState, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  KeyRound,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  Wand2,
} from 'lucide-react';
import { DEMO_SWITCHER_IDS, POLICY_META } from '../data/seedEmployees';
import {
  formatDisplayDate,
  suggestUniqueEmployeeId,
  validateEmployeeRecord,
} from '../utils/validation';
import { computeDepartmentStats } from '../utils/teamStats';
import ECardPreview from './ECardPreview';
import TeamProgressCard from './TeamProgressCard';
import AddDependentSheet from './AddDependentSheet';

const GENDERS = ['Female', 'Male', 'Non-binary'];

export default function EmployeeView({
  employees,
  activeEmployeeId,
  onSelectEmployee,
  onUpdateEmployee,
  onVerifyEmployee,
}) {
  const [showOtpGate, setShowOtpGate] = useState(false);
  const [otpDigits, setOtpDigits] = useState(['4', '8', '2', '9']);
  const [otpError, setOtpError] = useState('');
  const [isDependentSheetOpen, setIsDependentSheetOpen] = useState(false);
  const [justLockedId, setJustLockedId] = useState(null);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const activeEmployee = useMemo(
    () => employees.find((e) => e.id === activeEmployeeId) || employees[0],
    [employees, activeEmployeeId]
  );

  const featuredProfiles = useMemo(
    () => DEMO_SWITCHER_IDS.map((id) => employees.find((e) => e.id === id)).filter(Boolean),
    [employees]
  );

  const deptStats = useMemo(() => computeDepartmentStats(employees), [employees]);
  const myDeptStat = useMemo(
    () => deptStats.find((d) => d.department === activeEmployee.department),
    [deptStats, activeEmployee.department]
  );

  const validationErrors = useMemo(
    () => validateEmployeeRecord(activeEmployee, employees),
    [activeEmployee, employees]
  );

  const hasValidationErrors = Object.keys(validationErrors).length > 0;
  const isVerified = activeEmployee.verificationStatus === 'Verified';
  const missingSpousePrompt =
    activeEmployee.flaggedIssue?.type === 'missing_spouse' &&
    !activeEmployee.dependents?.some((d) => d.relation === 'Spouse');

  const verifiedOrderRank = useMemo(() => {
    const verifiedCount = employees.filter((e) => e.verificationStatus === 'Verified').length;
    return verifiedCount;
  }, [employees]);

  const handleFieldChange = (field, value) => {
    setSubmitAttempted(false);
    setJustLockedId(null);
    onUpdateEmployee(activeEmployee.id, { [field]: value });
  };

  const handleAddDependent = (newDep) => {
    setJustLockedId(null);
    onUpdateEmployee(activeEmployee.id, {
      dependents: [...(activeEmployee.dependents || []), newDep],
    });
  };

  const handleRemoveDependent = (depId) => {
    setJustLockedId(null);
    onUpdateEmployee(activeEmployee.id, {
      dependents: (activeEmployee.dependents || []).filter((d) => d.id !== depId),
    });
  };

  const handleLockCard = () => {
    setSubmitAttempted(true);
    if (hasValidationErrors) return;

    onVerifyEmployee(activeEmployee.id);
    setJustLockedId(activeEmployee.id);

    try {
      confetti({
        particleCount: 65,
        spread: 65,
        origin: { y: 0.72 },
        colors: ['#0D9488', '#10B981', '#0B132B', '#F59E0B'],
      });
    } catch {
      // ignore confetti failures in headless environments
    }
  };

  const handleOtpSubmit = (e) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length !== 4 || !/^\d{4}$/.test(code)) {
      setOtpError('Enter the 4-digit WhatsApp code (e.g. 4829).');
      return;
    }
    setOtpError('');
    setShowOtpGate(false);
  };

  const handleSwitchDemoProfile = (empId) => {
    setSubmitAttempted(false);
    setJustLockedId(null);
    onSelectEmployee(empId);
  };

  const suggestedId = useMemo(() => suggestUniqueEmployeeId(employees), [employees]);

  return (
    <div className="mx-auto w-full max-w-[430px] pb-12 lg:max-w-5xl">
      {/* Demo Profile Switcher Strip */}
      <div className="mb-3 rounded-2xl border border-slate-200/90 bg-white/90 p-3 shadow-soft backdrop-blur lg:mb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Quick Entry • Demo Profiles
          </span>
          <button
            type="button"
            onClick={() => setShowOtpGate((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-200"
          >
            <KeyRound className="h-3 w-3 text-teal-600" />
            {showOtpGate ? 'Skip OTP' : 'Test 4-digit OTP'}
          </button>
        </div>

        <div className="mt-2 grid grid-cols-3 gap-1.5 sm:gap-2.5">
          {featuredProfiles.map((prof) => {
            const selected = prof.id === activeEmployee.id;
            const resolved = prof.verificationStatus === 'Verified';
            return (
              <button
                key={prof.id}
                type="button"
                onClick={() => handleSwitchDemoProfile(prof.id)}
                className={`min-w-0 rounded-xl border px-2.5 py-2 text-left transition ${
                  selected
                    ? 'border-teal-600 bg-teal-50/90 ring-1 ring-teal-600'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="truncate text-xs font-bold text-slate-900">
                    {prof.fullName}
                  </span>
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      resolved ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                </div>
                <p className="mt-0.5 truncate text-[10px] font-medium text-slate-500">
                  {prof.department} • {resolved ? 'Verified' : prof.demoSubtitle}
                </p>
              </button>
            );
          })}
        </div>

        {!DEMO_SWITCHER_IDS.includes(activeEmployee.id) && (
          <div className="mt-2 flex items-center justify-between rounded-lg bg-teal-50 px-2.5 py-1.5 text-[11px] text-teal-900">
            <span>
              Viewing: <strong>{activeEmployee.fullName}</strong> ({activeEmployee.department})
            </span>
            <button
              type="button"
              onClick={() => handleSwitchDemoProfile('emp-rohan')}
              className="font-bold underline"
            >
              Reset to Rohan
            </button>
          </div>
        )}
      </div>

      {/* Main Responsive Frame: Single-column phone look < lg, 2-column desktop workspace >= lg */}
      <div className="overflow-hidden rounded-[28px] border border-slate-200/90 bg-[#F7F9FC] shadow-soft lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:shadow-none">
        {/* Mobile Top App Bar inside Phone Frame */}
        <div className="flex items-center justify-between border-b border-slate-200/70 bg-white px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-nova-navy text-xs font-extrabold text-teal-300">
              N
            </div>
            <div>
              <p className="text-xs font-extrabold tracking-tight text-slate-900">
                Nova Benefits
              </p>
              <p className="text-[10px] font-medium text-slate-500">
                {POLICY_META.companyName}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-800">
            <Clock className="h-3 w-3" />
            ~30 sec
          </span>
        </div>

        {showOtpGate ? (
          /* Simulated WhatsApp Magic Link + 4-digit OTP View */
          <form onSubmit={handleOtpSubmit} className="mx-auto max-w-md space-y-4 p-5 lg:p-0">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                <Sparkles className="h-3 w-3" />
                WhatsApp Magic Link Verified
              </div>
              <h2 className="mt-3 text-lg font-extrabold text-slate-900">
                Confirm 4-digit code for {activeEmployee.firstName}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                We sent a one-time code to <strong>{activeEmployee.phoneMask}</strong> to keep
                your health card private. (Demo pre-filled: 4829)
              </p>

              <div className="mt-4 grid grid-cols-4 gap-2.5">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      const next = [...otpDigits];
                      next[idx] = val;
                      setOtpDigits(next);
                      setOtpError('');
                    }}
                    className="h-12 rounded-xl border border-slate-200 bg-slate-50 text-center text-lg font-extrabold text-slate-900 tabular-nums outline-none focus:border-teal-600 focus:bg-white"
                  />
                ))}
              </div>
              {otpError && <p className="mt-2 text-xs font-medium text-rose-600">{otpError}</p>}

              <button
                type="submit"
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
              >
                Unlock My Health Card
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4 p-4 lg:grid lg:grid-cols-12 lg:items-start lg:gap-6 lg:space-y-0 lg:p-0">
            {/* LEFT COLUMN on Desktop (Hero + Sticky Live E-Card + Desktop Team Pulse) */}
            <div className="space-y-4 lg:sticky lg:top-20 lg:col-span-5">
              {/* Hero Hook */}
              <div className="px-1 pt-0.5 lg:rounded-2xl lg:border lg:border-slate-200/80 lg:bg-white lg:p-4 lg:shadow-soft">
                <div className="mb-1.5 hidden items-center justify-between lg:flex">
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                    <Clock className="h-3 w-3" />
                    Takes ~30 seconds
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {POLICY_META.companyName}
                  </span>
                </div>
                <h1 className="text-[17px] font-extrabold leading-snug tracking-tight text-slate-900 lg:text-lg">
                  Your <span className="text-teal-700">₹5L Cashless Health Card</span> goes live on{' '}
                  <span className="underline decoration-teal-400 decoration-2 underline-offset-2">
                    1 April
                  </span>{' '}
                  — confirm your card in 30 seconds so you&apos;re never turned away at a hospital.
                </h1>
              </div>

              {/* Live E-Card Preview */}
              <ECardPreview
                employee={activeEmployee}
                allEmployees={employees}
                isLockedJustNow={justLockedId === activeEmployee.id}
              />

              {/* Desktop Team Pulse & Social Reward (hidden on mobile, shown on lg+) */}
              <div className="hidden lg:block">
                <TeamProgressCard
                  deptStat={myDeptStat}
                  totalTeamsCount={deptStats.length}
                  currentEmployeeFirstName={activeEmployee.firstName}
                  justVerified={justLockedId === activeEmployee.id}
                />
              </div>
            </div>

            {/* RIGHT COLUMN on Desktop (Verification Steps) */}
            <div className="space-y-4 lg:col-span-7">
              {/* Flagged Issue Alert */}
              {activeEmployee.flaggedIssue && !isVerified && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/90 p-3.5 text-amber-950">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div className="text-xs leading-relaxed">
                    <p className="font-bold">
                      Flagged by pre-check: {activeEmployee.flaggedIssue.label}
                    </p>
                    <p className="mt-0.5 text-amber-800">{activeEmployee.flaggedIssue.detail}</p>
                  </div>
                </div>
              )}

              {/* Step 1 — Check Your Details */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft sm:p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                      1
                    </span>
                    <h2 className="text-sm font-bold text-slate-900">Check Your Details</h2>
                  </div>
                  {!hasValidationErrors && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      Valid
                    </span>
                  )}
                </div>

                <div className="mt-3.5 space-y-3">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="emp-name"
                      className="flex items-center justify-between text-xs font-semibold text-slate-700"
                    >
                      <span>Full Legal Name</span>
                      {activeEmployee.flaggedIssue?.field === 'fullName' && !isVerified && (
                        <span className="text-[11px] font-bold text-amber-600">Check spelling</span>
                      )}
                    </label>
                    <input
                      id="emp-name"
                      type="text"
                      value={activeEmployee.fullName}
                      onChange={(e) => handleFieldChange('fullName', e.target.value)}
                      className={`mt-1 w-full rounded-xl border px-3 py-2.5 text-sm font-semibold text-slate-900 outline-none transition ${
                        validationErrors.fullName ||
                        (activeEmployee.flaggedIssue?.field === 'fullName' && !isVerified)
                          ? 'border-amber-400 bg-amber-50/40 focus:border-teal-600 focus:bg-white'
                          : 'border-slate-200 bg-slate-50/60 focus:border-teal-600 focus:bg-white'
                      }`}
                    />
                    {validationErrors.fullName && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {validationErrors.fullName}
                      </p>
                    )}
                  </div>

                  {/* DOB & Employee ID row */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {/* Date of Birth */}
                    <div>
                      <label
                        htmlFor="emp-dob"
                        className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700"
                      >
                        <span>Date of Birth</span>
                        {validationErrors.dob && (
                          <span className="text-[11px] font-bold text-rose-600">Fix DOB</span>
                        )}
                      </label>
                      <div className="mt-1 flex items-center gap-1.5">
                        <input
                          id="emp-dob"
                          type="text"
                          inputMode="numeric"
                          placeholder="YYYY-MM-DD"
                          value={activeEmployee.dob}
                          onChange={(e) => handleFieldChange('dob', e.target.value)}
                          className={`w-full rounded-xl border px-3 py-2.5 text-sm font-semibold tabular-nums outline-none transition ${
                            validationErrors.dob
                              ? 'border-rose-400 bg-rose-50/50 text-rose-900 focus:border-rose-500'
                              : 'border-slate-200 bg-slate-50/60 text-slate-900 focus:border-teal-600 focus:bg-white'
                          }`}
                        />
                        <label
                          className="relative flex h-[42px] w-[42px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100"
                          title="Pick date of birth"
                        >
                          <Calendar className="h-4 w-4" />
                          <input
                            type="date"
                            aria-label="Pick date of birth"
                            max={new Date().toISOString().split('T')[0]}
                            value={
                              /^\d{4}-\d{2}-\d{2}$/.test(activeEmployee.dob) &&
                              !validationErrors.dob
                                ? activeEmployee.dob
                                : ''
                            }
                            onChange={(e) => handleFieldChange('dob', e.target.value)}
                            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                          />
                        </label>
                      </div>
                      {validationErrors.dob ? (
                        <p className="mt-1 text-[11px] font-medium text-rose-600">
                          {validationErrors.dob}
                        </p>
                      ) : (
                        <p className="mt-1 text-[11px] text-slate-400">
                          Shown as {formatDisplayDate(activeEmployee.dob)}
                        </p>
                      )}
                    </div>

                    {/* Employee ID */}
                    <div>
                      <label
                        htmlFor="emp-id"
                        className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700"
                      >
                        <span>Employee ID</span>
                        {validationErrors.employeeId && (
                          <button
                            type="button"
                            onClick={() => handleFieldChange('employeeId', suggestedId)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 hover:underline"
                          >
                            <Wand2 className="h-3 w-3" />
                            Use {suggestedId}
                          </button>
                        )}
                      </label>
                      <input
                        id="emp-id"
                        type="text"
                        value={activeEmployee.employeeId}
                        onChange={(e) =>
                          handleFieldChange('employeeId', e.target.value.toUpperCase())
                        }
                        className={`mt-1 w-full rounded-xl border px-3 py-2.5 text-sm font-semibold tabular-nums outline-none transition ${
                          validationErrors.employeeId
                            ? 'border-rose-400 bg-rose-50/50 text-rose-900 focus:border-rose-500'
                            : 'border-slate-200 bg-slate-50/60 text-slate-900 focus:border-teal-600 focus:bg-white'
                        }`}
                      />
                      {validationErrors.employeeId && (
                        <p className="mt-1 text-[11px] font-medium text-rose-600">
                          {validationErrors.employeeId}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Gender */}
                  <div>
                    <span className="block text-xs font-semibold text-slate-700">Gender</span>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {GENDERS.map((g) => {
                        const active = activeEmployee.gender === g;
                        return (
                          <button
                            key={g}
                            type="button"
                            onClick={() => handleFieldChange('gender', g)}
                            className={`rounded-xl border py-2 text-xs font-bold transition ${
                              active
                                ? 'border-slate-900 bg-slate-900 text-white'
                                : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {g}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>

              {/* Step 2 — Covered Family (Dependents) */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                      2
                    </span>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">Covered Family</h2>
                      <p className="text-[11px] text-slate-500">Spouse, children &amp; parents</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDependentSheetOpen(true)}
                    className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800 ring-1 ring-teal-200 transition hover:bg-teal-100"
                  >
                    <Plus className="h-3.5 w-3.5 shrink-0" />
                    Add Dependent
                  </button>
                </div>

                {missingSpousePrompt && (
                  <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2.5 text-xs text-amber-900">
                    <span>
                      <strong>Spouse missing?</strong> Tap &ldquo;Add Spouse&rdquo; so they&apos;re
                      covered from 1 April.
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsDependentSheetOpen(true)}
                      className="shrink-0 rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-700"
                    >
                      + Add Spouse
                    </button>
                  </div>
                )}

                <div className="mt-3 space-y-2">
                  {/* Self row */}
                  <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                        {activeEmployee.firstName?.charAt(0) || 'S'}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {activeEmployee.fullName || 'Primary Employee'}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Self • {formatDisplayDate(activeEmployee.dob)}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700">
                      Primary
                    </span>
                  </div>

                  {/* Dependents */}
                  {activeEmployee.dependents?.map((dep) => (
                    <div
                      key={dep.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3 py-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                          <Users className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">{dep.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {dep.relation} • {formatDisplayDate(dep.dob)}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveDependent(dep.id)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Remove ${dep.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}

                  {(!activeEmployee.dependents || activeEmployee.dependents.length === 0) && (
                    <button
                      type="button"
                      onClick={() => setIsDependentSheetOpen(true)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 py-3 text-xs font-semibold text-slate-600 transition hover:border-teal-500 hover:bg-teal-50/40 hover:text-teal-800"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      + Add Spouse / Child / Parent
                    </button>
                  )}
                </div>
              </section>

              {/* Step 3 — Confirm & Celebrate */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                      3
                    </span>
                    <h2 className="text-sm font-bold text-slate-900">Confirm &amp; Lock E-Card</h2>
                  </div>
                  {isVerified && !hasValidationErrors && (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 tabular-nums">
                      #{verifiedOrderRank} Verified
                    </span>
                  )}
                </div>

                {submitAttempted && hasValidationErrors && (
                  <p className="mt-2.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                    Please fix the highlighted field(s) above before locking your 1 April E-Card.
                  </p>
                )}

                {isVerified && !hasValidationErrors ? (
                  <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5">
                    <div className="flex items-start gap-2.5">
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                      <div>
                        <p className="text-sm font-extrabold text-emerald-950">
                          Your 1 April ₹5L E-Card is locked!
                        </p>
                        <p className="mt-0.5 text-xs text-emerald-800">
                          You&apos;re verified in HR&apos;s clean Nova roster. Nudge{' '}
                          {activeEmployee.department} teammates below to unlock your team treat!
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleLockCard}
                    className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-extrabold shadow-sm transition active:scale-[0.99] ${
                      hasValidationErrors
                        ? 'bg-slate-200 text-slate-500 hover:bg-slate-300'
                        : 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white hover:from-teal-700 hover:to-emerald-700'
                    }`}
                  >
                    <UserCheck className="h-4 w-4" />
                    Lock My 1 April E-Card
                  </button>
                )}
              </section>

              {/* Mobile Team Pulse & Social Reward (hidden on lg+, shown on mobile) */}
              <div className="lg:hidden">
                <TeamProgressCard
                  deptStat={myDeptStat}
                  totalTeamsCount={deptStats.length}
                  currentEmployeeFirstName={activeEmployee.firstName}
                  justVerified={justLockedId === activeEmployee.id}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Dependent Bottom Sheet */}
      <AddDependentSheet
        isOpen={isDependentSheetOpen}
        onClose={() => setIsDependentSheetOpen(false)}
        onAdd={handleAddDependent}
        defaultRelation={missingSpousePrompt ? 'Spouse' : 'Spouse'}
      />
    </div>
  );
}
