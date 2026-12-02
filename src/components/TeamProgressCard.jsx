import React, { useState } from 'react';
import { Check, MessageCircle, Copy, Lock, Sparkles, Gift, Trophy } from 'lucide-react';
import { buildTeammateNudgeText, TEAM_REWARD_LABEL } from '../utils/teamStats';

export default function TeamProgressCard({
  deptStat,
  totalTeamsCount = 5,
  currentEmployeeFirstName,
  justVerified,
}) {
  const [copied, setCopied] = useState(false);

  if (!deptStat) return null;

  const { department, pct, pending, total, verified, verifiedFirstNames, rank, rewardUnlocked } =
    deptStat;
  const nudgeMessage = buildTeammateNudgeText(deptStat, currentEmployeeFirstName);
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(nudgeMessage)}`;

  const handleCopyNudge = async () => {
    try {
      await navigator.clipboard.writeText(nudgeMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
      {/* Header + Progress headline */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
              {department} Team Pulse • Rank #{rank}/{totalTeamsCount}
            </span>
          </div>
          <p className="mt-1 text-sm font-bold text-slate-900">
            {pending === 0 ? (
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <Sparkles className="h-4 w-4" />
                100% of {department} has verified!
              </span>
            ) : (
              <>
                <span className="tabular-nums text-teal-700">{pct}%</span> of {department} has verified —{' '}
                <span className="tabular-nums">
                  {pending} {pending === 1 ? 'teammate' : 'teammates'}
                </span>{' '}
                left to unlock 100%
              </>
            )}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 tabular-nums">
          {verified}/{total}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            pct === 100
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
              : 'bg-gradient-to-r from-teal-600 to-emerald-500'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Social Reward Banner */}
      <div
        className={`mt-3 flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-xs ${
          rewardUnlocked
            ? 'border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-950'
            : 'border-amber-200/80 bg-gradient-to-r from-amber-50/90 to-orange-50/60 text-amber-950'
        }`}
      >
        <div
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${
            rewardUnlocked ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white'
          }`}
        >
          {rewardUnlocked ? <Trophy className="h-3.5 w-3.5" /> : <Gift className="h-3.5 w-3.5" />}
        </div>
        <div className="leading-snug">
          {rewardUnlocked ? (
            <>
              <p className="font-extrabold text-emerald-900">
                100% Team Reward Unlocked!
              </p>
              <p className="mt-0.5 text-[11px] text-emerald-800">
                {department} earned the <strong>{TEAM_REWARD_LABEL}</strong> + Gold Team Badge on
                HR&apos;s leaderboard.
              </p>
            </>
          ) : (
            <>
              <p className="font-extrabold text-amber-900">
                Team Reward: {TEAM_REWARD_LABEL}
              </p>
              <p className="mt-0.5 text-[11px] text-amber-800">
                {pending} {pending === 1 ? 'person' : 'people'} left in {department} to hit 100%
                and unlock treats for the whole team!
              </p>
            </>
          )}
        </div>
      </div>

      {/* Verified Teammates (First name + Verified badge ONLY — strict privacy) */}
      {verifiedFirstNames.length > 0 && (
        <div className="mt-3">
          <p className="mb-1.5 text-[11px] font-medium text-slate-500">
            Verified in {department}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {verifiedFirstNames.map((mate) => (
              <span
                key={mate.id}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-1 text-xs font-semibold text-emerald-900"
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-[9px] font-bold text-white">
                  {mate.firstName.charAt(0).toUpperCase()}
                </span>
                {mate.firstName}
                <Check className="h-3 w-3 text-emerald-600" strokeWidth={3} />
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 1-Tap Nudge */}
      <div className="mt-3.5 flex flex-col gap-2 sm:flex-row">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
            justVerified
              ? 'bg-[#25D366] text-white shadow-sm hover:bg-[#1ebe5d]'
              : 'bg-slate-900 text-white hover:bg-slate-800'
          }`}
        >
          <MessageCircle className="h-3.5 w-3.5 shrink-0" />
          {pending > 0
            ? `Nudge ${department} (${pct}% → 100%)`
            : `Share ${department}'s 100% Win`}
        </a>
        <button
          type="button"
          onClick={handleCopyNudge}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              Copied for Slack!
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy Slack Nudge
            </>
          )}
        </button>
      </div>

      {/* Privacy Trust Note */}
      <div className="mt-3 flex items-start gap-1.5 rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-snug text-slate-500">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
        <span>
          <strong className="font-semibold text-slate-700">Private &amp; secure:</strong> Only HR and
          your insurer see your details. Colleagues only see your team&apos;s % score.
        </span>
      </div>
    </div>
  );
}
