# Personal Expense Tracker Backend

## Setup
1. Install dependencies:
   npm install
2. Create `.env` from `.env.example`
3. Start server:
   npm run dev

## Base URL
`http://localhost:5000`

## API Routes
- Auth: `/api/auth`
- Users/Profile: `/api/users`
- Categories: `/api/categories`
- Transactions: `/api/transactions`
- Budgets: `/api/budgets`
- Reports: `/api/reports`

## Notes
- Use `Authorization: Bearer <token>` for protected routes.
- Receipt uploads are available at `POST /api/transactions/upload-receipt` with form-data key `receipt`.
