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

    const prompt = `You are a senior automation engineer debugging an n8n workflow.

Given this error:
- Workflow: ${workflow}
- Failed Node: ${node} (type: ${nodeType})
- Error: ${errorMessage}
- HTTP Status: ${httpStatus || 'N/A'}
- Execution ID: ${executionId || 'N/A'}

Respond in this exact format:

**What happened:** [1 sentence]
**Why it happened:** [1-2 sentences]
**Will retrying help?** [Yes/No + why]
**How to fix:** [Specific steps]
**Prevention:** [One improvement]

Be concise. No fluff.`;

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
