import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.post('/analyze-error', async (req, res) => {
  try {
    const {
      workflow,
      node,
      nodeType,
      errorMessage,
      httpStatus,
      stack,
      executionId,
      timestamp
    } = req.body;

    if (!workflow || !node || !nodeType || !errorMessage) {
      return res.status(400).json({
        error: 'Missing required fields: workflow, node, nodeType, errorMessage'
      });
    }

    const prompt = `You are an expert n8n workflow automation debugger with deep knowledge of APIs, authentication, and common integration issues.

Analyze this n8n workflow error:
- Workflow/Task: ${workflow}
- Failed Node: ${node}
- Node Type: ${nodeType || 'Unknown'}
- Error Message: ${errorMessage}
- HTTP Status: ${httpStatus || 'N/A'}

Provide a detailed, actionable analysis in this EXACT format:

**What happened:** [One clear sentence explaining the error]

**Why it happened:** [2-3 specific reasons this error occurs. Be concrete - mention specific things like "API key format", "token expiration", "incorrect auth header type", etc.]

**Will retrying help?** [Yes/No + brief explanation. If No, explain why. If Yes, explain when/how]

**How to fix:** [3-5 numbered, specific steps. Include things like "Click the node → Settings → Authentication", "Check if your token starts with 'Bearer'", "Verify the API endpoint URL", etc.]

**Prevention:** [1-2 concrete tips to avoid this in the future]

CRITICAL RULES:
- Be SPECIFIC, not generic
- Mention actual UI elements ("Settings tab", "Credentials dropdown")
- Reference specific technical details (auth types, header formats, common API patterns)
- If it's an auth error, explain WHICH auth method might be wrong
- If it's a 404, explain what resource is missing
- If it's a timeout, give actual timeout values to try
- Use real examples
- Do NOT say generic things like "verify credentials" without explaining HOW`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    });

    const analysis = completion.choices[0].message.content;

    res.json({
      success: true,
      analysis,
      metadata: {
        workflow,
        node,
        nodeType,
        executionId,
        timestamp: timestamp || new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error analyzing:', error);

    if (error.code === 'insufficient_quota') {
      return res.status(402).json({
        error: 'OpenAI API quota exceeded',
        message: error.message
      });
    }

    if (error.status === 401) {
      return res.status(500).json({
        error: 'OpenAI API authentication failed',
        message: 'Invalid API key'
      });
    }

    res.status(500).json({
      error: 'Failed to analyze error',
      message: error.message
    });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// For local development
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`🚀 Error Analysis API running on http://localhost:${PORT}`);
    console.log(`📊 POST /analyze-error - Analyze n8n workflow errors`);
    console.log(`💚 GET /health - Health check`);
  });
}

// Export for Vercel serverless
export default app;
