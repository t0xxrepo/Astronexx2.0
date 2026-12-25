# AstroNexx 2.0 (Secure Vercel Build)

## Files Included
- `index.html` - Minified frontend (no API key, no model name, no system prompt, no comments)
- `styles.css` - Minified styles
- `app.js` - Minified frontend logic (calls `/api/chat`, auto-compresses images > 700 KB, blocks right-click/DevTools shortcuts outside input boxes)
- `api/chat.js` - Vercel Serverless Function (holds model, system prompts, and reads `process.env.GEMINI_API_KEY`)
- `vercel.json` - Security response headers
- `.env.example` - Template for environment variable names (empty, safe to keep)
- `.gitignore` - Prevents committing `.env` files to GitHub

## Deploy Steps (Vercel)
1. Delete the old exposed API key in Google AI Studio -> API Keys, and create a NEW key.
2. Upload/push all files from this folder to your GitHub repo (keep the `api/` folder structure intact).
3. In Vercel Dashboard -> Project -> Settings -> Environment Variables, add:
   - Name: `GEMINI_API_KEY`
   - Value: (your NEW Gemini API key)
   - Type: `Secret`
   - Environment: `Production` (and `Preview` if you use preview links)
4. Click Save, then Redeploy your latest deployment.

## Optional Domain Lock
After deployment works, you can restrict `/api/chat` so only your domain can call it:
- Add Environment Variable `ALLOWED_ORIGIN` = `https://your-exact-domain.vercel.app` (comma-separate multiple URLs, no trailing slash).
- Redeploy.
