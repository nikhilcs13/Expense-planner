# SpendWise – Student Expense Tracking and Budget Management

SpendWise helps students record daily transactions, understand spending patterns, and plan monthly budgets with a clean, responsive dashboard.

## Problem statement

Small day-to-day purchases can add up, while students often lack a simple way to see where their money goes. SpendWise brings transaction tracking, budgeting, and visual summaries together in one frontend application.

## Objectives

- Record income and expenses with categories and dates.
- See balance, income, expenses, and savings at a glance.
- Set overall and category budgets and monitor utilization.
- Explore transactions and spending patterns through filters and visual summaries.

## Features

- Dashboard with dynamic totals, recent transactions, category breakdown, and monthly cash flow.
- Transaction creation, editing, deletion, search, filtering, date range, and sort controls.
- Editable monthly total and category budgets, with 80% and exceeded-budget warnings.
- Analytics for income, expenses, category distribution, spending trend, and savings rate.
- Settings for opening balance, currency, restoring sample data, and clearing transactions.
- Responsive sidebar and mobile navigation.

## Technology stack

Next.js App Router, React, JavaScript, and Tailwind CSS. Charts are built from HTML elements and Tailwind classes; no chart package is used.

## Project structure

```text
src/
  app/
    analytics/page.js
    budgets/page.js
    settings/page.js
    transactions/page.js
    globals.css
    layout.js
    page.js
  components/Workspace.js
  context/ExpenseContext.js
```

## Installation and running

Node.js and npm are required. Dependencies are included in the project lockfile.

```bash
npm install
npm run dev
```

Open http://localhost:3000. To create and serve a production build, run:

```bash
npm run build
npm start
```

## Screenshots

Add screenshots of the dashboard, transactions, budgets, and analytics pages here after running the application.

## Limitations

This is a frontend-only application with temporary in-memory data and no database, backend, authentication, or persistent storage. Refreshing the page restores the demonstration state. Charts use recorded sample data and are intended for a mini-project demonstration.

## Future enhancements

- Optional local export/import for user-owned backups.
- Additional date-period comparisons and recurring transaction helpers.
- Accessibility review and automated interaction coverage.
