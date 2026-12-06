/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import Footer from './components/Footer';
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
  const [activities, setActivities] = useState<ActivityRecord[]>(() => loadActivities());
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>(() => loadQuizAttempts());
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>(() =>
    loadEmergencyContacts()
  );

  const handleRecordActivity = (record: ActivityRecord) => {
    const updated = saveActivity(record);
    setActivities(updated);
    setQuizAttempts(loadQuizAttempts());
  };

  const handleSaveQuizAttempt = (attempt: QuizAttempt) => {
    const updated = saveQuizAttempt(attempt);
    setQuizAttempts(updated);
    setActivities(loadActivities());
  };

  const handleClearHistory = () => {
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

  const handleSaveContacts = (updated: EmergencyContact[]) => {
    saveEmergencyContacts(updated);
    setEmergencyContacts(updated);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F8FD] text-[#0B162C]">
      <Navbar currentPage={currentPage} onNavigate={setCurrentPage} />

      <main className="flex-1">
        {currentPage === 'home' && <LandingPage onNavigate={setCurrentPage} />}
        {currentPage === 'dashboard' && (
          <DashboardPage
            activities={activities}
            quizAttempts={quizAttempts}
            onNavigate={setCurrentPage}
            onClearHistory={handleClearHistory}
            onRestoreDemo={handleRestoreDemo}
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
