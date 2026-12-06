import {
  DEFAULT_EMERGENCY_CONTACTS,
  DEMO_ACTIVITIES,
  DEMO_QUIZ_ATTEMPTS,
} from '../data/sampleData';
import type { ActivityRecord, EmergencyContact, QuizAttempt } from '../types/safety';

const KEYS = {
  ACTIVITIES: 'safecampus_activities_v1',
  QUIZ_ATTEMPTS: 'safecampus_quiz_attempts_v1',
  EMERGENCY_CONTACTS: 'safecampus_emergency_contacts_v1',
  DEMO_DISMISSED: 'safecampus_demo_dismissed_v1',
};

export function loadActivities(): ActivityRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.ACTIVITIES);
    if (raw) {
      const parsed = JSON.parse(raw) as ActivityRecord[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
    const demoDismissed = localStorage.getItem(KEYS.DEMO_DISMISSED) === 'true';
    return demoDismissed ? [] : DEMO_ACTIVITIES;
  } catch {
    return DEMO_ACTIVITIES;
  }
}

export function saveActivity(record: ActivityRecord): ActivityRecord[] {
  const existing = loadActivities().filter((item) => !item.isDemo);
  const updated = [record, ...existing].slice(0, 30);
  try {
    localStorage.setItem(KEYS.ACTIVITIES, JSON.stringify(updated));
    localStorage.setItem(KEYS.DEMO_DISMISSED, 'true');
  } catch {
    // Ignore storage quota issues
  }
  return updated;
}

export function clearActivities(): ActivityRecord[] {
  try {
    localStorage.removeItem(KEYS.ACTIVITIES);
    localStorage.setItem(KEYS.DEMO_DISMISSED, 'true');
  } catch {
    // Ignore
  }
  return [];
}

export function restoreDemoData(): {
  activities: ActivityRecord[];
  quizAttempts: QuizAttempt[];
} {
  try {
    localStorage.removeItem(KEYS.ACTIVITIES);
    localStorage.removeItem(KEYS.QUIZ_ATTEMPTS);
    localStorage.removeItem(KEYS.DEMO_DISMISSED);
  } catch {
    // Ignore
  }
  return {
    activities: DEMO_ACTIVITIES,
    quizAttempts: DEMO_QUIZ_ATTEMPTS,
  };
}

export function loadQuizAttempts(): QuizAttempt[] {
  try {
    const raw = localStorage.getItem(KEYS.QUIZ_ATTEMPTS);
    if (raw) {
      const parsed = JSON.parse(raw) as QuizAttempt[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
    const demoDismissed = localStorage.getItem(KEYS.DEMO_DISMISSED) === 'true';
    return demoDismissed ? [] : DEMO_QUIZ_ATTEMPTS;
  } catch {
    return DEMO_QUIZ_ATTEMPTS;
  }
}

export function saveQuizAttempt(attempt: QuizAttempt): QuizAttempt[] {
  const existing = loadQuizAttempts().filter((item) => !item.isDemo);
  const updated = [attempt, ...existing].slice(0, 20);
  try {
    localStorage.setItem(KEYS.QUIZ_ATTEMPTS, JSON.stringify(updated));
    localStorage.setItem(KEYS.DEMO_DISMISSED, 'true');
  } catch {
    // Ignore
  }
  return updated;
}

export function loadEmergencyContacts(): EmergencyContact[] {
  try {
    const raw = localStorage.getItem(KEYS.EMERGENCY_CONTACTS);
    if (raw) {
      const parsed = JSON.parse(raw) as EmergencyContact[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to default
  }
  return DEFAULT_EMERGENCY_CONTACTS;
}

export function saveEmergencyContacts(contacts: EmergencyContact[]): void {
  try {
    localStorage.setItem(KEYS.EMERGENCY_CONTACTS, JSON.stringify(contacts));
  } catch {
    // Ignore
  }
}
