import { AlertCircle, Loader2, Lock, MessageSquareWarning, RotateCcw } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import AnalysisResultCard from '../components/AnalysisResultCard';
import { SAMPLE_SMS_MESSAGES } from '../data/sampleData';
import type { ActivityRecord, SmsAnalysisResult } from '../types/safety';

interface SmsAnalyzerPageProps {
  onRecordActivity: (record: ActivityRecord) => void;
}

export default function SmsAnalyzerPage({ onRecordActivity }: SmsAnalyzerPageProps) {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SmsAnalysisResult | null>(null);

  const handleLoadSample = (sampleText: string) => {
    setMessage(sampleText);
    setError(null);
    setResult(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 5) {
      setError('Please paste an SMS message of at least 5 characters to analyze.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze/sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not analyze SMS message.');
      }

      const typedResult = data as SmsAnalysisResult;
      setResult(typedResult);

      onRecordActivity({
        id: `sms-${Date.now()}`,
        module: 'sms',
        title: trimmed.length > 52 ? `${trimmed.slice(0, 52)}...` : trimmed,
        summary: typedResult.indicators[0] || typedResult.explanation,
        riskLevel: typedResult.riskLevel,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while analyzing the message.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0D9488]">
          <MessageSquareWarning className="h-4 w-4" aria-hidden="true" />
          <span>Module 01 · Smishing &amp; Text Threat Awareness</span>
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B162C] sm:text-3xl">
          Suspicious SMS Analyzer
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
          Paste any unexpected SMS or messaging alert to screen for urgent payment demands, OTP lures, shortened links, and impersonation cues.
        </p>
      </div>

      {/* Sample Messages Bar */}
      <section aria-label="Sample SMS messages" className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-sm font-semibold text-[#0B162C]">
            Sample Messages for Immediate Testing
          </h2>
          <span className="text-xs text-slate-500">Click any sample to populate the analyzer</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {SAMPLE_SMS_MESSAGES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleLoadSample(sample.message)}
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

      {/* SMS Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
      >
        <div className="space-y-2">
          <label
            htmlFor="sms-input"
            className="block font-display text-sm font-semibold text-[#0B162C]"
          >
            SMS Message Content
          </label>
          <textarea
            id="sms-input"
            rows={6}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Paste the suspicious SMS message here (e.g., bank KYC warning, scholarship fee alert, courier notice)..."
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm leading-relaxed text-[#0B162C] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
          <div className="flex flex-col gap-1 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
              Remove personal OTPs, PINs, or account numbers before pasting.
            </span>
            <span className="tabular-nums">{message.length} / 5,000 characters</span>
          </div>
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
            <span>{loading ? 'Analyzing Message...' : 'Analyze Message'}</span>
          </button>

          {(message || result) && (
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setMessage('');
                setResult(null);
                setError(null);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </form>

      {/* Result State */}
      {loading && (
        <div
          aria-live="polite"
          className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-2"
        >
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#2563EB]" aria-hidden="true" />
          <p className="font-display text-sm font-semibold text-[#0B162C]">
            Scanning patterns and generating safety explanation...
          </p>
          <p className="text-xs text-slate-500">
            Checking links, urgency cues, and credential lures without opening any URLs.
          </p>
        </div>
      )}

      {!loading && result && (
        <AnalysisResultCard
          riskLevel={result.riskLevel}
          indicatorsTitle="Suspicious Indicators Found"
          indicators={result.indicators}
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
