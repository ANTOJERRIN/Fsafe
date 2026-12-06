import { AlertCircle, Briefcase, Loader2, RotateCcw } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import AnalysisResultCard from '../components/AnalysisResultCard';
import { SAMPLE_INTERNSHIP_OFFERS } from '../data/sampleData';
import type {
  ActivityRecord,
  InternshipAnalysisResult,
  InternshipInput,
} from '../types/safety';

interface InternshipCheckerPageProps {
  onRecordActivity: (record: ActivityRecord) => void;
}

const EMPTY_FORM: InternshipInput = {
  companyName: '',
  recruiterName: '',
  role: '',
  stipend: '',
  fee: '',
  email: '',
  websiteLink: '',
  description: '',
};

export default function InternshipCheckerPage({
  onRecordActivity,
}: InternshipCheckerPageProps) {
  const [form, setForm] = useState<InternshipInput>(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<InternshipAnalysisResult | null>(null);

  const updateField = (field: keyof InternshipInput, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError(null);
  };

  const handleLoadSample = (sampleData: InternshipInput) => {
    setForm(sampleData);
    setError(null);
    setResult(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.companyName.trim()) {
      setError('Please enter the company name.');
      return;
    }
    if (!form.role.trim()) {
      setError('Please enter the internship role.');
      return;
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid recruiter email address or leave the email field blank.');
      return;
    }
    if (form.description.trim().length < 10) {
      setError('Please enter an offer description of at least 10 characters.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze/internship', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not analyze internship offer.');
      }

      const typedResult = data as InternshipAnalysisResult;
      setResult(typedResult);

      onRecordActivity({
        id: `int-${Date.now()}`,
        module: 'internship',
        title: `${form.companyName.trim()} — ${form.role.trim()}`,
        summary: typedResult.warningSigns[0] || typedResult.explanation,
        riskLevel: typedResult.riskLevel,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while analyzing the internship offer.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0D9488]">
          <Briefcase className="h-4 w-4" aria-hidden="true" />
          <span>Module 02 · Career &amp; Offer Screening</span>
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B162C] sm:text-3xl">
          Fake Internship Offer Checker
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
          Screen off-campus internship offers for upfront registration fees, consumer email domains, unrealistic stipends, and high-pressure acceptance deadlines.
        </p>
      </div>

      {/* Sample Internship Offers */}
      <section aria-label="Sample internship offers" className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-sm font-semibold text-[#0B162C]">
            Sample Internship Offers for Testing
          </h2>
          <span className="text-xs text-slate-500">Click a preset to fill all form fields</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {SAMPLE_INTERNSHIP_OFFERS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleLoadSample(sample.data)}
              className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5 text-left transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <p className="text-xs font-medium text-[#1D4ED8]">{sample.category}</p>
              <p className="mt-1 font-display text-sm font-semibold text-[#0B162C]">
                {sample.label}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Internship Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="int-company" className="block text-sm font-semibold text-[#0B162C]">
              Company Name <span className="text-red-600">*</span>
            </label>
            <input
              id="int-company"
              type="text"
              value={form.companyName}
              onChange={(e) => updateField('companyName', e.target.value)}
              placeholder="e.g., Northstar Systems Pvt Ltd"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B162C] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="int-recruiter" className="block text-sm font-semibold text-[#0B162C]">
              Recruiter Name
            </label>
            <input
              id="int-recruiter"
              type="text"
              value={form.recruiterName}
              onChange={(e) => updateField('recruiterName', e.target.value)}
              placeholder="e.g., Priya Nair (HR)"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B162C] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="int-role" className="block text-sm font-semibold text-[#0B162C]">
              Internship Role <span className="text-red-600">*</span>
            </label>
            <input
              id="int-role"
              type="text"
              value={form.role}
              onChange={(e) => updateField('role', e.target.value)}
              placeholder="e.g., Software Engineering Intern"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B162C] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="int-stipend" className="block text-sm font-semibold text-[#0B162C]">
              Stipend Offered
            </label>
            <input
              id="int-stipend"
              type="text"
              value={form.stipend}
              onChange={(e) => updateField('stipend', e.target.value)}
              placeholder="e.g., Rs. 20,000 / month or Unpaid"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B162C] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="int-fee" className="block text-sm font-semibold text-[#0B162C]">
              Application or Registration Fee
            </label>
            <input
              id="int-fee"
              type="text"
              value={form.fee}
              onChange={(e) => updateField('fee', e.target.value)}
              placeholder="e.g., None, or Rs. 1,499 deposit"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B162C] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="int-email" className="block text-sm font-semibold text-[#0B162C]">
              Recruiter Email Address
            </label>
            <input
              id="int-email"
              type="email"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="e.g., hiring@company.com"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-[#0B162C] placeholder:font-sans placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="int-link" className="block text-sm font-semibold text-[#0B162C]">
            Website or Application Link
          </label>
          <input
            id="int-link"
            type="text"
            value={form.websiteLink}
            onChange={(e) => updateField('websiteLink', e.target.value)}
            placeholder="e.g., https://www.company.com/careers (never opened automatically)"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-[#0B162C] placeholder:font-sans placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="int-desc" className="block text-sm font-semibold text-[#0B162C]">
            Offer Description &amp; Instructions <span className="text-red-600">*</span>
          </label>
          <textarea
            id="int-desc"
            rows={5}
            value={form.description}
            onChange={(e) => updateField('description', e.target.value)}
            placeholder="Paste the email/WhatsApp offer text, interview process, and requested documents..."
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm leading-relaxed text-[#0B162C] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{loading ? 'Evaluating Offer...' : 'Analyze Internship Offer'}</span>
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setForm(EMPTY_FORM);
              setResult(null);
              setError(null);
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Form</span>
          </button>
        </div>
      </form>

      {loading && (
        <div
          aria-live="polite"
          className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-2"
        >
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#2563EB]" aria-hidden="true" />
          <p className="font-display text-sm font-semibold text-[#0B162C]">
            Evaluating offer details and generating verification checklist...
          </p>
        </div>
      )}

      {!loading && result && (
        <AnalysisResultCard
          riskLevel={result.riskLevel}
          indicatorsTitle="Detected Warning Signs"
          indicators={result.warningSigns}
          explanation={result.explanation}
          verifiedInfo={result.verifiedInfo}
          verificationChecklist={result.verificationChecklist}
          recommendedActions={result.recommendedActions}
          uncertaintyNote={result.uncertaintyNote}
          analysisSource={result.analysisSource}
          fallbackNotice={result.fallbackNotice}
        />
      )}
    </div>
  );
}
