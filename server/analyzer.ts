import { GoogleGenAI, Type } from '@google/genai';
import type {
  EmailAnalysisResult,
  EmailInput,
  InternshipAnalysisResult,
  InternshipInput,
  QuizCategory,
  QuizDifficulty,
  QuizGenerateResponse,
  QuizQuestion,
  RiskLevel,
  SmsAnalysisResult,
} from '../src/types/safety.ts';

const GEMINI_MODEL = 'gemini-4-hydrogen';

const UNCERTAINTY_DISCLAIMER =
  'Educational awareness assessment only — this tool cannot guarantee whether a message or offer is definitively fraudulent or safe. Always verify independently through official channels.';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractUrls(text: string): string[] {
  const matches = text.match(/\bhttps?:\/\/[^\s<>"')]+|\bwww\.[^\s<>"')]+/gi);
  return matches ? Array.from(new Set(matches)) : [];
}

function isShortenerUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return [
    'bit.ly/',
    'tinyurl.com/',
    'cutt.ly/',
    'rb.gy/',
    't.co/',
    'is.gd/',
    'goo.gl/',
    'ow.ly/',
    'shorturl.at/',
    'tiny.cc/',
  ].some((s) => lower.includes(s));
}

function isIpUrl(url: string): boolean {
  return /https?:\/\/(?:\d{1,3}\.){3}\d{1,3}(?::\d+)?/i.test(url);
}

function hasSuspiciousTld(url: string): boolean {
  return /\.(xyz|top|click|tk|ml|ga|cf|gq|buzz|work|support|verify)(?:\/|$|\?)/i.test(url);
}

function getEmailDomain(email: string): string {
  const atIndex = email.lastIndexOf('@');
  if (atIndex === -1) return '';
  return email.slice(atIndex + 1).trim().toLowerCase();
}

const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'yahoo.com',
  'yahoo.in',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'rediffmail.com',
  'proton.me',
  'protonmail.com',
  'icloud.com',
  'aol.com',
]);

function normalizeRisk(score: number): RiskLevel {
  if (score >= 4) return 'High';
  if (score >= 2) return 'Medium';
  return 'Low';
}

// ============================================================================
// 1. SMS ANALYZER (Rule-based + Gemini)
// ============================================================================

export function analyzeSmsRules(message: string): SmsAnalysisResult {
  const lower = message.toLowerCase();
  const indicators: string[] = [];
  let score = 0;

  const urls = extractUrls(message);
  if (urls.length > 0) {
    indicators.push(`Contains ${urls.length} embedded link(s): ${urls.slice(0, 2).join(', ')}`);
    score += 1;
    if (urls.some(isShortenerUrl)) {
      indicators.push('Uses a URL shortener that hides the true destination domain');
      score += 2;
    }
    if (urls.some(isIpUrl)) {
      indicators.push('Links directly to a raw IP address instead of an official domain');
      score += 3;
    }
    if (urls.some(hasSuspiciousTld)) {
      indicators.push('Link uses an uncommon or high-risk top-level domain');
      score += 2;
    }
    if (urls.some((u) => u.toLowerCase().startsWith('http://'))) {
      indicators.push('Link uses unencrypted HTTP instead of HTTPS');
      score += 1;
    }
  }

  if (/\b(otp|one[- ]time password|pin|mpin|cvv|passcode|password)\b/i.test(lower)) {
    indicators.push('References or requests an OTP, PIN, or authentication code');
    score += 3;
  }

  if (/\b(kyc|pan card|aadhaar|account blocked|suspended|deactivated|frozen|expire|terminated)\b/i.test(lower)) {
    indicators.push('Mentions account suspension, KYC expiry, or identity verification urgency');
    score += 2;
  }

  if (/\b(urgent|immediately|within \d+ hours|today only|last warning|final notice|act now)\b/i.test(lower)) {
    indicators.push('Uses high-pressure urgency language to rush a quick reaction');
    score += 2;
  }

  if (/\b(pay|fee|fine|penalty|deposit|transfer|upi|refund|cashback|won|lottery|prize|reward)\b/i.test(lower)) {
    indicators.push('Mentions unexpected payments, fees, refunds, or prize rewards');
    score += 2;
  }

  if (/\b(bank|sbi|hdfc|icici|axis|paytm|gpay|phonepe|registrar|scholarship|customs|trai|parcel|fedex)\b/i.test(lower)) {
    indicators.push('References a financial institution, campus office, or delivery service');
    score += 1;
  }

  const riskLevel = normalizeRisk(score);

  const explanation =
    indicators.length > 0
      ? `Rule-based pattern analysis flagged ${indicators.length} indicator(s) often seen in SMS phishing (smishing), such as urgency cues, credential/OTP mentions, or unverified links. Because legitimate alerts can occasionally use brief wording, always confirm directly through an official app or institutional portal.`
      : 'No common SMS phishing keywords, suspicious shortlinks, or urgent credential requests were detected by rule-based checks. However, subtle social engineering can still bypass automated keyword checks, so remain cautious with unexpected messages.';

  const recommendedActions =
    riskLevel === 'Low'
      ? [
          'Verify the sender through your official university portal, bank app, or saved contact before acting.',
          'Never share OTPs, passwords, or PINs via SMS or phone call.',
          'If unsure, keep the message for reference without clicking embedded links.',
        ]
      : [
          'Do not tap any links or call phone numbers listed inside the SMS.',
          'Never share OTPs, banking credentials, Aadhaar/PAN details, or UPI PINs.',
          'Open the official website or app manually by typing the known address yourself to check your account status.',
          'Report suspected scam SMS messages to your mobile carrier or national cybercrime helpline (1930 in India).',
        ];

  return {
    riskLevel,
    indicators: indicators.length > 0 ? indicators : ['No classic smishing patterns matched local heuristic rules'],
    explanation,
    recommendedActions,
    uncertaintyNote: UNCERTAINTY_DISCLAIMER,
    analysisSource: 'rule-based-fallback',
  };
}

export async function analyzeSmsWithAI(message: string): Promise<SmsAnalysisResult> {
  const baseline = analyzeSmsRules(message);
  const ai = getGeminiClient();

  if (!ai) {
    return {
      ...baseline,
      fallbackNotice: 'Gemini AI key is not configured on the server; displaying deterministic rule-based analysis.',
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Analyze the following SMS text received by a college student for digital safety awareness.\n\nSMS Text:\n"""\n${message}\n"""\n\nRule-based indicators already observed:\n${baseline.indicators.map((i) => `- ${i}`).join('\n')}`,
      config: {
        systemInstruction:
          'You are a campus cybersecurity awareness educator helping university students evaluate suspicious SMS messages. Explain every warning clearly in plain student-friendly language. Never claim a message is 100% safe or definitely fraudulent; communicate uncertainty clearly. Never ask the user for real passwords, OTPs, or financial details.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskLevel: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
            indicators: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            explanation: { type: Type.STRING },
            recommendedActions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            uncertaintyNote: { type: Type.STRING },
          },
          required: ['riskLevel', 'indicators', 'explanation', 'recommendedActions', 'uncertaintyNote'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as Partial<SmsAnalysisResult>;
    if (!parsed.riskLevel || !parsed.explanation || !Array.isArray(parsed.indicators)) {
      throw new Error('Incomplete structured output from AI');
    }

    return {
      riskLevel: parsed.riskLevel,
      indicators: parsed.indicators.length > 0 ? parsed.indicators : baseline.indicators,
      explanation: parsed.explanation,
      recommendedActions:
        parsed.recommendedActions && parsed.recommendedActions.length > 0
          ? parsed.recommendedActions
          : baseline.recommendedActions,
      uncertaintyNote: parsed.uncertaintyNote || UNCERTAINTY_DISCLAIMER,
      analysisSource: 'ai-assisted',
    };
  } catch (err) {
    console.error('Gemini SMS analysis fallback triggered:', err);
    return {
      ...baseline,
      fallbackNotice: 'AI contextual service is temporarily unavailable; displaying deterministic rule-based analysis.',
    };
  }
}

// ============================================================================
// 2. INTERNSHIP OFFER ANALYZER (Rule-based + Gemini)
// ============================================================================

export function analyzeInternshipRules(input: InternshipInput): InternshipAnalysisResult {
  const warningSigns: string[] = [];
  const verifiedInfo: string[] = [];
  let score = 0;

  const combinedText = `${input.companyName} ${input.role} ${input.stipend} ${input.fee} ${input.description}`.toLowerCase();
  const feeNumeric = parseFloat(input.fee.replace(/[^0-9.]/g, ''));
  const hasFeeAmount = !Number.isNaN(feeNumeric) && feeNumeric > 0;
  const hasFeeKeywords = /\b(registration fee|security deposit|training fee|kit fee|processing fee|certificate fee|laptop deposit|pay to join|upi)\b/i.test(
    combinedText
  );

  if (hasFeeAmount || (hasFeeKeywords && !/\b(no fee|zero fee|free|none|0|n\/a)\b/i.test(input.fee.toLowerCase()))) {
    warningSigns.push('Requests a registration, training, or deposit fee from applicants');
    score += 3;
  }

  const emailDomain = getEmailDomain(input.email);
  if (emailDomain) {
    if (FREE_EMAIL_DOMAINS.has(emailDomain)) {
      warningSigns.push(`Recruiter uses a free consumer email domain (@${emailDomain}) rather than an official corporate domain`);
      score += 2;
    } else {
      verifiedInfo.push(`Email domain syntax check: sent from custom domain @${emailDomain} (domain ownership is not independently verified)`);
    }
  } else if (input.email.trim()) {
    warningSigns.push('Recruiter email address appears malformed');
    score += 1;
  }

  if (input.websiteLink.trim()) {
    const link = input.websiteLink.trim();
    if (isShortenerUrl(link) || hasSuspiciousTld(link)) {
      warningSigns.push('Application link uses a URL shortener or uncommon top-level domain');
      score += 2;
    }
    try {
      const parsedUrl = new URL(link.startsWith('http') ? link : `https://${link}`);
      const host = parsedUrl.hostname.replace(/^www\./, '').toLowerCase();
      if (emailDomain && !FREE_EMAIL_DOMAINS.has(emailDomain) && !host.includes(emailDomain) && !emailDomain.includes(host)) {
        warningSigns.push(`Website host (${host}) does not match recruiter email domain (@${emailDomain})`);
        score += 2;
      } else if (emailDomain && host.includes(emailDomain)) {
        verifiedInfo.push(`Surface alignment: website hostname (${host}) matches recruiter email domain (@${emailDomain})`);
      }
    } catch {
      warningSigns.push('Submitted website or application link could not be parsed as a standard URL');
      score += 1;
    }
  } else {
    warningSigns.push('No official company website or application portal link was provided');
    score += 1;
  }

  if (/\b(guaranteed placement|no interview|direct selection|earn \d{2,3}k|100% job|instant offer|stipend rs\.?\s*[5-9]\d{4}|₹\s*[5-9]\d{4}|\$\s*[3-9]\d{3})\b/i.test(combinedText)) {
    warningSigns.push('Promises unusually high stipend, guaranteed placement, or selection without standard interviews');
    score += 2;
  }

  if (/\b(accept immediately|within 24 hours|today only|limited seats|hurry|last chance|offer expires)\b/i.test(combinedText)) {
    warningSigns.push('Pressures student to accept or pay immediately with artificial deadlines');
    score += 2;
  }

  if (/\b(aadhaar|pan card|bank account|passbook|otp|debit card|credit card|whatsapp only|telegram)\b/i.test(combinedText)) {
    warningSigns.push('Requests sensitive personal/financial documents or moves communication strictly to informal chat apps');
    score += 2;
  }

  verifiedInfo.push(
    'Independent corporate registration, GST/CIN records, LinkedIn employee presence, and university placement cell approval cannot be confirmed automatically from submitted text alone.'
  );

  const riskLevel = normalizeRisk(score);

  const explanation =
    warningSigns.length > 0
      ? `This internship submission contains ${warningSigns.length} notable warning sign(s) commonly observed in campus internship scams (such as upfront fees, consumer email domains, or urgent deadlines). Legitimate internships pay students for work or remain free to apply—never pay to unlock a stipend or certificate.`
      : 'Rule-based checks did not detect classic upfront-fee or urgent-pressure red flags. Even so, automated text checks cannot confirm whether a company legally exists or actually sent the offer.';

  const verificationChecklist = [
    `Search "${input.companyName}" on LinkedIn and verify whether the recruiter (${input.recruiterName || 'listed contact'}) works there.`,
    'Confirm the career listing appears on the company’s official website careers page.',
    'Check with your university Training & Placement Cell before sharing academic IDs or personal documents.',
    'Confirm there is zero registration, training, hardware, or certificate fee at any stage.',
  ];

  const recommendedActions =
    riskLevel === 'Low'
      ? [
          'Independently verify the company’s official career page before signing or uploading documents.',
          'Keep interviews and offer correspondence on official corporate email threads.',
        ]
      : [
          'Do not pay any registration, training, laptop deposit, or certificate fee.',
          'Do not share Aadhaar, PAN, bank account credentials, or OTPs prior to verified onboarding.',
          'Contact your university Career / Placement Office to confirm whether this organization is recognized.',
          'Search for independent student reviews using the company name alongside words like "scam" or "fee".',
        ];

  return {
    riskLevel,
    warningSigns: warningSigns.length > 0 ? warningSigns : ['No immediate upfront-fee or urgent-pressure patterns matched local rules'],
    verifiedInfo,
    explanation,
    verificationChecklist,
    recommendedActions,
    uncertaintyNote: UNCERTAINTY_DISCLAIMER,
    analysisSource: 'rule-based-fallback',
  };
}

export async function analyzeInternshipWithAI(input: InternshipInput): Promise<InternshipAnalysisResult> {
  const baseline = analyzeInternshipRules(input);
  const ai = getGeminiClient();

  if (!ai) {
    return {
      ...baseline,
      fallbackNotice: 'Gemini AI key is not configured on the server; displaying deterministic rule-based analysis.',
    };
  }

  try {
    const prompt = `Evaluate this internship offer submitted by a college student:
- Company Name: ${input.companyName}
- Recruiter Name: ${input.recruiterName || 'Not provided'}
- Internship Role: ${input.role}
- Stipend Offered: ${input.stipend || 'Not provided'}
- Application / Registration Fee: ${input.fee || 'Not provided'}
- Recruiter Email: ${input.email || 'Not provided'}
- Website / Application Link: ${input.websiteLink || 'Not provided'}
- Offer Description:
"""
${input.description}
"""

Observed rule-based signals:
${baseline.warningSigns.map((w) => `- ${w}`).join('\n')}`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction:
          'You are a university career-safety advisor. Analyze internship offers for warning signs (fees, unrealistic stipends, consumer email domains, pressure tactics, sensitive data requests). Clearly distinguish between detected warning signs and what is independently verified (note explicitly that you do NOT have live registry access to confirm corporate existence). Never claim an offer is guaranteed safe or definitely fake.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskLevel: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
            warningSigns: { type: Type.ARRAY, items: { type: Type.STRING } },
            verifiedInfo: { type: Type.ARRAY, items: { type: Type.STRING } },
            explanation: { type: Type.STRING },
            verificationChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedActions: { type: Type.ARRAY, items: { type: Type.STRING } },
            uncertaintyNote: { type: Type.STRING },
          },
          required: [
            'riskLevel',
            'warningSigns',
            'verifiedInfo',
            'explanation',
            'verificationChecklist',
            'recommendedActions',
            'uncertaintyNote',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as Partial<InternshipAnalysisResult>;
    if (!parsed.riskLevel || !parsed.explanation || !Array.isArray(parsed.warningSigns)) {
      throw new Error('Incomplete structured output from AI');
    }

    return {
      riskLevel: parsed.riskLevel,
      warningSigns: parsed.warningSigns.length > 0 ? parsed.warningSigns : baseline.warningSigns,
      verifiedInfo: parsed.verifiedInfo && parsed.verifiedInfo.length > 0 ? parsed.verifiedInfo : baseline.verifiedInfo,
      explanation: parsed.explanation,
      verificationChecklist:
        parsed.verificationChecklist && parsed.verificationChecklist.length > 0
          ? parsed.verificationChecklist
          : baseline.verificationChecklist,
      recommendedActions:
        parsed.recommendedActions && parsed.recommendedActions.length > 0
          ? parsed.recommendedActions
          : baseline.recommendedActions,
      uncertaintyNote: parsed.uncertaintyNote || UNCERTAINTY_DISCLAIMER,
      analysisSource: 'ai-assisted',
    };
  } catch (err) {
    console.error('Gemini Internship analysis fallback triggered:', err);
    return {
      ...baseline,
      fallbackNotice: 'AI contextual service is temporarily unavailable; displaying deterministic rule-based analysis.',
    };
  }
}

// ============================================================================
// 3. PHISHING EMAIL ANALYZER (Rule-based + Gemini)
// ============================================================================

export function analyzeEmailRules(input: EmailInput): EmailAnalysisResult {
  const suspiciousPatterns: string[] = [];
  let score = 0;

  const senderDomain = getEmailDomain(input.senderEmail);
  const fullText = `${input.subject} ${input.content}`.toLowerCase();
  const linkList = [
    ...extractUrls(input.links),
    ...extractUrls(input.content),
  ];
  const uniqueLinks = Array.from(new Set(linkList));

  if (senderDomain) {
    if (
      FREE_EMAIL_DOMAINS.has(senderDomain) &&
      /\b(it helpdesk|university|admin|registrar|bank|security team|microsoft|google|paypal|scholarship|payroll)\b/i.test(
        fullText
      )
    ) {
      suspiciousPatterns.push(
        `Sender uses a free public email domain (@${senderDomain}) while claiming to represent an institution or IT/security team`
      );
      score += 3;
    }
    if (/[0-9]/.test(senderDomain.split('.')[0]) || senderDomain.includes('-support') || senderDomain.includes('-security')) {
      suspiciousPatterns.push(`Sender domain (@${senderDomain}) contains digits or hyphenated support modifiers typical of lookalike domains`);
      score += 2;
    }
  } else {
    suspiciousPatterns.push('Sender email address is missing a valid domain format');
    score += 1;
  }

  if (/\b(urgent|immediate action|account suspended|password expir|24 hours|locked|unauthorized access|compromised|verify immediately)\b/i.test(fullText)) {
    suspiciousPatterns.push('Uses urgent or threatening language warning of account lockouts or security incidents');
    score += 2;
  }

  if (/\b(enter your password|re-enter password|verify credentials|login below|sign in to confirm|otp|pin|bank account|card number|routing)\b/i.test(fullText)) {
    suspiciousPatterns.push('Requests login credentials, passwords, OTPs, or banking details');
    score += 3;
  }

  if (uniqueLinks.length > 0) {
    if (uniqueLinks.some(isShortenerUrl)) {
      suspiciousPatterns.push('Contains shortened URLs that mask the destination website');
      score += 2;
    }
    if (uniqueLinks.some(isIpUrl)) {
      suspiciousPatterns.push('Contains a link pointing directly to a numeric IP address');
      score += 3;
    }
    if (uniqueLinks.some(hasSuspiciousTld)) {
      suspiciousPatterns.push('Contains links with uncommon/high-risk top-level domains');
      score += 2;
    }
    if (uniqueLinks.some((u) => u.toLowerCase().startsWith('http://'))) {
      suspiciousPatterns.push('Contains unencrypted http:// links rather than https://');
      score += 1;
    }
    if (senderDomain && !FREE_EMAIL_DOMAINS.has(senderDomain)) {
      const domainMismatch = uniqueLinks.some((u) => {
        try {
          const parsed = new URL(u.startsWith('http') ? u : `https://${u}`);
          return !parsed.hostname.toLowerCase().includes(senderDomain);
        } catch {
          return false;
        }
      });
      if (domainMismatch) {
        suspiciousPatterns.push(`Embedded link domains do not match the sender's email domain (@${senderDomain})`);
        score += 2;
      }
    }
  }

  const riskLevel = normalizeRisk(score);

  const explanation =
    suspiciousPatterns.length > 0
      ? `Rule-based inspection identified ${suspiciousPatterns.length} phishing-related pattern(s). Attackers frequently impersonate university IT helpdesks, banks, or scholarship offices and create artificial urgency so students click fake login pages before checking the sender domain. Submitted links were checked syntactically only and were never opened.`
      : 'Rule-based inspection did not detect common phishing indicators such as mismatched sender domains, credential prompts, or suspicious URL shorteners. Still, carefully check the real sender header in your email client before trusting unexpected requests.';

  const recommendedActions =
    riskLevel === 'Low'
      ? [
          'Double-check the full sender email address (not just the display name) in your mail app.',
          'Navigate directly to official university or service websites via bookmarks rather than email links.',
        ]
      : [
          'Do not click any links, download attachments, or reply to the sender.',
          'Never enter your campus SSO password, email credentials, or OTPs on pages linked from unexpected emails.',
          'If the email claims to be from campus IT or administration, contact the official IT helpdesk through the university directory.',
          'Mark the message as phishing/spam in your email client and delete it.',
        ];

  return {
    riskLevel,
    suspiciousPatterns:
      suspiciousPatterns.length > 0 ? suspiciousPatterns : ['No common phishing email patterns matched local rules'],
    explanation,
    recommendedActions,
    uncertaintyNote: UNCERTAINTY_DISCLAIMER,
    analysisSource: 'rule-based-fallback',
  };
}

export async function analyzeEmailWithAI(input: EmailInput): Promise<EmailAnalysisResult> {
  const baseline = analyzeEmailRules(input);
  const ai = getGeminiClient();

  if (!ai) {
    return {
      ...baseline,
      fallbackNotice: 'Gemini AI key is not configured on the server; displaying deterministic rule-based analysis.',
    };
  }

  try {
    const prompt = `Analyze this email submitted by a student for phishing risk indicators (do NOT attempt to browse links; inspect text and URLs syntactically only):
- Sender Email: ${input.senderEmail}
- Subject: ${input.subject}
- Listed Links: ${input.links || 'None listed separately'}
- Email Content:
"""
${input.content}
"""

Observed rule-based patterns:
${baseline.suspiciousPatterns.map((p) => `- ${p}`).join('\n')}`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction:
          'You are a campus cybersecurity awareness advisor explaining phishing indicators to college students. Inspect sender address, urgency, fake login cues, URL mismatches, and credential requests. Explain why each indicator matters in simple student-friendly terms. Never claim certainty (never say definitely safe or definitely phishing). Never ask for real passwords or OTPs.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskLevel: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
            suspiciousPatterns: { type: Type.ARRAY, items: { type: Type.STRING } },
            explanation: { type: Type.STRING },
            recommendedActions: { type: Type.ARRAY, items: { type: Type.STRING } },
            uncertaintyNote: { type: Type.STRING },
          },
          required: ['riskLevel', 'suspiciousPatterns', 'explanation', 'recommendedActions', 'uncertaintyNote'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as Partial<EmailAnalysisResult>;
    if (!parsed.riskLevel || !parsed.explanation || !Array.isArray(parsed.suspiciousPatterns)) {
      throw new Error('Incomplete structured output from AI');
    }

    return {
      riskLevel: parsed.riskLevel,
      suspiciousPatterns:
        parsed.suspiciousPatterns.length > 0 ? parsed.suspiciousPatterns : baseline.suspiciousPatterns,
      explanation: parsed.explanation,
      recommendedActions:
        parsed.recommendedActions && parsed.recommendedActions.length > 0
          ? parsed.recommendedActions
          : baseline.recommendedActions,
      uncertaintyNote: parsed.uncertaintyNote || UNCERTAINTY_DISCLAIMER,
      analysisSource: 'ai-assisted',
    };
  } catch (err) {
    console.error('Gemini Email analysis fallback triggered:', err);
    return {
      ...baseline,
      fallbackNotice: 'AI contextual service is temporarily unavailable; displaying deterministic rule-based analysis.',
    };
  }
}

// ============================================================================
// 4. QUIZ GENERATOR (Gemini + Curated Fallback Bank)
// ============================================================================

const CURATED_QUIZ_BANK: Record<QuizCategory, QuizQuestion[]> = {
  Phishing: [
    {
      id: 'ph-1',
      question: 'You receive an email from "Campus IT Support <it-helpdesk@university-verify-portal.xyz>" saying your email will be deleted in 2 hours unless you re-enter your password. What is the strongest red flag?',
      options: [
        'It mentions a 2-hour deletion window and uses an unverified external .xyz domain',
        'It was sent during the academic semester',
        'It refers to your campus email account',
        'It asks you to read an attachment policy',
      ],
      correctIndex: 0,
      explanation: 'Attackers combine artificial urgency ("2 hours") with lookalike external domains (.xyz) to trick students into typing credentials into fake portals.',
    },
    {
      id: 'ph-2',
      question: 'Which action is safest when an email claims there is an unauthorized login on your university portal?',
      options: [
        'Click the "Secure My Account" button inside the email immediately',
        'Reply to the email asking if it is genuine',
        'Open a new browser tab and manually visit your university’s official portal bookmark',
        'Forward your current password to IT support to prove ownership',
      ],
      correctIndex: 2,
      explanation: 'Always bypass email links and navigate manually to the official portal via a known URL or bookmark to check account alerts safely.',
    },
    {
      id: 'ph-3',
      question: 'Why do phishing emails often use display-name spoofing like "Registrar Office <random123@gmail.com>"?',
      options: [
        'University servers automatically convert addresses to Gmail',
        'Mobile mail apps often hide the real email address behind the display name',
        'Gmail accounts have higher delivery speed for official transcripts',
        'It is required by standard SMTP protocols',
      ],
      correctIndex: 1,
      explanation: 'Many email apps display only the friendly name ("Registrar Office") prominently, hiding the underlying free @gmail.com sender address unless you tap to inspect it.',
    },
    {
      id: 'ph-4',
      question: 'What is "spear phishing" in a university campus context?',
      options: [
        'Sending identical lottery spam to millions of random addresses',
        'Targeted phishing tailored using a student’s department, club, or professor’s name',
        'Blocking Wi-Fi routers using physical cables',
        'Encrypting files using an open-source password manager',
      ],
      correctIndex: 1,
      explanation: 'Spear phishing uses specific personal or campus details (like your lab name or advisor’s name) to appear highly credible.',
    },
    {
      id: 'ph-5',
      question: 'Before entering credentials on a university Single Sign-On (SSO) page, what should you inspect in the browser address bar?',
      options: [
        'Only the page background color and university logo',
        'The exact registered domain name and valid HTTPS padlock',
        'Whether the page loads in under one second',
        'The number of images on the login screen',
      ],
      correctIndex: 1,
      explanation: 'Logos and page layouts are trivial to copy. Only the exact domain name (e.g., sso.youruniversity.edu.in) and valid HTTPS verify the destination.',
    },
  ],
  'Password Safety': [
    {
      id: 'pw-1',
      question: 'Which approach creates the strongest and easiest-to-manage protection for student accounts?',
      options: [
        'Using one complex password like "Rev@2026!" across all websites',
        'Unique long passphrases per account stored in a reputable password manager, paired with MFA',
        'Writing passwords on a sticky note kept inside a laptop sleeve',
        'Changing only the last digit of your password each semester',
      ],
      correctIndex: 1,
      explanation: 'Unique passphrases prevent credential-stuffing attacks if one site is breached, and Multi-Factor Authentication (MFA) adds a crucial second layer.',
    },
    {
      id: 'pw-2',
      question: 'Why is reusing your university portal password on a third-party shopping or gaming website dangerous?',
      options: [
        'Browsers slow down when passwords match',
        'If the third-party site suffers a data breach, attackers test those leaked credentials on campus accounts',
        'University Wi-Fi blocks reused passwords automatically',
        'Password managers reject duplicate entries',
      ],
      correctIndex: 1,
      explanation: 'Credential stuffing automates testing leaked email/password pairs from minor breaches against high-value accounts like email, banking, and campus portals.',
    },
    {
      id: 'pw-3',
      question: 'Which Multi-Factor Authentication (MFA) method is generally more resilient against SIM-swapping attacks?',
      options: [
        'SMS text message codes',
        'Authenticator app TOTP codes or hardware security keys',
        'Security questions like "What is your mother’s maiden name?"',
        'Emailing a backup code to yourself',
      ],
      correctIndex: 1,
      explanation: 'Authenticator apps (TOTP) and FIDO2 security keys are tied to your device rather than your mobile phone number, protecting against SIM swap interception.',
    },
    {
      id: 'pw-4',
      question: 'What is "MFA fatigue" (prompt bombing)?',
      options: [
        'Forgetting to charge your phone before exams',
        'Attackers repeatedly triggering login push notifications hoping the user taps "Approve" out of annoyance',
        'When a password expires after 90 days',
        'Typing a password wrong three times in a row',
      ],
      correctIndex: 1,
      explanation: 'Never approve an unexpected MFA push prompt. Repeated unsolicited prompts mean someone already has your password—deny them and change your password immediately.',
    },
    {
      id: 'pw-5',
      question: 'If you suspect your campus account password was entered into a fake website, what is the first step you should take?',
      options: [
        'Wait a week to see if anything happens',
        'Immediately change your password on the official portal and revoke active sessions',
        'Delete your browser history only',
        'Turn off Wi-Fi for 10 minutes',
      ],
      correctIndex: 1,
      explanation: 'Changing the password on the genuine site and terminating active sessions immediately locks out attackers who captured your credentials.',
    },
  ],
  'Online Scams': [
    {
      id: 'os-1',
      question: 'A stranger on a marketplace says they will send you money via UPI and sends a "Collect Request" asking you to enter your UPI PIN to receive funds. What happens if you enter your PIN?',
      options: [
        'The money is deposited into your bank account',
        'Money is debited FROM your account to the scammer',
        'Your UPI account gets upgraded to merchant status',
        'Nothing happens until you sign a receipt',
      ],
      correctIndex: 1,
      explanation: 'Entering a UPI PIN is ONLY required to authorize sending money out of your account—never to receive money.',
    },
    {
      id: 'os-2',
      question: 'You receive an SMS saying a courier parcel in your name contains illegal items and you must stay on a video call with "cyber police" and transfer money for verification. What type of scam is this?',
      options: [
        'A standard customs clearance fee',
        'A "digital arrest" / authority impersonation scam',
        'A legitimate campus parcel delivery',
        'Routine KYC renewal',
      ],
      correctIndex: 1,
      explanation: 'Law enforcement never conducts "digital arrests" over video calls or demands money transfers to clear courier accusations. Hang up and verify independently.',
    },
    {
      id: 'os-3',
      question: 'In India, what official national helpline number and portal are dedicated to reporting cybercrime and financial fraud quickly?',
      options: [
        '999 and random-support.com',
        '1930 and cybercrime.gov.in',
        '1000 and email-police.org',
        '555 and helpdesk.net',
      ],
      correctIndex: 1,
      explanation: 'Calling 1930 immediately or filing at cybercrime.gov.in helps freeze fraudulent financial transactions during the critical golden hour.',
    },
    {
      id: 'os-4',
      question: 'An unknown SMS claims you won a ₹50,000 student gadget grant and asks for a ₹499 "processing fee" via a shortlink. What does this indicate?',
      options: [
        'A legitimate university scholarship',
        'An advance-fee scam using a bait reward',
        'Standard tax deduction at source',
        'An automated library refund',
      ],
      correctIndex: 1,
      explanation: 'Advance-fee scams promise unexpected rewards or grants while requiring a small upfront fee from the victim.',
    },
    {
      id: 'os-5',
      question: 'Why should you avoid scanning QR codes sent by unknown buyers or sellers in online classifieds?',
      options: [
        'QR codes drain smartphone batteries quickly',
        'A QR code can encode a payment request or malicious URL that steals money or credentials',
        'QR codes only work on desktop computers',
        'Scanning QR codes disables mobile data',
      ],
      correctIndex: 1,
      explanation: 'Scammers send payment QR codes claiming you will receive money when scanning and entering your PIN actually sends money to them.',
    },
  ],
  'Social Media Safety': [
    {
      id: 'sm-1',
      question: 'Which detail in a public campus photo or post can inadvertently weaken your account security or personal safety?',
      options: [
        'Showing a campus fountain in daylight',
        'Posting a close-up of your student ID card, boarding pass barcode, or real-time dorm location',
        'Sharing a sunset photo without location tags',
        'Reposting a public hackathon flyer',
      ],
      correctIndex: 1,
      explanation: 'ID cards, barcodes, and real-time location tags expose sensitive identifiers and physical whereabouts that attackers can exploit.',
    },
    {
      id: 'sm-2',
      question: 'A friend’s Instagram account suddenly DMs you: "Help me vote in this contest, just send me the screenshot of the link SMS you get." What is happening?',
      options: [
        'A genuine university club vote',
        'An account-takeover scam trying to steal your password-reset link or 2FA code',
        'Instagram’s new voting feature',
        'An encrypted poll system',
      ],
      correctIndex: 1,
      explanation: 'Scammers compromise one account and message friends to trick them into forwarding password-reset URLs or OTPs, hijacking their accounts next.',
    },
    {
      id: 'sm-3',
      question: 'What is the safest way to verify a surprising direct message from a classmate asking for an urgent UPI loan?',
      options: [
        'Transfer a small amount first to test',
        'Call or meet the classmate using their known phone number outside the social app',
        'Ask them inside the same DM thread if they were hacked',
        'Send your card details instead of UPI',
      ],
      correctIndex: 1,
      explanation: 'If their social account is hijacked, the scammer controls the DM replies. Always verify out-of-band via a direct voice call or in person.',
    },
    {
      id: 'sm-4',
      question: 'Why should students review "Connected Apps & Sessions" in social media settings regularly?',
      options: [
        'To increase screen brightness',
        'To revoke third-party quiz apps or unknown logins that retain access to profile data',
        'To unlock extra followers',
        'To clear local photo storage',
      ],
      correctIndex: 1,
      explanation: 'Old third-party apps and unmonitored sessions can silently access your contacts, messages, or profile details long after you stop using them.',
    },
    {
      id: 'sm-5',
      question: 'What should you do if someone threatens to share edited or private images unless you pay them (sextortion)?',
      options: [
        'Pay them quickly so they delete everything',
        'Stop communicating, preserve screenshots/evidence, block the account, and report to cybercrime.gov.in and trusted campus support',
        'Delete your own device completely',
        'Send additional photos as requested',
      ],
      correctIndex: 1,
      explanation: 'Paying blackmailers rarely stops demands; instead it encourages escalation. Preserve evidence, cease contact, and seek immediate help from cybercrime authorities and campus counselors.',
    },
  ],
  'Internship Fraud': [
    {
      id: 'if-1',
      question: 'A recruiter offers you a remote software internship with no technical interview and asks for ₹1,500 as a "training & certificate registration fee." What is the biggest red flag?',
      options: [
        'The internship is remote',
        'Requiring applicants to pay a registration or training fee for an internship offer',
        'The role involves software development',
        'They mentioned a certificate',
      ],
      correctIndex: 1,
      explanation: 'Legitimate companies do not charge students registration, security, or training fees to grant an internship offer.',
    },
    {
      id: 'if-2',
      question: 'You receive an internship offer letter for a well-known multinational tech firm, but the recruiter emails from "hr.techcorp.hiring@gmail.com". Why should you be cautious?',
      options: [
        'Multinational firms only recruit on weekends',
        'Established companies send official recruiting offers from verified corporate domains, not free @gmail.com accounts',
        'Gmail blocks PDF offer letters',
        'HR teams never use email',
      ],
      correctIndex: 1,
      explanation: 'Impersonators frequently create free Gmail or Outlook accounts containing a famous company’s name to deceive students.',
    },
    {
      id: 'if-3',
      question: 'Which pressure tactic is commonly used in fake campus internship offers?',
      options: [
        'Giving you 5 business days to review the offer with your placement cell',
        'Demanding payment or Aadhaar/bank details within 3 hours or your seat will be cancelled',
        'Scheduling a live technical interview with an engineering team',
        'Providing a clear job description and supervisor name',
      ],
      correctIndex: 1,
      explanation: 'Artificial time pressure prevents students from consulting placement officers, verifying the company, or noticing inconsistencies.',
    },
    {
      id: 'if-4',
      question: 'Before accepting an off-campus internship, which verification step provides reliable independent confirmation?',
      options: [
        'Checking if the offer letter has a colorful logo',
        'Cross-checking the listing on the company’s official website careers portal and consulting your campus Placement Cell',
        'Trusting a WhatsApp group forward',
        'Paying a small test deposit to check if it is refunded',
      ],
      correctIndex: 1,
      explanation: 'Logos and PDF stamps are easily forged. Verifying directly on the company’s official careers site and with campus placement coordinators confirms authenticity.',
    },
    {
      id: 'if-5',
      question: 'Why do fake internship scammers ask for scanned Aadhaar, PAN, and bank passbook photos before an interview?',
      options: [
        'To test your scanner resolution',
        'To commit identity theft, open fraudulent accounts, or run loan scams using your documents',
        'To assign a GitHub repository',
        'To calculate university attendance',
      ],
      correctIndex: 1,
      explanation: 'Sensitive KYC documents should only be submitted after you have verified the employer and received a confirmed legitimate offer through secure onboarding.',
    },
  ],
  'Cybersecurity Basics': [
    {
      id: 'cb-1',
      question: 'When using open or shared public Wi-Fi at a café or transit hub, what is the best practice for sensitive logins?',
      options: [
        'Check your bank balance immediately without precautions',
        'Ensure sites use HTTPS, disable auto-connect, and prefer mobile data or a trusted VPN for sensitive accounts',
        'Turn off screen lock',
        'Share files over open local network sharing',
      ],
      correctIndex: 1,
      explanation: 'Public networks increase exposure to traffic interception or rogue hotspots; mobile data or a trusted VPN + HTTPS lowers risk.',
    },
    {
      id: 'cb-2',
      question: 'Why do timely operating system and browser updates matter for campus laptops?',
      options: [
        'They only change wallpaper themes',
        'They patch known security vulnerabilities that malware and attackers actively exploit',
        'They delete old class assignments',
        'They disable Wi-Fi adapters',
      ],
      correctIndex: 1,
      explanation: 'Security patches close documented flaws before attackers can exploit them to compromise devices or steal browser sessions.',
    },
    {
      id: 'cb-3',
      question: 'What is the "3-2-1" backup principle for important thesis work and coding projects?',
      options: [
        '3 passwords, 2 laptops, 1 sticky note',
        '3 copies of your data, on 2 different storage media, with 1 copy stored off-site or in the cloud',
        'Backing up 3 times a year at 2 AM for 1 hour',
        'Saving 3 folders on the same USB drive',
      ],
      correctIndex: 1,
      explanation: 'Having 3 copies across 2 media types and 1 off-site/cloud copy protects against ransomware, accidental deletion, and hardware theft.',
    },
    {
      id: 'cb-4',
      question: 'What does HTTPS in a website address guarantee, and what does it NOT guarantee?',
      options: [
        'It guarantees the website is honest and safe from scams',
        'It encrypts traffic in transit between your browser and that domain, but scammers can also obtain HTTPS certificates for fake sites',
        'It means the site is operated by the government',
        'It permanently stores your passwords offline',
      ],
      correctIndex: 1,
      explanation: 'HTTPS protects data in transit from eavesdropping, but phishing domains also use HTTPS—you must still verify the exact domain name.',
    },
    {
      id: 'cb-5',
      question: 'What should you do when you finish using a shared computer in a campus library or lab?',
      options: [
        'Just close the browser tab',
        'Sign out of every account completely, clear session cookies if possible, and avoid saving passwords',
        'Leave your email open so it loads faster next time',
        'Click "Remember this device for 30 days"',
      ],
      correctIndex: 1,
      explanation: 'Closing a tab often leaves active login sessions intact for the next student at that terminal. Always log out explicitly and never save passwords on shared machines.',
    },
  ],
};

export async function generateQuizWithAI(
  category: QuizCategory,
  difficulty: QuizDifficulty,
  count: number
): Promise<QuizGenerateResponse> {
  const safeCount = Math.min(Math.max(count, 3), 8);
  const ai = getGeminiClient();

  if (!ai) {
    return {
      category,
      difficulty,
      questions: CURATED_QUIZ_BANK[category].slice(0, safeCount),
      analysisSource: 'rule-based-fallback',
      fallbackNotice: 'Gemini AI key is not configured; using SafeCampus curated awareness question bank.',
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Generate ${safeCount} original, practical multiple-choice cybersecurity awareness quiz questions for university students.
Category: ${category}
Difficulty: ${difficulty}
Requirements:
- Each question must have exactly 4 distinct answer options.
- Only 1 option is correct (correctIndex 0-3).
- Include a concise, student-friendly explanation of why the correct answer is right.
- Ground scenarios in realistic campus life (student portals, internships, UPI/banking alerts, shared lab PCs, social media).`,
      config: {
        systemInstruction:
          'You are a university cybersecurity instructor creating engaging, accurate multiple-choice quiz questions. Avoid trick wording; focus on practical digital safety judgment.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              correctIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
            },
            required: ['question', 'options', 'correctIndex', 'explanation'],
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '[]').trim()) as Array<{
      question?: string;
      options?: string[];
      correctIndex?: number;
      explanation?: string;
    }>;

    const validQuestions: QuizQuestion[] = parsed
      .filter(
        (q) =>
          typeof q.question === 'string' &&
          Array.isArray(q.options) &&
          q.options.length === 4 &&
          typeof q.correctIndex === 'number' &&
          q.correctIndex >= 0 &&
          q.correctIndex <= 3 &&
          typeof q.explanation === 'string'
      )
      .slice(0, safeCount)
      .map((q, idx) => ({
        id: `ai-${Date.now()}-${idx}`,
        question: q.question!,
        options: [q.options![0], q.options![1], q.options![2], q.options![3]],
        correctIndex: q.correctIndex!,
        explanation: q.explanation!,
      }));

    if (validQuestions.length < 3) {
      throw new Error('AI returned fewer than 3 valid quiz questions');
    }

    return {
      category,
      difficulty,
      questions: validQuestions,
      analysisSource: 'ai-assisted',
    };
  } catch (err) {
    console.error('Gemini Quiz generation fallback triggered:', err);
    return {
      category,
      difficulty,
      questions: CURATED_QUIZ_BANK[category].slice(0, safeCount),
      analysisSource: 'rule-based-fallback',
      fallbackNotice: 'AI quiz generator temporarily unavailable; loaded SafeCampus curated question bank.',
    };
  }
}
