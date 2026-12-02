import React, { useEffect, useState } from 'react';
import { Building2, HeartPulse, Smartphone, LayoutDashboard } from 'lucide-react';
import { POLICY_META, SEED_EMPLOYEES } from './data/seedEmployees';
import EmployeeView from './components/EmployeeView';
import HrDashboard from './components/HrDashboard';

const STORAGE_KEY = 'nova_verify_acme_employees_v1';

function loadInitialEmployees() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage parse error
  }
  return SEED_EMPLOYEES;
}

function deriveFixes(seedEmp, updatedEmp) {
  if (!seedEmp) return [];
  const fixes = [];
  if (seedEmp.dob !== updatedEmp.dob) {
    fixes.push(seedEmp.dob ? 'DOB corrected' : 'DOB added');
  }
  if (seedEmp.fullName !== updatedEmp.fullName) {
    fixes.push('Name spelling updated');
  }
  if (seedEmp.employeeId !== updatedEmp.employeeId) {
    fixes.push('Duplicate ID resolved');
  }
  const oldDeps = seedEmp.dependents?.length || 0;
  const newDeps = updatedEmp.dependents?.length || 0;
  if (newDeps > oldDeps) {
    const addedCount = newDeps - oldDeps;
    fixes.push(addedCount === 1 ? 'Dependent added' : `${addedCount} dependents added`);
  } else if (newDeps < oldDeps) {
    fixes.push('Dependents updated');
  }
  if (fixes.length === 0 && seedEmp.verificationStatus !== 'Verified') {
    fixes.push('Details confirmed');
  }
  return fixes;
}

export default function App() {
  const [viewMode, setViewMode] = useState('employee');
  const [employees, setEmployees] = useState(loadInitialEmployees);
  const [activeEmployeeId, setActiveEmployeeId] = useState('emp-rohan');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
    } catch {
      // ignore storage quota errors
    }
  }, [employees]);

  const pendingCount = employees.filter((e) => e.verificationStatus !== 'Verified').length;

  const handleUpdateEmployee = (empId, patch) => {
    setEmployees((prev) =>
      prev.map((emp) => {
        if (emp.id !== empId) return emp;
        const nextFullName = patch.fullName !== undefined ? patch.fullName : emp.fullName;
        const firstName = (nextFullName || '').trim().split(/\s+/)[0] || emp.firstName;
        return {
          ...emp,
          ...patch,
          firstName,
          // If an already-verified user edits their record, allow re-locking cleanly
          verificationStatus:
            emp.verificationStatus === 'Verified' ? 'Pending' : emp.verificationStatus,
        };
      })
    );
  };

  const handleVerifyEmployee = (empId) => {
    const nowIso = new Date().toISOString();
    setEmployees((prev) =>
      prev.map((emp) => {
        if (emp.id !== empId) return emp;
        const seedEmp = SEED_EMPLOYEES.find((s) => s.id === empId);
        const fixSummary = deriveFixes(seedEmp, emp);
        return {
          ...emp,
          verificationStatus: 'Verified',
          updatedAt: nowIso,
          fixSummary,
        };
      })
    );
  };

  const handleResetDemo = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setEmployees(SEED_EMPLOYEES);
    setActiveEmployeeId('emp-rohan');
  };

  const handleInspectAsEmployee = (empId) => {
    setActiveEmployeeId(empId);
    setViewMode('employee');
  };

  return (
    <div className="min-h-screen bg-[#EEF2F7] text-slate-900">
      {/* Top Global Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-nova-navy text-teal-300 shadow-sm">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold tracking-tight text-slate-900">
                  Nova Benefits
                </span>
                <span className="rounded-md bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-800">
                  Pre-Check
                </span>
              </div>
              <p className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                <Building2 className="h-3 w-3" />
                {POLICY_META.clientLabel}
              </p>
            </div>
          </div>

          {/* Employee View | HR Dashboard Toggle */}
          <div
            className="inline-flex rounded-xl bg-slate-100 p-1"
            role="tablist"
            aria-label="Application view switcher"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'employee'}
              onClick={() => setViewMode('employee')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === 'employee'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5 text-teal-600" />
              Employee View
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'hr'}
              onClick={() => setViewMode('hr')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === 'hr'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-teal-600" />
              HR Dashboard
              {pendingCount > 0 && (
                <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-800 tabular-nums">
                  {pendingCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-3 pt-4 sm:px-6 sm:pt-6">
        {viewMode === 'employee' ? (
          <EmployeeView
            employees={employees}
            activeEmployeeId={activeEmployeeId}
            onSelectEmployee={setActiveEmployeeId}
            onUpdateEmployee={handleUpdateEmployee}
            onVerifyEmployee={handleVerifyEmployee}
          />
        ) : (
          <HrDashboard
            employees={employees}
            onResetDemo={handleResetDemo}
            onInspectAsEmployee={handleInspectAsEmployee}
          />
        )}
      </main>
    </div>
  );
}
