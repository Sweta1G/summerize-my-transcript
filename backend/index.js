import nodemailer from 'nodemailer';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();


const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Backend is running');
});

import { summarizeWithGroq } from './groq.js';
// POST /summarize: Accepts transcript and prompt, returns a real AI summary
app.post('/summarize', async (req, res) => {
  const { transcript, prompt } = req.body;
  if (!transcript || !prompt) {
    return res.status(400).json({ error: 'Transcript and prompt are required.' });
  }
  // Truncate transcript to ~8000 characters (~2000 tokens) to fit Groq's free tier
  const maxChars = 8000;
  let safeTranscript = transcript;
  if (transcript.length > maxChars) {
    safeTranscript = transcript.slice(0, maxChars);
  }
  try {
    const summary = await summarizeWithGroq(safeTranscript, prompt);
    res.json({ summary });
  } catch (err) {
    console.error('Error in /summarize:', err.response?.data || err.message || err);
    res.status(500).json({ error: 'Failed to generate summary.', details: err.response?.data || err.message || err });
  }
});

// POST /send-email: Accepts email and summary, sends the summary via email
app.post('/send-email', async (req, res) => {
  const { email, summary } = req.body;
  if (!email || !summary) {
    return res.status(400).json({ error: 'Email and summary are required.' });
  }
  try {
    // Configure your SMTP transport (use environment variables in production)
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'AI Meeting Summary',
      text: summary
    });
    console.log('Email sent:', info);
    res.json({ message: 'Email sent!' });
  } catch (err) {
    console.error('Error in /send-email:', err.response?.data || err.message || err);
    res.status(500).json({ error: 'Failed to send email.', details: err.response?.data || err.message || err });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
