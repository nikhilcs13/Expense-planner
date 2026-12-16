# SpendWise — Student Expense Planner

SpendWise is a student budgeting app built with Next.js App Router, React, Tailwind CSS, Firebase, and Gemini. It records transactions, tracks budgets, shows live currency conversions, and answers questions about a user's expense data.

## Features

- Firebase Email/Password and Google authentication.
- Firebase Realtime Database storage isolated to `users/{uid}`.
- Transaction create, read, update, and delete, plus budget and account settings management.
- Restore sample transactions and budgets from Settings.
- Frankfurter exchange rates with loading, error, retry, and empty states on Overview and Settings.
- Gemini finance assistant powered by LangChain; the Gemini key stays on the server.
- Responsive Overview, Transactions, Budgets, Analytics, Settings, Account, and Login pages.

## Requirements

- Node.js 20 or later and npm.
- A Firebase project with Email/Password and Google sign-in providers enabled, and Realtime Database created.
- A Gemini API key for the assistant.

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in the web app values from Firebase Console → Project settings → Your apps. `NEXT_PUBLIC_FIREBASE_DATABASE_URL` is the Realtime Database URL.

3. Add `GEMINI_API_KEY` from Google AI Studio to `.env.local`. This key must remain server-only. `GEMINI_MODEL` is optional and defaults to `gemini-3.5-flash-lite`.

4. Publish `database.rules.json` to the Firebase Realtime Database. The rules restrict access to each signed-in user's own `users/{uid}` record.

5. Start the app:

   ```bash
   npm run dev
   ```

Open http://localhost:3000 and create an account. The first successful database connection initializes that user's data with the demonstration transactions and budgets. Each account is stored separately under `users/{uid}`.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Yes | Firebase web app API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Yes | Firebase Authentication domain |
| `NEXT_PUBLIC_FIREBASE_DATABASE_URL` | Yes | Realtime Database URL |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Yes | Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Recommended | Firebase project storage bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Recommended | Firebase messaging sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Yes | Firebase web app ID |
| `GEMINI_API_KEY` | For assistant | Private server key used by the chat route |
| `GEMINI_MODEL` | No | Gemini model override |

Frankfurter is a public API and does not require an API key.

## Security and privacy

Realtime Database rules are in `database.rules.json`; publish them with the Firebase CLI or paste them into the Firebase Console Rules tab. Do not use open database rules in production. Never commit `.env.local` or expose `GEMINI_API_KEY` to browser code. The assistant receives the transaction and budget summary included in the chat request so it can answer finance questions; avoid sending questions or data you do not want processed by Gemini.

## Build and deploy

```bash
npm run lint
npm run build
npm start
```

For Vercel, import this repository and add the Firebase variables and `GEMINI_API_KEY` in Project Settings → Environment Variables for each deployment environment. Deploy the Realtime Database rules before using the app.

**Deployed Vercel URL:** _Add the deployment URL here after deploying._

## Project structure

```text
src/
  app/
    account/page.js
    analytics/page.js
    api/chat/route.js
    budgets/page.js
    login/page.js
    settings/page.js
    transactions/page.js
    layout.js
  components/
    ChatWidget.js
    ExchangeRates.js
    Workspace.js
  context/
    AuthContext.js
    ExpenseContext.js
  lib/firebase.js
database.rules.json
```
