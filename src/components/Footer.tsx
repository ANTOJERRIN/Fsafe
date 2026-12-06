import { ShieldCheck } from 'lucide-react';
import type { AppPage } from '../types/safety';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const handleNav = (page: AppPage) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-slate-200 bg-[#0B162C] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                <ShieldCheck className="h-4 w-4 text-[#2DD4BF]" aria-hidden="true" />
              </span>
              <span className="font-display text-base font-bold tracking-tight">
                SafeCampus AI
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-300/90 max-w-sm">
              Smart Campus Safety &amp; Digital Awareness Platform built for college students and university communities. Built for demonstration at REVA University&apos;s Campus Developer Summit 2026.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">Safety Modules</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('dashboard')}
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Security Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('sms')}
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Suspicious SMS Analyzer
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('internship')}
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Internship Offer Checker
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('email')}
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Phishing Email Analyzer
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('emergency')}
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Campus Emergency Assistant
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('quiz')}
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Cybersecurity Awareness Quiz
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-sm font-semibold text-white">
              Educational Awareness Notice
            </h3>
            <p className="text-sm leading-relaxed text-slate-300/90">
              SafeCampus AI provides educational pattern analysis and safety checklists. It is not a guaranteed fraud detection engine and never replaces official university security or emergency services (dial 112).
            </p>
            <p className="text-xs text-slate-400">
              Privacy Policy: Never submit real OTPs, passwords, or banking PINs. Quiz progress and activity logs are stored locally in your browser.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>SafeCampus AI · Smart Campus Safety &amp; Digital Awareness Platform</p>
          <p>REVA University Campus Developer Summit 2026 Showcase</p>
        </div>
      </div>
    </footer>
  );
}
