import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  analyzeEmailWithAI,
  analyzeInternshipWithAI,
  analyzeSmsWithAI,
  generateQuizWithAI,
} from './server/analyzer.ts';
import type { QuizCategory, QuizDifficulty } from './src/types/safety.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_CATEGORIES: QuizCategory[] = [
  'Phishing',
  'Password Safety',
  'Online Scams',
  'Social Media Safety',
  'Internship Fraud',
  'Cybersecurity Basics',
];

const ALLOWED_DIFFICULTIES: QuizDifficulty[] = ['Beginner', 'Intermediate', 'Advanced'];

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '100kb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'SafeCampus AI' });
  });

  // SMS Analysis
  app.post('/api/analyze/sms', async (req, res) => {
    try {
      const { message } = req.body ?? {};
      if (typeof message !== 'string' || message.trim().length < 5) {
        res.status(400).json({ error: 'Please enter an SMS message of at least 5 characters.' });
        return;
      }
      if (message.length > 5000) {
        res.status(400).json({ error: 'SMS message exceeds the 5,000-character analysis limit.' });
        return;
      }

      const result = await analyzeSmsWithAI(message.trim());
      res.json(result);
    } catch (err) {
      console.error('Error in /api/analyze/sms:', err);
      res.status(500).json({ error: 'Unable to complete SMS analysis right now. Please try again.' });
    }
  });

  // Internship Offer Analysis
  app.post('/api/analyze/internship', async (req, res) => {
    try {
      const {
        companyName = '',
        recruiterName = '',
        role = '',
        stipend = '',
        fee = '',
        email = '',
        websiteLink = '',
        description = '',
      } = req.body ?? {};

      if (typeof companyName !== 'string' || !companyName.trim()) {
        res.status(400).json({ error: 'Company name is required.' });
        return;
      }
      if (typeof role !== 'string' || !role.trim()) {
        res.status(400).json({ error: 'Internship role is required.' });
        return;
      }
      if (typeof description !== 'string' || description.trim().length < 10) {
        res.status(400).json({ error: 'Please include an offer description of at least 10 characters.' });
        return;
      }

      const result = await analyzeInternshipWithAI({
        companyName: String(companyName).slice(0, 200).trim(),
        recruiterName: String(recruiterName).slice(0, 200).trim(),
        role: String(role).slice(0, 200).trim(),
        stipend: String(stipend).slice(0, 120).trim(),
        fee: String(fee).slice(0, 120).trim(),
        email: String(email).slice(0, 200).trim(),
        websiteLink: String(websiteLink).slice(0, 500).trim(),
        description: String(description).slice(0, 5000).trim(),
      });

      res.json(result);
    } catch (err) {
      console.error('Error in /api/analyze/internship:', err);
      res.status(500).json({ error: 'Unable to complete internship offer analysis right now. Please try again.' });
    }
  });

  // Phishing Email Analysis
  app.post('/api/analyze/email', async (req, res) => {
    try {
      const { senderEmail = '', subject = '', content = '', links = '' } = req.body ?? {};

      if (typeof senderEmail !== 'string' || !senderEmail.trim()) {
        res.status(400).json({ error: 'Sender email address is required.' });
        return;
      }
      if (typeof subject !== 'string' || !subject.trim()) {
        res.status(400).json({ error: 'Email subject is required.' });
        return;
      }
      if (typeof content !== 'string' || content.trim().length < 10) {
        res.status(400).json({ error: 'Please paste email content of at least 10 characters.' });
        return;
      }

      const result = await analyzeEmailWithAI({
        senderEmail: String(senderEmail).slice(0, 250).trim(),
        subject: String(subject).slice(0, 300).trim(),
        content: String(content).slice(0, 8000).trim(),
        links: String(links).slice(0, 2000).trim(),
      });

      res.json(result);
    } catch (err) {
      console.error('Error in /api/analyze/email:', err);
      res.status(500).json({ error: 'Unable to complete email analysis right now. Please try again.' });
    }
  });

  // Quiz Generator
  app.post('/api/quiz/generate', async (req, res) => {
    try {
      const { category, difficulty, count = 5 } = req.body ?? {};

      const validCategory: QuizCategory = ALLOWED_CATEGORIES.includes(category)
        ? category
        : 'Phishing';
      const validDifficulty: QuizDifficulty = ALLOWED_DIFFICULTIES.includes(difficulty)
        ? difficulty
        : 'Beginner';
      const validCount = typeof count === 'number' ? count : 5;

      const quiz = await generateQuizWithAI(validCategory, validDifficulty, validCount);
      res.json(quiz);
    } catch (err) {
      console.error('Error in /api/quiz/generate:', err);
      res.status(500).json({ error: 'Unable to generate quiz questions right now. Please try again.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SafeCampus AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
