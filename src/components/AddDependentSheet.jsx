import React, { useState } from 'react';
import { X, UserPlus, Calendar, Shield } from 'lucide-react';
import { validateDependent } from '../utils/validation';

const RELATIONS = [
  { value: 'Spouse', label: 'Spouse', hint: 'Age 18–75' },
  { value: 'Child', label: 'Child', hint: 'Age 0–25' },
  { value: 'Parent', label: 'Parent', hint: 'Age 35–95' },
];

export default function AddDependentSheet({ isOpen, onClose, onAdd, defaultRelation = 'Spouse' }) {
  const [relation, setRelation] = useState(defaultRelation);
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [errors, setErrors] = useState({});

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateDependent({ relation, name, dob });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onAdd({
      id: `dep-${Date.now()}`,
      relation,
      name: name.trim(),
      dob: dob.trim(),
    });
    setName('');
    setDob('');
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Add family member"
    >
      <div className="w-full max-w-[420px] rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <UserPlus className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Add Family Member</h3>
              <p className="text-xs text-slate-500">Covered under your ₹5L cashless policy</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Relation selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">Relationship</label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {RELATIONS.map((rel) => {
                const active = relation === rel.value;
                return (
                  <button
                    key={rel.value}
                    type="button"
                    onClick={() => {
                      setRelation(rel.value);
                      setErrors((prev) => ({ ...prev, dob: undefined }));
                    }}
                    className={`rounded-xl border px-3 py-2 text-left transition ${
                      active
                        ? 'border-teal-600 bg-teal-50 text-teal-900 ring-1 ring-teal-600'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-bold">{rel.label}</p>
                    <p className="text-[10px] text-slate-500">{rel.hint}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dependent Name */}
          <div>
            <label htmlFor="dep-name" className="block text-xs font-semibold text-slate-700">
              Full Legal Name (as per Aadhaar)
            </label>
            <input
              id="dep-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder={
                relation === 'Spouse'
                  ? 'e.g. Karthik Nair'
                  : relation === 'Child'
                  ? 'e.g. Anvi Nair'
                  : 'e.g. Rajeshwari Nair'
              }
              className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none transition ${
                errors.name
                  ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500'
                  : 'border-slate-200 bg-slate-50/60 focus:border-teal-600 focus:bg-white'
              }`}
            />
            {errors.name && <p className="mt-1 text-xs font-medium text-rose-600">{errors.name}</p>}
          </div>

          {/* Dependent DOB */}
          <div>
            <label htmlFor="dep-dob" className="block text-xs font-semibold text-slate-700">
              Date of Birth
            </label>
            <div className="relative mt-1.5">
              <input
                id="dep-dob"
                type="date"
                max={new Date().toISOString().split('T')[0]}
                value={dob}
                onChange={(e) => {
                  setDob(e.target.value);
                  if (errors.dob) setErrors((prev) => ({ ...prev, dob: undefined }));
                }}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-medium text-slate-900 tabular-nums outline-none transition ${
                  errors.dob
                    ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500'
                    : 'border-slate-200 bg-slate-50/60 focus:border-teal-600 focus:bg-white'
                }`}
              />
              <Calendar className="pointer-events-none right-3 top-3 hidden h-4 w-4 text-slate-400" />
            </div>
            {errors.dob && <p className="mt-1 text-xs font-medium text-rose-600">{errors.dob}</p>}
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
            <Shield className="h-3.5 w-3.5 shrink-0 text-teal-600" />
            <span>No medical history or health declaration needed — instant cashless cover.</span>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-slate-900 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.99]"
          >
            Add {relation} to E-Card
          </button>
        </form>
      </div>
    </div>
  );
}
