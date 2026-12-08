import {
  AlertTriangle,
  Check,
  Edit3,
  ExternalLink,
  Phone,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { useState } from 'react';
import { DEFAULT_EMERGENCY_CONTACTS, EMERGENCY_PROCEDURES } from '../data/sampleData';
import type { EmergencyContact } from '../types/safety';

interface EmergencyHelpPageProps {
  contacts: EmergencyContact[];
  onSaveContacts: (updated: EmergencyContact[]) => Promise<void>;
  cloudMode: boolean;
  loading: boolean;
}

export default function EmergencyHelpPage({
  contacts,
  onSaveContacts,
  cloudMode,
  loading,
}: EmergencyHelpPageProps) {
  const [editing, setEditing] = useState(false);
  const [draftPhones, setDraftPhones] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    contacts.forEach((c) => {
      initial[c.id] = c.phone;
    });
    return initial;
  });
  const [savedNotice, setSavedNotice] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const persist = async (updated: EmergencyContact[]) => {
    setSaving(true);
    setSavedNotice(false);
    setSaveError('');
    try {
      await onSaveContacts(updated);
      setEditing(false);
      setSavedNotice(true);
    } catch {
      setSaveError('Could not save all numbers. Your edits are still here; retry to finish saving.');
    } finally { setSaving(false); }
  };

  const universityContacts = contacts.filter((c) => c.category === 'university');
  const nationalContacts = contacts.filter((c) => c.category === 'national');

  const handleStartEdit = () => {
    const current: Record<string, string> = {};
    contacts.forEach((c) => {
      current[c.id] = c.phone;
    });
    setDraftPhones(current);
    setEditing(true);
    setSavedNotice(false);
  };

  const handleSave = () => {
    const updated = contacts.map((contact) => {
      if (contact.category !== 'university') return contact;
      const sanitized = (draftPhones[contact.id] ?? '').replace(/[^\d+\-\s()]/g, '').trim();
      return {
        ...contact,
        phone: sanitized,
        isPlaceholder: sanitized.length === 0,
      };
    });
    void persist(updated);
  };

  const handleResetUniversity = () => {
    void persist(DEFAULT_EMERGENCY_CONTACTS);
    const resetMap: Record<string, string> = {};
    DEFAULT_EMERGENCY_CONTACTS.forEach((c) => {
      resetMap[c.id] = c.phone;
    });
    setDraftPhones(resetMap);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0D9488]">
          <PhoneCall className="h-4 w-4" aria-hidden="true" />
          <span>Module 04 · Emergency Directory &amp; Incident Playbooks</span>
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B162C] sm:text-3xl">
          Campus Emergency Information Assistant
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          Quick reference for university contact placeholders, verified national emergency helplines, cybercrime reporting, and step-by-step response checklists.
        </p>
      </div>

      {/* Prominent Safety Disclaimer */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-5 py-4 text-sm text-amber-950"
      >
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-display font-semibold">
            Important Disclaimer: Educational Directory Only
          </p>
          <p className="text-xs leading-relaxed text-amber-900">
            SafeCampus AI does not replace official campus security, police, ambulance, or fire emergency services. In any life-threatening emergency, immediately dial <span className="font-mono font-bold">112</span> or your local emergency response number. University contact slots below use editable placeholders until official REVA University numbers are entered.
          </p>
        </div>
      </div>

      {/* University Contacts (Editable Placeholders) */}
      <section aria-label="University emergency contacts" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B162C]">
              University Contacts (Editable Placeholders)
            </h2>
            <p className="text-xs text-slate-500">
              {cloudMode ? 'Your university numbers are saved privately to your account.' : 'Add verified university numbers to save on this browser.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!editing ? (
              <button
                type="button"
                onClick={handleStartEdit}
                disabled={loading}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B162C] hover:bg-slate-50"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit University Numbers</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{saving ? 'Saving…' : cloudMode ? 'Save to Account' : 'Save Locally'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  disabled={saving}
                  className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleResetUniversity}
                  disabled={saving}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </>
            )}
          </div>
        </div>

        {loading && <p role="status">Waiting for your saved university numbers. If loading fails, reload before editing.</p>}
        {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
        {savedNotice && (
          <div className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-medium text-teal-900">
            {cloudMode ? 'University emergency numbers saved to your account.' : 'University emergency numbers saved on this browser.'}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {universityContacts.map((contact) => {
            const hasNumber = contact.phone.trim().length > 0;
            return (
              <div
                key={contact.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#0B162C]">
                      {contact.label}
                    </h3>
                    <span className="shrink-0 text-xs font-medium text-slate-500">
                      {hasNumber ? 'Custom Number Saved' : 'Editable Placeholder'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">{contact.description}</p>
                </div>

                {editing ? (
                  <div className="space-y-1">
                    <label
                      htmlFor={`phone-${contact.id}`}
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Supply official phone number
                    </label>
                    <input
                      id={`phone-${contact.id}`}
                      type="tel"
                      maxLength={40}
                      value={draftPhones[contact.id] ?? ''}
                      onChange={(e) =>
                        setDraftPhones((prev) => ({
                          ...prev,
                          [contact.id]: e.target.value,
                        }))
                      }
                      placeholder="Enter official REVA University number"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-[#0B162C] placeholder:font-sans placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                  </div>
                ) : hasNumber ? (
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="font-mono text-base font-bold text-[#0B162C] tabular-nums">
                      {contact.phone}
                    </span>
                    <a
                      href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0B162C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#16284C]"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Call Now</span>
                    </a>
                  </div>
                ) : (
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="font-mono text-xs text-slate-500">
                      [Placeholder — Official Number Not Supplied]
                    </span>
                    <button
                      type="button"
                      onClick={handleStartEdit}
                      disabled={loading}
                      className="text-xs font-semibold text-[#1D4ED8] hover:underline"
                    >
                      Add Number
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Verified National Helplines */}
      <section aria-label="National emergency helplines" className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#0B162C]">
            National Emergency &amp; Cybercrime Helplines
          </h2>
          <p className="text-xs text-slate-500">
            Standard public emergency numbers across India. Tap to initiate a call on mobile devices.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {nationalContacts.map((contact) => (
            <div
              key={contact.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
            >
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[#0D9488]">{contact.availability}</p>
                <h3 className="font-display text-base font-bold text-[#0B162C]">
                  {contact.label}
                </h3>
                <p className="text-sm text-slate-600">{contact.description}</p>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="font-mono text-2xl font-bold text-[#0B162C] tabular-nums">
                  {contact.phone}
                </span>
                <a
                  href={`tel:${contact.phone}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Call {contact.phone}</span>
                </a>
              </div>
            </div>
          ))}

          {/* Official Cybercrime Portal Card */}
          <div className="flex flex-col justify-between rounded-xl border border-[#0B162C] bg-[#0B162C] p-5 text-white shadow-xs space-y-4">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#2DD4BF]">Online Cybercrime Reporting</p>
              <h3 className="font-display text-base font-bold">
                National Cybercrime Reporting Portal
              </h3>
              <p className="text-sm text-slate-300">
                File official digital fraud, phishing, harassment, or financial scam complaints directly with law enforcement.
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-white/15 pt-3">
              <span className="font-mono text-xs text-slate-300">cybercrime.gov.in</span>
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E] transition-colors"
              >
                <span>Open Portal</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Step-by-Step Emergency Procedures */}
      <section aria-label="Step-by-step emergency procedures" className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#0B162C]">
            Step-by-Step Emergency Response Procedures
          </h2>
          <p className="text-xs text-slate-500">
            Actionable checklists for common digital and physical campus emergencies.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {EMERGENCY_PROCEDURES.map((proc) => (
            <div
              key={proc.id}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <p className="text-xs font-semibold text-[#1D4ED8]">{proc.urgency}</p>
                  <h3 className="mt-1 font-display text-base font-bold text-[#0B162C]">
                    {proc.title}
                  </h3>
                </div>
                <ShieldAlert className="h-5 w-5 shrink-0 text-[#0B162C]" aria-hidden="true" />
              </div>

              <ol className="space-y-2.5">
                {proc.steps.map((step, index) => (
                  <li key={index} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <span className="mt-0.5 font-mono text-xs font-semibold text-[#2563EB] tabular-nums">
                      0{index + 1}.
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
