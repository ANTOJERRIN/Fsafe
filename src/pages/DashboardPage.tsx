import {
  Award,
  Briefcase,
  Info,
  MailWarning,
  MessageSquareWarning,
  PhoneCall,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { ActivityRecord, AppPage, QuizAttempt, RiskLevel } from '../types/safety';

interface DashboardPageProps {
  activities: ActivityRecord[];
  quizAttempts: QuizAttempt[];
  onNavigate: (page: AppPage) => void;
  onClearHistory: () => void;
  onRestoreDemo: () => void;
  cloudMode: boolean;
}

function RiskLabel({ level }: { level: RiskLevel }) {
  if (level === 'High') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
        High Risk
      </span>
    );
  }
  if (level === 'Medium') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
        Medium Risk
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
      Low Risk
    </span>
  );
}

function formatModuleName(mod: ActivityRecord['module']) {
  switch (mod) {
    case 'sms':
      return 'SMS Analyzer';
    case 'internship':
      return 'Internship Checker';
    case 'email':
      return 'Email Analyzer';
  }
}

export default function DashboardPage({
  activities,
  quizAttempts,
  onNavigate,
  onClearHistory,
  onRestoreDemo,
  cloudMode,
}: DashboardPageProps) {
  const hasDemoActivities = activities.some((a) => a.isDemo);
  const hasDemoQuiz = quizAttempts.some((q) => q.isDemo);
  const showingDemoData = hasDemoActivities || hasDemoQuiz;

  const totalChecks = activities.length;
  const smsCount = activities.filter((a) => a.module === 'sms').length;
  const internshipCount = activities.filter((a) => a.module === 'internship').length;
  const emailCount = activities.filter((a) => a.module === 'email').length;
  const latestQuiz = quizAttempts[0] ?? null;

  const kpis = [
    { label: 'Total Safety Checks', value: String(totalChecks), sub: showingDemoData ? 'Includes demo data' : cloudMode ? 'Saved to account' : 'Saved locally' },
    { label: 'SMS Analyses', value: String(smsCount), sub: 'Text & link scans' },
    { label: 'Internship Analyses', value: String(internshipCount), sub: 'Offer evaluations' },
    { label: 'Email Analyses', value: String(emailCount), sub: 'Phishing inspections' },
    {
      label: 'Latest Quiz Score',
      value: latestQuiz ? `${latestQuiz.percentage}%` : '—',
      sub: latestQuiz ? `${latestQuiz.score}/${latestQuiz.total} · ${latestQuiz.category}` : 'No attempts yet',
    },
  ];

  const quickModules: Array<{
    id: AppPage;
    title: string;
    subtitle: string;
    icon: typeof MessageSquareWarning;
  }> = [
    { id: 'sms', title: 'SMS Analyzer', subtitle: 'Check suspicious texts', icon: MessageSquareWarning },
    { id: 'internship', title: 'Internship Checker', subtitle: 'Verify job offers', icon: Briefcase },
    { id: 'email', title: 'Email Analyzer', subtitle: 'Inspect email phishing', icon: MailWarning },
    { id: 'emergency', title: 'Emergency Help', subtitle: 'Helplines & protocols', icon: PhoneCall },
    { id: 'quiz', title: 'Safety Quiz', subtitle: 'Test your awareness', icon: Award },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#0D9488]">
            SafeCampus AI Workspace
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B162C] sm:text-3xl">
            Campus Safety Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Track your digital safety checks, launch any analyzer module, and review cybersecurity quiz progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {activities.length > 0 || quizAttempts.length > 0 ? (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showingDemoData ? 'Clear Demo Data' : 'Clear Activity'}</span>
            </button>
          ) : !cloudMode ? (
            <button
              type="button"
              onClick={onRestoreDemo}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Load Demo Data</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Transparent Demo Data Notice */}
      {showingDemoData && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-xl border border-blue-200 bg-[#EFF6FF] px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
            <p className="text-sm text-[#0B162C]">
              <span className="font-semibold">Demo Data Active:</span> Sample records are displayed below so you can explore the dashboard immediately. As soon as you run your first check or quiz, demo items are replaced with your real activity.
            </p>
          </div>
          <button
            type="button"
            onClick={onClearHistory}
            className="shrink-0 text-xs font-semibold text-[#1D4ED8] hover:underline text-left sm:text-right"
          >
            Dismiss Demo Data
          </button>
        </div>
      )}

      {/* KPI Summary Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
            <p className="mt-2 font-display text-3xl font-bold text-[#0B162C] tabular-nums">
              {kpi.value}
            </p>
            <p className="mt-1 text-xs text-slate-500 truncate">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Quick Access to All Five Modules */}
      <section aria-label="Quick module access" className="space-y-4">
        <h2 className="font-display text-lg font-bold text-[#0B162C]">
          Quick Access to Safety Modules
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  onNavigate(mod.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-xs transition-colors hover:border-[#2563EB] hover:bg-[#F8FBFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-[#0B162C] truncate">
                    {mod.title}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{mod.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Activity & Quiz History */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Safety Checks */}
        <section className="rounded-xl border border-slate-200 bg-white shadow-xs lg:col-span-7 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="font-display text-base font-bold text-[#0B162C]">
              Recent Safety Activity
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {activities.length} {activities.length === 1 ? 'record' : 'records'}
            </span>
          </div>

          {activities.length === 0 ? (
            <div className="px-6 py-12 text-center space-y-3">
              <p className="font-display text-sm font-semibold text-[#0B162C]">
                No safety checks recorded yet
              </p>
              <p className="mx-auto max-w-sm text-sm text-slate-500">
                Analyze an SMS message, internship offer, or suspicious email to see your history here.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('sms')}
                  className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  Run First SMS Check
                </button>
                {!cloudMode && <button
                  type="button"
                  onClick={onRestoreDemo}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Load Demo Data
                </button>}
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {activities.slice(0, 8).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-2 px-6 py-4 hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-[#1D4ED8]">
                        {formatModuleName(item.module)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {new Date(item.timestamp).toLocaleDateString()}
                      </span>
                      {item.isDemo && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-slate-600">Demo Data</span>
                        </>
                      )}
                    </div>
                    <p className="font-display text-sm font-semibold text-[#0B162C] truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-600 line-clamp-1">{item.summary}</p>
                  </div>
                  <div className="shrink-0">
                    <RiskLabel level={item.riskLevel} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Quiz Attempts Summary */}
        <section className="rounded-xl border border-slate-200 bg-white shadow-xs lg:col-span-5 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="font-display text-base font-bold text-[#0B162C]">
              Recent Quiz Attempts
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="text-xs font-semibold text-[#1D4ED8] hover:underline"
            >
              Take New Quiz
            </button>
          </div>

          {quizAttempts.length === 0 ? (
            <div className="px-6 py-12 text-center space-y-3">
              <p className="font-display text-sm font-semibold text-[#0B162C]">
                No quiz attempts saved
              </p>
              <p className="text-sm text-slate-500">
                Test your awareness in phishing, password safety, and internship fraud.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="rounded-lg bg-[#0B162C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#16284C]"
              >
                Start Safety Quiz
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {quizAttempts.slice(0, 6).map((attempt) => (
                <div
                  key={attempt.id}
                  className="flex items-center justify-between px-6 py-4"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="font-display text-sm font-semibold text-[#0B162C] truncate">
                      {attempt.category}
                    </p>
                    <p className="text-xs text-slate-500">
                      {attempt.difficulty}
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">
                        {new Date(attempt.timestamp).toLocaleDateString()}
                      </span>
                      {attempt.isDemo && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>Demo Data</span>
                        </>
                      )}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-bold text-[#0B162C] tabular-nums">
                      {attempt.percentage}%
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {attempt.score}/{attempt.total} correct
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
