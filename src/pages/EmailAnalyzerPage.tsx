import { AlertCircle, Loader2, Lock, MailWarning, RotateCcw } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import AnalysisResultCard from '../components/AnalysisResultCard';
import { SAMPLE_EMAILS } from '../data/sampleData';
import type {
  ActivityRecord,
  EmailAnalysisResult,
  EmailInput,
} from '../types/safety';

interface EmailAnalyzerPageProps {
  onRecordActivity: (record: ActivityRecord) => void;
}

const EMPTY_EMAIL: EmailInput = {
  senderEmail: '',
  subject: '',
  content: '',
  links: '',
};

export default function EmailAnalyzerPage({ onRecordActivity }: EmailAnalyzerPageProps) {
  const [form, setForm] = useState<EmailInput>(EMPTY_EMAIL);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EmailAnalysisResult | null>(null);

  const updateField = (field: keyof EmailInput, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError(null);
  };

  const handleLoadSample = (sample: EmailInput) => {
    setForm(sample);
    setError(null);
    setResult(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.senderEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.senderEmail.trim())) {
      setError('Please enter a valid sender email address (e.g., sender@example.com).');
      return;
    }
    if (!form.subject.trim()) {
      setError('Please enter the email subject line.');
      return;
    }
    if (form.content.trim().length < 10) {
      setError('Please paste the email body content (at least 10 characters).');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not analyze email.');
      }

      const typedResult = data as EmailAnalysisResult;
      setResult(typedResult);

      onRecordActivity({
        id: `email-${Date.now()}`,
        module: 'email',
        title: form.subject.trim(),
        summary: `From ${form.senderEmail.trim()} — ${typedResult.suspiciousPatterns[0] || typedResult.explanation}`,
        riskLevel: typedResult.riskLevel,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while analyzing the email.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0D9488]">
          <MailWarning className="h-4 w-4" aria-hidden="true" />
          <span>Module 03 · Email Header &amp; URL Inspection</span>
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B162C] sm:text-3xl">
          Phishing Email Analyzer
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
          Inspect suspicious emails for sender spoofing, fake login prompts, threatening deadlines, and deceptive URLs without clicking or loading external links.
        </p>
      </div>

      {/* Sample Emails */}
      <section aria-label="Sample emails" className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-sm font-semibold text-[#0B162C]">
            Sample Emails for Testing
          </h2>
          <span className="text-xs text-slate-500">Click a preset to test phishing detection</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {SAMPLE_EMAILS.map((sample) => (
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

      {/* Email Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="email-sender" className="block text-sm font-semibold text-[#0B162C]">
              Sender Email Address <span className="text-red-600">*</span>
            </label>
            <input
              id="email-sender"
              type="email"
              value={form.senderEmail}
              onChange={(e) => updateField('senderEmail', e.target.value)}
              placeholder="e.g., it-support@campus-verify.xyz"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-[#0B162C] placeholder:font-sans placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="email-subject" className="block text-sm font-semibold text-[#0B162C]">
              Email Subject <span className="text-red-600">*</span>
            </label>
            <input
              id="email-subject"
              type="text"
              value={form.subject}
              onChange={(e) => updateField('subject', e.target.value)}
              placeholder="e.g., Urgent: Verify your student portal password"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B162C] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email-links" className="block text-sm font-semibold text-[#0B162C]">
            Links Included in Email (Optional)
          </label>
          <input
            id="email-links"
            type="text"
            value={form.links}
            onChange={(e) => updateField('links', e.target.value)}
            placeholder="Paste URLs from the email separated by spaces or commas"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-[#0B162C] placeholder:font-sans placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email-content" className="block text-sm font-semibold text-[#0B162C]">
            Email Body Content <span className="text-red-600">*</span>
          </label>
          <textarea
            id="email-content"
            rows={6}
            value={form.content}
            onChange={(e) => updateField('content', e.target.value)}
            placeholder="Paste the full email text here..."
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm leading-relaxed text-[#0B162C] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
          <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Lock className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
            Safe inspection: submitted links are analyzed syntactically only and are never opened or sent.
          </p>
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
            <span>{loading ? 'Scanning Email...' : 'Analyze Email'}</span>
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setForm(EMPTY_EMAIL);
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
            Inspecting sender domain, urgency cues, and link syntax...
          </p>
        </div>
      )}

      {!loading && result && (
        <AnalysisResultCard
          riskLevel={result.riskLevel}
          indicatorsTitle="Suspicious Patterns Identified"
          indicators={result.suspiciousPatterns}
          explanation={result.explanation}
          recommendedActions={result.recommendedActions}
          uncertaintyNote={result.uncertaintyNote}
          analysisSource={result.analysisSource}
          fallbackNotice={result.fallbackNotice}
        />
      )}
    </div>
  );
}
