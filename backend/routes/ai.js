const express = require('express');
const router = express.Router();
const {
  PROMPT_OPTIMIZATION_REPORT,
  generateCareerChatReply,
  optimizeResumeBullets,
} = require('../services/geminiService');

// @route   GET /api/ai/prompt-info
// @desc    Inspect Gen AI model, prompt versions, and prompt optimization metrics
// @access  Public
router.get('/prompt-info', (req, res) => {
  res.json({
    success: true,
    gemini_configured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()),
    ...PROMPT_OPTIMIZATION_REPORT,
  });
});

// @route   POST /api/ai/chat
// @desc    Gen AI Career Assistant powered by Gemini API (with grounded v2 prompt)
// @access  Public
router.post('/chat', async (req, res) => {
  try {
    const { message, history = [], promptVersion = 'v2_optimized' } = req.body || {};
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Message is required',
      });
    }

    const result = await generateCareerChatReply(message.trim().slice(0, 1000), history, promptVersion);
    res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error('Gemini chat error:', error);
    res.status(500).json({
      success: false,
      error: 'AI chat service error',
    });
  }
});

// @route   POST /api/ai/optimize-bullets
// @desc    Gen AI Truthful Resume Bullet Optimizer powered by Gemini API
// @access  Public
router.post('/optimize-bullets', async (req, res) => {
  try {
    const { bullets, jobDescription, promptVersion = 'v2_optimized' } = req.body || {};
    if (!bullets || !bullets.trim() || !jobDescription || !jobDescription.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Both resume bullets and job description are required',
      });
    }

    const result = await optimizeResumeBullets(bullets.trim(), jobDescription.trim(), promptVersion);
    res.json(result);
  } catch (error) {
    console.error('Gemini optimize-bullets error:', error);
    res.status(500).json({
      success: false,
      error: 'AI resume optimization error',
    });
  }
});

module.exports = router;
