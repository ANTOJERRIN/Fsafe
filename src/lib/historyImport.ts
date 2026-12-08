import type { ActivityRecord, QuizAttempt } from '../types/safety';
import { accountRecordId } from './recordId';

export async function prepareHistoryImport(userId: string, activities: ActivityRecord[], attempts: QuizAttempt[]) {
  const activityRows = await Promise.all(activities.filter(row => !row.isDemo).map(async row => ({
    id: await accountRecordId(userId, 'activity', row.id), user_id: userId,
    module: row.module, summary: 'Safety analysis completed.', risk_level: row.riskLevel, created_at: row.timestamp,
  })));
  const quizRows = await Promise.all(attempts.filter(row => !row.isDemo).map(async row => ({
    id: await accountRecordId(userId, 'quiz', row.id), user_id: userId,
    category: row.category, difficulty: row.difficulty, score: row.score, total: row.total, created_at: row.timestamp,
  })));
  return { activityRows, quizRows };
}
