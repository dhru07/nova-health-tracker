import assert from 'node:assert/strict';
import { SEED_EMPLOYEES } from '../src/data/seedEmployees.js';
import { validateEmployeeRecord } from '../src/utils/validation.js';
import { getCleanVerifiedEmployees, generateNovaCsvString } from '../src/utils/csvExport.js';

assert.ok(SEED_EMPLOYEES.length >= 15, 'Expected at least 15 seeded employees');

const initialClean = getCleanVerifiedEmployees(SEED_EMPLOYEES);
for (const emp of initialClean) {
  const errs = validateEmployeeRecord(emp, SEED_EMPLOYEES);
  assert.equal(Object.keys(errs).length, 0, `Clean employee ${emp.employeeId} has errors`);
}

// Simulate fixing Rohan Mehta's invalid DOB (1994-02-30 -> 1994-02-28)
const updated = SEED_EMPLOYEES.map((e) =>
  e.id === 'emp-rohan'
    ? { ...e, dob: '1994-02-28', verificationStatus: 'Verified', updatedAt: '2026-12-02T12:45:00.000Z' }
    : e
);

const cleanCsv = generateNovaCsvString(updated, { verifiedOnly: true });
const lines = cleanCsv.split('\r\n');
assert.equal(
  lines[0],
  'Employee_ID,Full_Name,Department,DOB,Gender,Relation,Dependent_Name,Dependent_DOB,Verification_Status,Updated_At'
);
assert.ok(cleanCsv.includes('ACME-1001,Rohan Mehta,Engineering,1994-02-28'), 'Rohan fix missing from clean CSV');
assert.ok(!cleanCsv.includes('2028-04-01'), 'Unfixed future DOB leaked into clean CSV');
assert.ok(!cleanCsv.includes('ACME-1042'), 'Duplicate ID leaked into clean CSV');

console.log(
  `Verified ${SEED_EMPLOYEES.length} seeded employees; clean export produced ${lines.length - 1} validated life rows with 0 errors.`
);
