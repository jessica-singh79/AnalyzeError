# n8n Error Analyzer

> AI-powered Chrome extension that explains n8n workflow errors in 30 seconds instead of 20 minutes.

## The Problem

n8n workflow errors are cryptic:
- ❌ "Authorization failed" - but WHICH credentials?
- ❌ "Request failed" - but WHY?
- ❌ Generic error messages with no actionable fixes

Result: You waste 20+ minutes Googling, asking ChatGPT, and guessing.

## The Solution

Click extension → Get instant AI analysis in 30 seconds:
- ✅ What happened (plain English)
- ✅ Why it happened (root cause)
- ✅ Will retrying help? (Yes/No + explanation)
- ✅ How to fix (step-by-step with specific UI elements)
- ✅ Prevention tips

## Tech Stack

- **Backend API:** Node.js + Express + OpenAI GPT-4o-mini
- **Hosting:** Vercel (serverless)
- **Frontend:** Chrome Extension (Manifest V3)
- **Cost:** $0.0002 per analysis (~$2/month for 100+ users)

## How It Works
```
n8n Error → Chrome Extension → Backend API → OpenAI → Actionable Fixes
```

1. Extension detects error on n8n page
2. Extracts error details (node, message, HTTP status)
3. Sends to backend API
4. AI analyzes with custom prompts
5. Returns structured response in 30 seconds

## Demo

Posted on LinkedIn

## Performance

- **Analysis Time:** 2-3 seconds
- **Cost per Request:** $0.0002 (0.02 cents)
- **Build Time:** 7 hours over 2 days
- **Time Saved:** 20 minutes → 30 seconds per error

## Installation

Coming soon to Chrome Web Store.

For developers:
```bash
# Clone repo
git clone https://github.com/jessica-singh79/AnalyzeError.git

# Install backend dependencies
cd backend
npm install

# Set up environment variables
# Add OPENAI_API_KEY to .env

# Run locally
npm start
```

## Built By

**Jessica Singh**  
Applications Administrator | Data Analytics | Building AI-Powered Tools

- LinkedIn: https://www.linkedin.com/in/jessicasingh1998/




---

⭐ If this saved you time, please star the repo!
