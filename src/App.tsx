/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { clearCloudHistory, importLocalHistory, loadCloudHistory, saveCloudActivity, saveCloudQuiz } from './lib/cloudHistory';
import { loadCloudContacts, saveCloudContacts } from './lib/cloudContacts';
import { DEFAULT_EMERGENCY_CONTACTS } from './data/sampleData';
import Footer from './components/Footer';
import AccountPanel from './components/AccountPanel';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import EmailAnalyzerPage from './pages/EmailAnalyzerPage';
import EmergencyHelpPage from './pages/EmergencyHelpPage';
import InternshipCheckerPage from './pages/InternshipCheckerPage';
import LandingPage from './pages/LandingPage';
import QuizPage from './pages/QuizPage';
import SmsAnalyzerPage from './pages/SmsAnalyzerPage';
import type {
  ActivityRecord,
  AppPage,
  EmergencyContact,
  QuizAttempt,
} from './types/safety';
import {
  clearActivities,
  loadActivities,
  loadEmergencyContacts,
  loadQuizAttempts,
  restoreDemoData,
  saveActivity,
  saveEmergencyContacts,
  saveQuizAttempt,
} from './utils/storage';

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [session, setSession] = useState<Session | null>(null);
  const [cloudError, setCloudError] = useState('');
  const [importing, setImporting] = useState(false);
  const [importNotice, setImportNotice] = useState('');
  const [contactsLoading, setContactsLoading] = useState(false);
  const activeUser = useRef<string | null>(null);
  const handleSession = useCallback((next: Session | null) => {
    activeUser.current = next?.user.id ?? null;
    setSession(next);
  }, []);
  const userId = session?.user.id ?? null;
  const [activities, setActivities] = useState<ActivityRecord[]>(() => loadActivities());
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>(() => loadQuizAttempts());
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>(() =>
    loadEmergencyContacts()
  );

  useEffect(() => {
    activeUser.current = userId;
    setCloudError('');
    setImportNotice('');
    if (!userId) {
      setActivities(loadActivities());
      setQuizAttempts(loadQuizAttempts());
      setEmergencyContacts(loadEmergencyContacts());
      setContactsLoading(false);
      return;
    }
    setActivities([]);
    setQuizAttempts([]);
    setEmergencyContacts(DEFAULT_EMERGENCY_CONTACTS);
    setContactsLoading(true);
    void loadCloudContacts(userId).then(contacts => {
      if (activeUser.current === userId) { setEmergencyContacts(contacts); setContactsLoading(false); }
    }).catch(() => {
      if (activeUser.current === userId) setCloudError('Could not load saved contacts. Try reloading before editing them.');
    });
    loadCloudHistory(userId).then(data => {
      if (activeUser.current === userId) { setActivities(data.activities); setQuizAttempts(data.quizAttempts); }
    }).catch(() => {
      if (activeUser.current === userId) setCloudError('Could not load account history. Check your connection and database setup.');
    });
    return () => { activeUser.current = null; };
  }, [userId]);

  const refreshCloud = async (id: string) => {
    const data = await loadCloudHistory(id);
    if (activeUser.current === id) { setActivities(data.activities); setQuizAttempts(data.quizAttempts); setCloudError(''); }
  };

  const handleRecordActivity = (record: ActivityRecord) => {
    if (userId) {
      void saveCloudActivity(userId, record).then(() => refreshCloud(userId)).catch(() => {
        if (activeUser.current === userId) setCloudError('The check completed, but its history could not be saved to your account.');
      });
      return;
    }
    const updated = saveActivity(record);
    setActivities(updated);
    setQuizAttempts(loadQuizAttempts());
  };

  const handleSaveQuizAttempt = (attempt: QuizAttempt) => {
    if (userId) {
      void saveCloudQuiz(userId, attempt).then(() => refreshCloud(userId)).catch(() => {
        if (activeUser.current === userId) setCloudError('The quiz completed, but its score could not be saved to your account.');
      });
      return;
    }
    const updated = saveQuizAttempt(attempt);
    setQuizAttempts(updated);
    setActivities(loadActivities());
  };

  const handleClearHistory = () => {
    if (userId) {
      void clearCloudHistory(userId).then(() => refreshCloud(userId)).catch(() => {
        if (activeUser.current === userId) setCloudError('Could not clear all account history. Some records may have been removed; reload to check.');
      });
      return;
    }
    clearActivities();
    localStorage.removeItem('safecampus_quiz_attempts_v1');
    setActivities([]);
    setQuizAttempts([]);
  };

  const handleRestoreDemo = () => {
    const restored = restoreDemoData();
    setActivities(restored.activities);
    setQuizAttempts(restored.quizAttempts);
  };

  const handleImport = async () => {
    if (!userId || importing) return;
    setImporting(true);
    setImportNotice('');
    try {
      await importLocalHistory(userId, loadActivities(), loadQuizAttempts());
      await refreshCloud(userId);
      if (activeUser.current === userId) setImportNotice('Local history imported. Demo records were excluded. Browser copies are still available.');
    } catch {
      if (activeUser.current === userId) setImportNotice('Import could not finish. You can retry safely; existing imports will not be duplicated.');
    } finally { setImporting(false); }
  };

  const handleSaveContacts = async (updated: EmergencyContact[]) => {
    if (userId) {
      await saveCloudContacts(userId, updated);
      if (activeUser.current === userId) setEmergencyContacts(updated);
      return;
    }
    saveEmergencyContacts(updated);
    setEmergencyContacts(updated);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F8FD] text-[#0B162C]">
      <Navbar currentPage={currentPage} onNavigate={setCurrentPage} />
      <AccountPanel onSession={handleSession} />
      {cloudError && <div role="alert" className="bg-amber-100 px-4 py-3 text-center text-sm text-amber-950">{cloudError}</div>}
      {userId && currentPage === 'dashboard' && <div className="mx-auto w-full max-w-7xl px-4 pt-5 text-sm">
        <p>Import this browser’s safety checks and quiz scores into your account. Only generic summaries and scores are uploaded.</p>
        <button disabled={importing} onClick={handleImport} className="mt-2 rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white disabled:opacity-50">{importing ? 'Importing…' : 'Import local history'}</button>
        {importNotice && <p role="status" className="mt-2">{importNotice}</p>}
      </div>}

      <main className="flex-1">
        {currentPage === 'home' && <LandingPage onNavigate={setCurrentPage} />}
        {currentPage === 'dashboard' && (
          <DashboardPage
            activities={activities}
            quizAttempts={quizAttempts}
            onNavigate={setCurrentPage}
            onClearHistory={handleClearHistory}
            onRestoreDemo={handleRestoreDemo}
            cloudMode={!!userId}
          />
        )}
        {currentPage === 'sms' && (
          <SmsAnalyzerPage onRecordActivity={handleRecordActivity} />
        )}
        {currentPage === 'internship' && (
          <InternshipCheckerPage onRecordActivity={handleRecordActivity} />
        )}
        {currentPage === 'email' && (
          <EmailAnalyzerPage onRecordActivity={handleRecordActivity} />
        )}
        {currentPage === 'emergency' && (
          <EmergencyHelpPage
            key={userId ?? 'guest'}
            cloudMode={!!userId}
            loading={contactsLoading}
            contacts={emergencyContacts}
            onSaveContacts={handleSaveContacts}
          />
        )}
        {currentPage === 'quiz' && (
          <QuizPage
            quizAttempts={quizAttempts}
            onSaveAttempt={handleSaveQuizAttempt}
          />
        )}
      </main>

      <Footer onNavigate={setCurrentPage} />
    </div>
  );
}
