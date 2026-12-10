import { requireSupabase } from './supabase';
import type { ActivityRecord, QuizAttempt } from '../types/safety';
import { prepareHistoryImport } from './historyImport';

export async function importLocalHistory(userId: string, activities: ActivityRecord[], attempts: QuizAttempt[]) {
  const db = requireSupabase();
  const { activityRows, quizRows } = await prepareHistoryImport(userId, activities, attempts);
  if (activityRows.length) {
    const { error } = await db.from('activities').upsert(activityRows, { onConflict: 'id', ignoreDuplicates: true });
    if (error) throw error;
  }
  if (quizRows.length) {
    const { error } = await db.from('quiz_attempts').upsert(quizRows, { onConflict: 'id', ignoreDuplicates: true });
    if (error) throw error;
  }
}

export async function loadCloudHistory(userId: string) {
  const db = requireSupabase();
  const [activityResult, quizResult] = await Promise.all([
    db.from('activities').select('id,module,summary,risk_level,created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(30).abortSignal(AbortSignal.timeout(15_000)),
    db.from('quiz_attempts').select('id,category,difficulty,score,total,created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(20).abortSignal(AbortSignal.timeout(15_000)),
  ]);
  if (activityResult.error) throw activityResult.error;
  if (quizResult.error) throw quizResult.error;
  const activities = (activityResult.data ?? []).map(row => ({ id: row.id, module: row.module, title: `${row.module.toUpperCase()} analysis`, summary: row.summary, riskLevel: row.risk_level, timestamp: row.created_at })) as ActivityRecord[];
  const quizAttempts = (quizResult.data ?? []).map(row => ({ id: row.id, category: row.category, difficulty: row.difficulty, score: row.score, total: row.total, percentage: Math.round(row.score / row.total * 100), timestamp: row.created_at })) as QuizAttempt[];
  return { activities, quizAttempts };
}

export async function saveCloudActivity(userId: string, record: ActivityRecord) {
  // Store no message text, links, sender, or free-form model output in cloud history.
  const { error } = await requireSupabase().from('activities').insert({ user_id: userId, module: record.module, summary: 'Safety analysis completed.', risk_level: record.riskLevel });
  if (error) throw error;
}

export async function saveCloudQuiz(userId: string, attempt: QuizAttempt) {
  const { error } = await requireSupabase().from('quiz_attempts').insert({ user_id: userId, category: attempt.category, difficulty: attempt.difficulty, score: attempt.score, total: attempt.total });
  if (error) throw error;
}

export async function clearCloudHistory(userId: string) {
  const db = requireSupabase();
  // Each operation is separately scoped. A partial failure is surfaced to the user.
  const activities = await db.from('activities').delete().eq('user_id', userId);
  if (activities.error) throw activities.error;
  const quizzes = await db.from('quiz_attempts').delete().eq('user_id', userId);
  if (quizzes.error) throw quizzes.error;
}
