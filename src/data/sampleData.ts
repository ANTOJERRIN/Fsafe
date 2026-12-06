import type {
  ActivityRecord,
  EmailInput,
  EmergencyContact,
  InternshipInput,
  QuizAttempt,
} from '../types/safety';

export const SAMPLE_SMS_MESSAGES: Array<{
  id: string;
  label: string;
  category: string;
  message: string;
}> = [
  {
    id: 'sms-kyc',
    label: 'Bank KYC Suspension Alert',
    category: 'High-Risk Pattern',
    message:
      'URGENT: Your Student Savings Account will be BLOCKED within 24 hours due to expired KYC. Update your PAN & OTP immediately at http://bit.ly/verify-kyc-student to avoid account freeze.',
  },
  {
    id: 'sms-scholarship',
    label: 'Unverified Scholarship Fee',
    category: 'Fee & Link Pattern',
    message:
      'Congratulations! You have been selected for the National Merit Student Grant of Rs. 25,000. Pay Rs. 350 processing fee today only via http://scholarship-claim.xyz/pay to release funds.',
  },
  {
    id: 'sms-campus',
    label: 'Routine Timetable Notice',
    category: 'Low-Risk Pattern',
    message:
      'Reminder from Department of CSE: Data Structures Lab batch B2 has been moved to Room 304 tomorrow at 10:00 AM. Check the official student portal for updated seating.',
  },
];

export const SAMPLE_INTERNSHIP_OFFERS: Array<{
  id: string;
  label: string;
  category: string;
  data: InternshipInput;
}> = [
  {
    id: 'int-fee-scam',
    label: 'Paid Registration Internship',
    category: 'Fee & Consumer Email',
    data: {
      companyName: 'ApexTech Solutions Global',
      recruiterName: 'Rahul Sharma (HR Lead)',
      role: 'Software Engineering Intern (Remote)',
      stipend: 'Rs. 45,000 / month',
      fee: 'Rs. 1,499 registration & training kit fee',
      email: 'apextech.hr.hiring@gmail.com',
      websiteLink: 'https://bit.ly/apextech-intern-apply',
      description:
        'Direct selection with no technical interview! Guaranteed placement and certificate upon completion. You must pay Rs. 1,499 refundable security deposit within 24 hours via UPI and send your Aadhaar and bank passbook photo on WhatsApp to lock your slot.',
    },
  },
  {
    id: 'int-unrealistic',
    label: 'High-Stipend Pressure Offer',
    category: 'Urgency & Domain Mismatch',
    data: {
      companyName: 'CloudVantage AI Labs',
      recruiterName: 'Talent Desk',
      role: 'AI Research & Data Intern',
      stipend: 'Rs. 85,000 / month',
      fee: 'None',
      email: 'careers@cloudvantage-support.top',
      websiteLink: 'https://cloudvantage.example.com',
      description:
        'Congratulations! Your resume was shortlisted for an immediate remote internship. Offer expires today at 6 PM. Reply immediately with your PAN card scan and student ID credentials to initiate stipend setup.',
    },
  },
  {
    id: 'int-standard',
    label: 'Standard Campus Placement Listing',
    category: 'Low-Risk Pattern',
    data: {
      companyName: 'Northstar Systems India Pvt Ltd',
      recruiterName: 'Ananya Deshmukh',
      role: 'Backend Engineering Summer Intern',
      stipend: 'Rs. 25,000 / month',
      fee: '0 (No fee)',
      email: 'campus.hiring@northstarsystems.in',
      websiteLink: 'https://www.northstarsystems.in/careers',
      description:
        'Six-month engineering internship coordinated through the University Training & Placement Cell. Selection consists of an online coding assessment followed by two technical interviews with our engineering team. No fees at any stage.',
    },
  },
];

export const SAMPLE_EMAILS: Array<{
  id: string;
  label: string;
  category: string;
  data: EmailInput;
}> = [
  {
    id: 'email-it-phish',
    label: 'Fake IT Password Expiry',
    category: 'Credential Harvesting',
    data: {
      senderEmail: 'it-helpdesk@university-portal-verify.xyz',
      subject: 'URGENT: Your Campus Email Password Expires in 2 Hours',
      links: 'http://198.51.100.42/sso-login-reset',
      content:
        'Dear Student,\n\nOur security team detected an unauthorized login attempt on your university email. Your account will be permanently suspended within 2 hours unless you verify your credentials.\n\nEnter your current campus password and OTP immediately using the login link below:\nhttp://198.51.100.42/sso-login-reset\n\nIT Security Administration',
    },
  },
  {
    id: 'email-scholarship',
    label: 'Bank Verification Impersonation',
    category: 'Free Domain Spoofing',
    data: {
      senderEmail: 'student.disbursement.desk@gmail.com',
      subject: 'Action Required: Confirm Bank Details for Semester Fee Refund',
      links: 'https://tinyurl.com/campus-refund-portal',
      content:
        'Hello,\n\nYou are eligible for a semester hostel fee refund of Rs. 12,400. Please click the verification portal link and submit your debit card number, expiry, and banking OTP so we can process the credit today.\n\nLink: https://tinyurl.com/campus-refund-portal',
    },
  },
  {
    id: 'email-library',
    label: 'Standard Library Return Reminder',
    category: 'Low-Risk Pattern',
    data: {
      senderEmail: 'library-notices@university.edu.in',
      subject: 'Book Return Reminder: Operating System Concepts',
      links: 'https://library.university.edu.in/my-account',
      content:
        'Dear Student,\n\nThis is a courtesy reminder that "Operating System Concepts" is due for return at the Central Library desk in 3 days. You may renew it online by signing in to the official library portal from the university website.\n\nCentral Library Circulation Desk',
    },
  },
];

export const DEFAULT_EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    id: 'univ-security',
    label: 'REVA University Campus Security Control Room',
    category: 'university',
    phone: '',
    isPlaceholder: true,
    description: '24/7 campus perimeter security, gate assistance, and incident response desk.',
    availability: 'Editable placeholder — add verified university extension',
  },
  {
    id: 'univ-admin',
    label: 'REVA University Student Welfare / Administration',
    category: 'university',
    phone: '',
    isPlaceholder: true,
    description: 'Dean of Student Welfare, campus counseling, and official administrative escalation.',
    availability: 'Editable placeholder — add verified university office line',
  },
  {
    id: 'univ-medical',
    label: 'Campus Health & First-Aid Center',
    category: 'university',
    phone: '',
    isPlaceholder: true,
    description: 'On-campus medical room, nurse station, and urgent first-aid coordination.',
    availability: 'Editable placeholder — add verified campus clinic number',
  },
  {
    id: 'univ-hostel',
    label: 'Hostel & Residence Chief Warden Desk',
    category: 'university',
    phone: '',
    isPlaceholder: true,
    description: 'After-hours residential safety, hostel gate support, and student welfare.',
    availability: 'Editable placeholder — add verified warden contact',
  },
  {
    id: 'nat-112',
    label: 'National Emergency Response (Police / Fire / Medical)',
    category: 'national',
    phone: '112',
    isPlaceholder: false,
    description: 'Unified emergency helpline across India for immediate police, fire, or life-safety dispatch.',
    availability: '24/7 National Helpline (Verify local carrier access)',
  },
  {
    id: 'nat-108',
    label: 'Emergency Medical & Ambulance Service',
    category: 'national',
    phone: '108',
    isPlaceholder: false,
    description: 'Toll-free emergency medical response and ambulance dispatch service.',
    availability: '24/7 National Helpline',
  },
  {
    id: 'nat-101',
    label: 'Fire & Rescue Emergency Service',
    category: 'national',
    phone: '101',
    isPlaceholder: false,
    description: 'Direct fire brigade and hazardous incident rescue response.',
    availability: '24/7 National Helpline',
  },
  {
    id: 'nat-181',
    label: "Women's Safety & Distress Helpline",
    category: 'national',
    phone: '181',
    isPlaceholder: false,
    description: "24-hour toll-free helpline for women's safety, counseling, and emergency support (also 1091).",
    availability: '24/7 National Helpline',
  },
  {
    id: 'nat-1930',
    label: 'National Cybercrime Financial Fraud Helpline',
    category: 'national',
    phone: '1930',
    isPlaceholder: false,
    description: 'Report UPI, banking, or online scams immediately (portal: cybercrime.gov.in).',
    availability: '24/7 Cybercrime Helpline',
  },
];

export const EMERGENCY_PROCEDURES: Array<{
  id: string;
  title: string;
  urgency: string;
  steps: string[];
}> = [
  {
    id: 'proc-upi',
    title: 'Suspected Financial Fraud or UPI Scam',
    urgency: 'Act within the first 30–60 minutes',
    steps: [
      'Stop all communication with the suspected scammer and do not authorize any further UPI PIN or OTP prompts.',
      'Call your bank’s official fraud helpline immediately to temporarily freeze your card, net banking, or UPI ID.',
      'Dial 1930 (National Cybercrime Helpline) and submit a complaint at cybercrime.gov.in with transaction IDs and timestamps.',
      'Save screenshots of chat logs, SMS messages, phone numbers, and bank transaction references as evidence.',
    ],
  },
  {
    id: 'proc-phish',
    title: 'Clicked a Phishing Link or Shared Account Password',
    urgency: 'Immediate account containment',
    steps: [
      'Disconnect or close the suspicious webpage immediately without entering additional information.',
      'From a clean browser tab, sign in to the official account and change your password right away.',
      'Revoke all active login sessions and enable app-based Multi-Factor Authentication (MFA).',
      'If your university SSO or student email was affected, notify your campus IT helpdesk immediately.',
    ],
  },
  {
    id: 'proc-safety',
    title: 'Harassment, Stalking, or Campus Personal Safety Threat',
    urgency: 'Prioritize physical safety first',
    steps: [
      'Move to a well-lit, populated campus area such as a main academic block, library desk, or security gate.',
      'Contact Campus Security or dial 112 / 181 (Women’s Safety Helpline) if you feel in immediate danger.',
      'Alert a trusted friend, hostel warden, or faculty mentor with your live location.',
      'Preserve abusive messages, call logs, or social media handles before blocking so authorities can investigate.',
    ],
  },
  {
    id: 'proc-medical',
    title: 'Medical Emergency or Fire Incident on Campus',
    urgency: 'Call official emergency responders first',
    steps: [
      'Dial 112 or 108 for an ambulance (or 101 for fire) and notify Campus Security to guide responders to your exact building/block.',
      'In case of fire, activate the nearest manual fire alarm call point and evacuate via stairs—never use elevators.',
      'Do not move an injured person unless they face immediate environmental danger (fire, electrical hazard).',
      'Provide clear location landmarks (campus gate number, block name, floor, and room number) to dispatchers.',
    ],
  },
];

export const DEMO_ACTIVITIES: ActivityRecord[] = [
  {
    id: 'demo-act-1',
    module: 'sms',
    title: 'Bank KYC Suspension Alert (Sample)',
    summary: 'Flagged shortlink, OTP/PAN mention, and 24-hour urgency window.',
    riskLevel: 'High',
    timestamp: '2026-12-04T21:15:00.000Z',
    isDemo: true,
  },
  {
    id: 'demo-act-2',
    module: 'internship',
    title: 'ApexTech Solutions Global (Sample)',
    summary: 'Detected Rs. 1,499 registration fee request and free @gmail.com recruiter email.',
    riskLevel: 'High',
    timestamp: '2026-12-04T19:40:00.000Z',
    isDemo: true,
  },
  {
    id: 'demo-act-3',
    module: 'email',
    title: 'Central Library Return Reminder (Sample)',
    summary: 'Institutional sender domain matched portal notice with no credential prompt.',
    riskLevel: 'Low',
    timestamp: '2026-12-04T16:10:00.000Z',
    isDemo: true,
  },
];

export const DEMO_QUIZ_ATTEMPTS: QuizAttempt[] = [
  {
    id: 'demo-quiz-1',
    category: 'Phishing',
    difficulty: 'Beginner',
    score: 4,
    total: 5,
    percentage: 80,
    timestamp: '2026-12-04T18:20:00.000Z',
    isDemo: true,
  },
];
