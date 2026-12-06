import {
  ArrowRight,
  Award,
  Briefcase,
  MailWarning,
  MessageSquareWarning,
  PhoneCall,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import type { AppPage } from '../types/safety';

interface LandingPageProps {
  onNavigate: (page: AppPage) => void;
}

const MODULES: Array<{
  id: AppPage;
  index: string;
  title: string;
  description: string;
  actionLabel: string;
  icon: typeof MessageSquareWarning;
  featured?: boolean;
}> = [
  {
    id: 'sms',
    index: '01',
    title: 'Suspicious SMS Analyzer',
    description:
      'Inspect unexpected text messages for smishing links, urgent OTP prompts, fake KYC blocks, and payment lures with plain-language risk explanations.',
    actionLabel: 'Analyze SMS',
    icon: MessageSquareWarning,
    featured: true,
  },
  {
    id: 'internship',
    index: '02',
    title: 'Fake Internship Offer Checker',
    description:
      'Evaluate off-campus internship offers for upfront registration fees, consumer email spoofing, and pressure tactics, with a step-by-step verification checklist.',
    actionLabel: 'Check Offer',
    icon: Briefcase,
  },
  {
    id: 'email',
    index: '03',
    title: 'Phishing Email Analyzer',
    description:
      'Safely inspect sender domains, urgent account lockout claims, and embedded URLs syntactically—without ever opening risky links.',
    actionLabel: 'Scan Email',
    icon: MailWarning,
  },
  {
    id: 'emergency',
    index: '04',
    title: 'Campus Emergency Assistant',
    description:
      'Access campus security placeholders, national emergency helplines (112, 1930, 181), and structured incident response procedures.',
    actionLabel: 'View Contacts',
    icon: PhoneCall,
  },
  {
    id: 'quiz',
    index: '05',
    title: 'Cybersecurity Awareness Quiz',
    description:
      'Practice real-world campus safety scenarios across 6 categories and 3 difficulty levels with instant explanations and local score tracking.',
    actionLabel: 'Start Quiz',
    icon: Award,
  },
];

const EDUCATIONAL_HIGHLIGHTS = [
  {
    metric: '5 Modules',
    label: 'SMS, Internship, Email, Emergency & Quiz tools unified in one workspace',
  },
  {
    metric: '1930',
    label: 'National Cybercrime Financial Fraud Helpline for rapid scam reporting',
  },
  {
    metric: 'Zero Keys Stored',
    label: 'Educational assessment only — never enter real OTPs, passwords, or PINs',
  },
  {
    metric: '6 Domains',
    label: 'Interactive awareness quizzes covering phishing, UPI scams & career safety',
  },
];

export default function LandingPage({ onNavigate }: LandingPageProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [labImgError, setLabImgError] = useState(false);

  const navigateTo = (page: AppPage) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-[#F5F8FD]">
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-semibold tracking-wide text-[#0D9488]">
                SafeCampus AI · University Digital Safety Platform
              </p>
              <h1
                className="mt-3 font-display font-extrabold tracking-tight text-[#0B162C]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                  lineHeight: 1.08,
                  textWrap: 'balance',
                }}
              >
                Stay Alert. Stay Secure. Stay Safe.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                An AI-assisted cybersecurity awareness toolkit built for college students and university communities. Screen suspicious SMS messages, verify internship offers, spot phishing emails, and reach emergency protocols in seconds.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigateTo('dashboard')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('sms')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#0B162C] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  Try SMS Analyzer
                </button>
              </div>

              <p className="mt-6 text-xs leading-relaxed text-slate-500">
                Educational awareness toolkit — assists students in spotting common risk indicators and does not guarantee fraud detection or replace official emergency responders.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 w-full overflow-hidden rounded-xl border border-slate-200 bg-[#0B162C] sm:h-96 lg:h-full lg:min-h-[380px]">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/hero_campus_security_1796456133636.jpg"
                    alt="University students walking across a modern campus plaza with laptops"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B162C] via-[#13294B] to-[#0D9488]/40 p-8 text-center text-white">
                    <ShieldCheck className="h-12 w-12 text-[#2DD4BF]" aria-hidden="true" />
                    <p className="mt-3 font-display text-lg font-semibold">
                      Campus Digital Safety Platform
                    </p>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B162C]/85 via-[#0B162C]/35 to-transparent p-6">
                  <p className="text-xs font-medium text-teal-200">
                    Built for Campus Developer Summit 2026
                  </p>
                  <p className="mt-1 font-display text-sm font-semibold text-white">
                    Rule-based threat heuristics paired with explainable AI guidance
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column Educational Highlights Strip below hero split */}
          <div className="mt-12 grid gap-6 border-t border-slate-200 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {EDUCATIONAL_HIGHLIGHTS.map((item) => (
              <div key={item.metric} className="space-y-1">
                <p className="font-display text-2xl font-bold text-[#0B162C] tabular-nums">
                  {item.metric}
                </p>
                <p className="text-sm leading-snug text-slate-600">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Five Core Modules Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#2563EB]">
            Safety Toolkit Modules
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0B162C] sm:text-3xl">
            Five practical tools designed for everyday student decisions
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Select any module below to test sample scenarios or evaluate a real message, internship offer, or email safely.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.id}
                className={`flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-colors hover:border-[#2563EB]/50 ${
                  mod.featured ? 'md:col-span-2 lg:col-span-1' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#2563EB] tabular-nums">
                      {mod.index}.
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#0B162C]">
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {mod.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => navigateTo(mod.id)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B162C] transition-colors"
                  >
                    <span>{mod.actionLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* Dashboard Quick Launch Card */}
          <div className="flex flex-col justify-between rounded-xl border border-[#0B162C] bg-[#0B162C] p-6 text-white shadow-xs">
            <div>
              <p className="font-mono text-xs font-semibold text-[#2DD4BF] tabular-nums">
                06.
              </p>
              <h3 className="mt-4 font-display text-lg font-bold">
                Central Safety Dashboard
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Review your recent SMS, internship, and email checks, inspect risk trends, and track your cybersecurity quiz scores locally.
              </p>
            </div>
            <div className="mt-6 border-t border-white/15 pt-4">
              <button
                type="button"
                onClick={() => navigateTo('dashboard')}
                className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#2DD4BF] hover:text-white transition-colors"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent AI & Campus Awareness Section */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="relative h-64 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:h-80 lg:h-full">
                {!labImgError ? (
                  <img
                    src="/src/assets/images/campus_cyber_lab_1796456133574.jpg"
                    alt="University students collaborating on laptops in a campus innovation hub"
                    referrerPolicy="no-referrer"
                    onError={() => setLabImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#EFF6FF] p-8 text-[#0B162C]">
                    <ShieldCheck className="h-12 w-12 text-[#2563EB]" aria-hidden="true" />
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-center space-y-5 lg:col-span-7">
              <p className="text-xs font-semibold tracking-wide text-[#0D9488]">
                Responsible AI Architecture
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B162C] sm:text-3xl">
                Transparent explanations instead of black-box verdicts
              </h2>
              <p className="text-base leading-relaxed text-slate-600">
                Scammers target students through urgent KYC text messages, paid fake internships, and lookalike university login pages. SafeCampus AI pairs deterministic rule-based inspection with Gemini AI reasoning so you always learn <em>why</em> an alert was raised.
              </p>

              <div className="grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-[#0B162C]">
                    Honest Uncertainty
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Every report separates detected warning signs from independently verified facts and never claims absolute certainty.
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-[#0B162C]">
                    Privacy-First Design
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Submitted links are never opened or fetched, and real passwords, OTPs, or banking credentials are never requested or stored.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
