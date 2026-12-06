import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Info,
  Loader2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import type {
  AnalysisSource,
  QuizAttempt,
  QuizCategory,
  QuizDifficulty,
  QuizGenerateResponse,
  QuizQuestion,
} from '../types/safety';

interface QuizPageProps {
  quizAttempts: QuizAttempt[];
  onSaveAttempt: (attempt: QuizAttempt) => void;
}

const CATEGORIES: QuizCategory[] = [
  'Phishing',
  'Password Safety',
  'Online Scams',
  'Social Media Safety',
  'Internship Fraud',
  'Cybersecurity Basics',
];

const DIFFICULTIES: QuizDifficulty[] = ['Beginner', 'Intermediate', 'Advanced'];

export default function QuizPage({ quizAttempts, onSaveAttempt }: QuizPageProps) {
  const [category, setCategory] = useState<QuizCategory>('Phishing');
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('Beginner');
  const [questionCount, setQuestionCount] = useState<number>(5);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [analysisSource, setAnalysisSource] = useState<AnalysisSource>('ai-assisted');
  const [fallbackNotice, setFallbackNotice] = useState<string | undefined>(undefined);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const startQuiz = async () => {
    setLoading(true);
    setError(null);
    setFinished(false);
    setCurrentIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);

    try {
      const response = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, difficulty, count: questionCount }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not generate quiz.');
      }

      const payload = data as QuizGenerateResponse;
      setQuestions(payload.questions);
      setAnalysisSource(payload.analysisSource);
      setFallbackNotice(payload.fallbackNotice);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load quiz questions right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (optionIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionIdx);
    const activeQuestion = questions[currentIndex];
    if (activeQuestion && optionIdx === activeQuestion.correctIndex) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      const total = questions.length;
      const percentage = Math.round((correctCount / total) * 100);
      setFinished(true);
      onSaveAttempt({
        id: `quiz-${Date.now()}`,
        category,
        difficulty,
        score: correctCount,
        total,
        percentage,
        timestamp: new Date().toISOString(),
      });
    }
  };

  const resetToSetup = () => {
    setQuestions([]);
    setFinished(false);
    setSelectedOption(null);
    setCurrentIndex(0);
    setCorrectCount(0);
    setError(null);
  };

  const currentQuestion = questions[currentIndex];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0D9488]">
          <Award className="h-4 w-4" aria-hidden="true" />
          <span>Module 05 · Interactive Security Practice</span>
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B162C] sm:text-3xl">
          Cybersecurity Awareness Quiz Generator
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
          Choose a topic and difficulty level to generate student-focused scenarios with immediate answer explanations and local score tracking.
        </p>
      </div>

      {/* Setup Screen */}
      {questions.length === 0 && !loading && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
          <div className="space-y-3">
            <h2 className="font-display text-sm font-semibold text-[#0B162C]">
              1. Select Cybersecurity Category
            </h2>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[44px] rounded-lg border px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                      active
                        ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] font-semibold'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-3">
              <h2 className="font-display text-sm font-semibold text-[#0B162C]">
                2. Difficulty Level
              </h2>
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                {DIFFICULTIES.map((diff) => {
                  const active = difficulty === diff;
                  return (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setDifficulty(diff)}
                      className={`flex-1 min-h-[38px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-white text-[#0B162C] shadow-xs'
                          : 'text-slate-600 hover:text-[#0B162C]'
                      }`}
                    >
                      {diff}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-sm font-semibold text-[#0B162C]">
                3. Number of Questions
              </h2>
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                {[5, 8].map((count) => {
                  const active = questionCount === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setQuestionCount(count)}
                      className={`flex-1 min-h-[38px] rounded-md px-3 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
                        active
                          ? 'bg-white text-[#0B162C] shadow-xs'
                          : 'text-slate-600 hover:text-[#0B162C]'
                      }`}
                    >
                      {count} Questions
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-2">
            <button
              type="button"
              onClick={startQuiz}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
            >
              <span>Generate &amp; Start Quiz</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* Loading State */}
      {loading && (
        <div
          aria-live="polite"
          className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2"
        >
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#2563EB]" aria-hidden="true" />
          <p className="font-display text-sm font-semibold text-[#0B162C]">
            Preparing {difficulty} {category} quiz...
          </p>
        </div>
      )}

      {/* Active Quiz Question */}
      {!loading && questions.length > 0 && !finished && currentQuestion && (
        <section className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="border-b border-slate-200 bg-[#F8FAFC] px-6 py-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span>
                {category}
                <span aria-hidden="true"> · </span>
                {difficulty}
                <span aria-hidden="true"> · </span>
                {analysisSource === 'ai-assisted' ? 'AI-Generated' : 'Curated Bank'}
              </span>
              <span className="font-mono font-semibold text-[#0B162C] tabular-nums">
                Question {currentIndex + 1} of {questions.length}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-[#2563EB] transition-all duration-200"
                style={{
                  width: `${Math.round(((currentIndex + (selectedOption !== null ? 1 : 0)) / questions.length) * 100)}%`,
                }}
              />
            </div>
          </div>

          {fallbackNotice && (
            <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-6 py-2.5 text-xs text-slate-600">
              <Info className="h-3.5 w-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
              <span>{fallbackNotice}</span>
            </div>
          )}

          <div className="p-6 space-y-6">
            <h2 className="font-display text-lg font-bold leading-snug text-[#0B162C]">
              {currentQuestion.question}
            </h2>

            <div className="space-y-3">
              {currentQuestion.options.map((option, idx) => {
                const answered = selectedOption !== null;
                const isSelected = selectedOption === idx;
                const isCorrect = currentQuestion.correctIndex === idx;

                let btnStyle =
                  'border-slate-200 bg-white text-[#0B162C] hover:border-[#2563EB] hover:bg-[#F8FBFF]';
                if (answered) {
                  if (isCorrect) {
                    btnStyle = 'border-teal-600 bg-teal-50 text-teal-950 font-semibold';
                  } else if (isSelected && !isCorrect) {
                    btnStyle = 'border-red-500 bg-red-50 text-red-950';
                  } else {
                    btnStyle = 'border-slate-200 bg-slate-50 text-slate-500';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors ${btnStyle}`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 font-mono text-xs font-semibold opacity-75">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span>{option}</span>
                    </div>
                    {answered && isCorrect && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
                    )}
                    {answered && isSelected && !isCorrect && (
                      <XCircle className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedOption !== null && (
              <div className="rounded-lg border border-slate-200 bg-[#F4F8FF] p-4 space-y-3">
                <p className="font-display text-sm font-bold text-[#0B162C]">
                  {selectedOption === currentQuestion.correctIndex
                    ? 'Correct Answer'
                    : 'Not Quite — Here Is Why'}
                </p>
                <p className="text-sm leading-relaxed text-slate-700">
                  {currentQuestion.explanation}
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0B162C] px-5 py-2 text-sm font-semibold text-white hover:bg-[#16284C]"
                  >
                    <span>
                      {currentIndex + 1 < questions.length
                        ? 'Next Question'
                        : 'View Final Score'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Quiz Final Summary */}
      {!loading && finished && questions.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-8 shadow-xs space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6">
            <div>
              <p className="text-xs font-semibold text-[#0D9488]">
                {category} · {difficulty}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#0B162C]">
                Quiz Completed
              </h2>
            </div>
            <div className="text-left sm:text-right">
              <p className="font-mono text-4xl font-bold text-[#2563EB] tabular-nums">
                {Math.round((correctCount / questions.length) * 100)}%
              </p>
              <p className="text-sm font-medium text-slate-600 tabular-nums">
                {correctCount} out of {questions.length} correct
              </p>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-700">
            {correctCount / questions.length >= 0.8
              ? 'Strong digital safety judgment. Keep verifying links, sender domains, and unexpected requests independently.'
              : 'Good practice session. Review the explanations above and try another category or retake this quiz to reinforce key patterns.'}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={startQuiz}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Retake Quiz</span>
            </button>
            <button
              type="button"
              onClick={resetToSetup}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0B162C] hover:bg-slate-50"
            >
              <span>Choose Another Category</span>
            </button>
          </div>
        </section>
      )}

      {/* Previous Quiz Attempts History */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="font-display text-base font-bold text-[#0B162C]">
            Previous Quiz Attempts
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {quizAttempts.length} saved locally
          </span>
        </div>

        {quizAttempts.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm text-slate-500">
            Complete a quiz above to save your score history in this browser.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Difficulty</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3 text-right">Score</th>
                  <th className="px-6 py-3 text-right">Percentage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {quizAttempts.map((attempt) => (
                  <tr key={attempt.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-medium text-[#0B162C]">
                      {attempt.category}
                      {attempt.isDemo && (
                        <span className="ml-2 text-xs font-normal text-slate-500">
                          (Demo Data)
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">{attempt.difficulty}</td>
                    <td className="px-6 py-3.5 text-slate-500 tabular-nums">
                      {new Date(attempt.timestamp).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono text-slate-700 tabular-nums">
                      {attempt.score}/{attempt.total}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono font-bold text-[#0B162C] tabular-nums">
                      {attempt.percentage}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
