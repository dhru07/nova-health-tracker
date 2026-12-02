import { validateEmployeeRecord } from './validation.js';

const CSV_HEADERS = [
  'Employee_ID',
  'Full_Name',
  'Department',
  'DOB',
  'Gender',
  'Relation',
  'Dependent_Name',
  'Dependent_DOB',
  'Verification_Status',
  'Updated_At',
];

function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function getCleanVerifiedEmployees(employees) {
  return employees.filter(
    (emp) =>
      emp.verificationStatus === 'Verified' &&
      Object.keys(validateEmployeeRecord(emp, employees)).length === 0
  );
}

export function buildNovaRosterRows(employees, { verifiedOnly = true } = {}) {
  const targetEmployees = verifiedOnly ? getCleanVerifiedEmployees(employees) : employees;
  const rows = [];
  for (const emp of targetEmployees) {
    const updatedDisplay = emp.updatedAt ? emp.updatedAt : '';
    rows.push([
      emp.employeeId,
      emp.fullName,
      emp.department,
      emp.dob,
      emp.gender,
      'Self',
      '',
      '',
      emp.verificationStatus,
      updatedDisplay,
    ]);

    if (Array.isArray(emp.dependents)) {
      for (const dep of emp.dependents) {
        rows.push([
          emp.employeeId,
          emp.fullName,
          emp.department,
          emp.dob,
          emp.gender,
          dep.relation,
          dep.name,
          dep.dob,
          emp.verificationStatus,
          updatedDisplay,
        ]);
      }
    }
  }
  return rows;
}

export function generateNovaCsvString(employees, options = { verifiedOnly: true }) {
  const rows = buildNovaRosterRows(employees, options);
  const lines = [
    CSV_HEADERS.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  return lines.join('\r\n');
}

export function downloadNovaCsv(
  employees,
  {
    verifiedOnly = true,
    filename = verifiedOnly
      ? 'nova-acme-tech-clean-roster-2027.csv'
      : 'nova-acme-tech-full-audit-2027.csv',
  } = {}
) {
  const csvContent = generateNovaCsvString(employees, { verifiedOnly });
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return { csvContent, filename };
}
