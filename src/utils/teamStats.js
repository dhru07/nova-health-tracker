import { DEPARTMENTS } from '../data/seedEmployees';

export function computeDepartmentStats(employees) {
  const map = new Map();
  for (const dept of DEPARTMENTS) {
    map.set(dept, {
      department: dept,
      total: 0,
      verified: 0,
      pending: 0,
      pct: 0,
      verifiedFirstNames: [],
      pendingFirstNames: [],
    });
  }

  for (const emp of employees) {
    const entry = map.get(emp.department) || {
      department: emp.department,
      total: 0,
      verified: 0,
      pending: 0,
      pct: 0,
      verifiedFirstNames: [],
      pendingFirstNames: [],
    };
    entry.total += 1;
    const firstName = emp.firstName || (emp.fullName || '').split(' ')[0] || 'Teammate';
    if (emp.verificationStatus === 'Verified') {
      entry.verified += 1;
      entry.verifiedFirstNames.push({ id: emp.id, firstName });
    } else {
      entry.pending += 1;
      entry.pendingFirstNames.push({ id: emp.id, firstName });
    }
    map.set(emp.department, entry);
  }

  const list = Array.from(map.values()).map((d) => ({
    ...d,
    pct: d.total > 0 ? Math.round((d.verified / d.total) * 100) : 0,
  }));

  list.sort((a, b) => {
    if (b.pct !== a.pct) return b.pct - a.pct;
    return b.verified - a.verified;
  });

  return list.map((d, index) => ({
    ...d,
    rank: index + 1,
    rewardUnlocked: d.total > 0 && d.pending === 0,
  }));
}

export const TEAM_REWARD_LABEL = '₹250/person Team Chai & Snacks Treat';

export function buildTeammateNudgeText(deptStat, senderFirstName) {
  const { department, pct, pending } = deptStat;
  if (pending === 0) {
    return `🎉 ${department} just hit 100% on our Nova ₹5L Health Cover check and unlocked our ${TEAM_REWARD_LABEL}! My 1 April cashless e-card is locked.`;
  }
  return `Hey ${department} folks! ${pct}% of our team has locked their ₹5L Nova cashless health card — only ${pending} ${
    pending === 1 ? 'teammate' : 'teammates'
  } left to hit 100% & unlock our ${TEAM_REWARD_LABEL}! Takes 30 secs to check your DOB & family cover. — ${senderFirstName}`;
}

export function buildHrTeamNudgeText(deptStat) {
  const { department, pct, pending } = deptStat;
  if (pending === 0) {
    return `🏆 Shoutout to ${department} for hitting 100% verified on the 1 April Nova Health Cover roster and unlocking the ${TEAM_REWARD_LABEL}!`;
  }
  return `Quick reminder for ${department}: ${pct}% verified (${pending} ${
    pending === 1 ? 'person' : 'people'
  } left) to hit 100% and unlock your ${TEAM_REWARD_LABEL}. Takes 30 seconds before our 1 April roster locks!`;
}
