import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Info,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { AnalysisSource, RiskLevel } from '../types/safety';

interface AnalysisResultCardProps {
  riskLevel: RiskLevel;
  indicatorsTitle: string;
  indicators: string[];
  explanation: string;
  recommendedActions: string[];
  uncertaintyNote: string;
  analysisSource: AnalysisSource;
  fallbackNotice?: string;
  verifiedInfo?: string[];
  verificationChecklist?: string[];
}

function getRiskStyles(riskLevel: RiskLevel) {
  switch (riskLevel) {
    case 'High':
      return {
        container: 'border-red-200 bg-red-50/70',
        text: 'text-red-900',
        label: 'High Risk Indicators Detected',
        icon: <AlertOctagon className="h-5 w-5 text-red-700 shrink-0" aria-hidden="true" />,
      };
    case 'Medium':
      return {
        container: 'border-amber-200 bg-amber-50/70',
        text: 'text-amber-900',
        label: 'Moderate Risk Indicators Detected',
        icon: <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0" aria-hidden="true" />,
      };
    case 'Low':
    default:
      return {
        container: 'border-teal-200 bg-teal-50/70',
        text: 'text-teal-900',
        label: 'Low Risk Indicators Observed',
        icon: <ShieldCheck className="h-5 w-5 text-teal-700 shrink-0" aria-hidden="true" />,
      };
  }
}

export default function AnalysisResultCard({
  riskLevel,
  indicatorsTitle,
  indicators,
  explanation,
  recommendedActions,
  uncertaintyNote,
  analysisSource,
  fallbackNotice,
  verifiedInfo,
  verificationChecklist,
}: AnalysisResultCardProps) {
  const risk = getRiskStyles(riskLevel);

  return (
    <section
      aria-label="Safety analysis report"
      className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden"
    >
      {/* Risk Summary Header */}
      <div className={`flex flex-col gap-3 border-b px-6 py-5 sm:flex-row sm:items-center sm:justify-between ${risk.container}`}>
        <div className="flex items-center gap-3">
          {risk.icon}
          <div>
            <p className="text-xs font-medium text-slate-600">Preliminary Risk Assessment</p>
            <h3 className={`font-display text-lg font-bold ${risk.text}`}>{risk.label}</h3>
          </div>
        </div>
        <div className="text-xs font-medium text-slate-600">
          {analysisSource === 'ai-assisted'
            ? 'Method: Gemini AI + Rule-Based Analysis'
            : 'Method: Rule-Based Pattern Analysis'}
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {fallbackNotice && (
          <div className="flex items-start gap-2.5 bg-slate-50 px-6 py-3.5 text-xs text-slate-700">
            <Info className="mt-0.5 h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
            <p>{fallbackNotice}</p>
          </div>
        )}

        {/* Explanation */}
        <div className="px-6 py-5 space-y-2">
          <h4 className="font-display text-sm font-semibold text-[#0B162C]">
            Why This Assessment Was Generated
          </h4>
          <p className="text-sm leading-relaxed text-slate-700">{explanation}</p>
        </div>

        {/* Indicators / Warning Signs */}
        <div className="px-6 py-5 space-y-3">
          <h4 className="font-display text-sm font-semibold text-[#0B162C]">
            {indicatorsTitle}
          </h4>
          <ul className="space-y-2">
            {indicators.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                <ShieldAlert
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    riskLevel === 'Low' ? 'text-teal-700' : riskLevel === 'Medium' ? 'text-amber-700' : 'text-red-700'
                  }`}
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Verified Info Separation (for Internship Checker) */}
        {verifiedInfo && verifiedInfo.length > 0 && (
          <div className="bg-slate-50/70 px-6 py-5 space-y-3">
            <h4 className="font-display text-sm font-semibold text-[#0B162C]">
              Independently Verified Information vs. Unverified Claims
            </h4>
            <ul className="space-y-2">
              {verifiedInfo.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Verification Checklist (optional) */}
        {verificationChecklist && verificationChecklist.length > 0 && (
          <div className="px-6 py-5 space-y-3">
            <h4 className="font-display text-sm font-semibold text-[#0B162C]">
              Student Verification Checklist
            </h4>
            <ul className="space-y-2">
              {verificationChecklist.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <span className="mt-0.5 font-mono text-xs font-semibold text-[#2563EB] tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Recommended Actions */}
        <div className="px-6 py-5 space-y-3">
          <h4 className="font-display text-sm font-semibold text-[#0B162C]">
            Recommended Safety Actions
          </h4>
          <ul className="space-y-2">
            {recommendedActions.map((action, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" aria-hidden="true" />
                <span>{action}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Uncertainty Disclaimer */}
        <div className="bg-[#F4F8FF] px-6 py-4">
          <p className="text-xs leading-relaxed text-slate-600">{uncertaintyNote}</p>
        </div>
      </div>
    </section>
  );
}
