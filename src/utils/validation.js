const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseValidIsoDate(dateStr) {
  if (!dateStr || !ISO_DATE_RE.test(dateStr)) return null;
  const [year, month, day] = dateStr.split('-').map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return dt;
}

export function calculateAge(dateStr, referenceDate = new Date()) {
  const dob = parseValidIsoDate(dateStr);
  if (!dob) return null;
  const refYear = referenceDate.getUTCFullYear();
  const refMonth = referenceDate.getUTCMonth();
  const refDay = referenceDate.getUTCDate();
  let age = refYear - dob.getUTCFullYear();
  const monthDiff = refMonth - dob.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && refDay < dob.getUTCDate())) {
    age -= 1;
  }
  return age;
}

export function formatDisplayDate(dateStr) {
  const dt = parseValidIsoDate(dateStr);
  if (!dt) return dateStr ? `${dateStr} (Check)` : 'Missing DOB';
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function validateEmployeeName(name) {
  const trimmed = (name || '').trim();
  if (!trimmed) return 'Full name is required as per PAN / Aadhaar.';
  if (trimmed.length < 3) return 'Enter your full legal name.';
  if (!/^[a-zA-Z\s.'-]+$/.test(trimmed)) {
    return 'Name should only contain letters, spaces, dots, or hyphens.';
  }
  return '';
}

export function validateEmployeeDob(dobStr) {
  if (!dobStr || !dobStr.trim()) {
    return 'Date of birth is required for your cashless E-Card.';
  }
  const dt = parseValidIsoDate(dobStr.trim());
  if (!dt) {
    return 'Invalid calendar date (use YYYY-MM-DD, e.g. 1994-02-28).';
  }
  const today = new Date();
  if (dt.getTime() > today.getTime()) {
    return 'Date of birth cannot be in the future.';
  }
  const age = calculateAge(dobStr.trim(), today);
  if (age === null || age < 18 || age > 75) {
    return 'Employee age must be between 18 and 75 years.';
  }
  return '';
}

export function validateEmployeeId(employeeId, currentId, allEmployees) {
  const trimmed = (employeeId || '').trim().toUpperCase();
  if (!trimmed) return 'Employee ID is required.';
  if (!/^[A-Z0-9-]+$/.test(trimmed)) return 'Use letters, numbers, or hyphens only.';
  const duplicate = allEmployees.some(
    (emp) =>
      emp.id !== currentId &&
      (emp.employeeId || '').trim().toUpperCase() === trimmed
  );
  if (duplicate) {
    return `Duplicate ID (${trimmed}) found in roster. Update to a unique ID.`;
  }
  return '';
}

export function validateDependent({ relation, name, dob }) {
  const errors = {};
  const cleanName = (name || '').trim();
  if (!cleanName || cleanName.length < 2) {
    errors.name = 'Enter dependent’s full name.';
  } else if (!/^[a-zA-Z\s.'-]+$/.test(cleanName)) {
    errors.name = 'Use letters and spaces only.';
  }

  if (!dob || !dob.trim()) {
    errors.dob = 'Dependent DOB is required.';
  } else {
    const dt = parseValidIsoDate(dob.trim());
    const today = new Date();
    if (!dt) {
      errors.dob = 'Invalid calendar date (YYYY-MM-DD).';
    } else if (dt.getTime() > today.getTime()) {
      errors.dob = 'DOB cannot be in the future.';
    } else {
      const age = calculateAge(dob.trim(), today);
      if (relation === 'Spouse' && (age < 18 || age > 75)) {
        errors.dob = 'Spouse age must be between 18 and 75 years.';
      } else if (relation === 'Child' && (age < 0 || age > 25)) {
        errors.dob = 'Child age must be between 0 and 25 years.';
      } else if (relation === 'Parent' && (age < 35 || age > 95)) {
        errors.dob = 'Parent age must be between 35 and 95 years.';
      }
    }
  }

  return errors;
}

export function validateEmployeeRecord(employee, allEmployees) {
  const errors = {};
  const nameErr = validateEmployeeName(employee.fullName);
  if (nameErr) errors.fullName = nameErr;

  const dobErr = validateEmployeeDob(employee.dob);
  if (dobErr) errors.dob = dobErr;

  const idErr = validateEmployeeId(employee.employeeId, employee.id, allEmployees);
  if (idErr) errors.employeeId = idErr;

  if (!employee.gender) {
    errors.gender = 'Select gender for insurer records.';
  }

  return errors;
}

export function suggestUniqueEmployeeId(allEmployees) {
  const used = new Set(
    allEmployees.map((e) => (e.employeeId || '').trim().toUpperCase())
  );
  let num = 1019;
  while (used.has(`ACME-${num}`)) {
    num += 1;
  }
  return `ACME-${num}`;
}
