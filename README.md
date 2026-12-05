# Mercury Reference

A locally hosted business-banking dashboard reference built with Next.js, MongoDB, and fictional fixtures. This is not a bank or a financial product. Transfers are simulated updates between local demo accounts; cards are display-only demo records. Nothing here connects to a bank, verifies an account, stores credentials, or initiates ACH/wire payments.

## Run locally

1. Install Node.js 20.9+ and MongoDB.
2. Copy `.env.example` to `.env.local` and set `MONGODB_URI=mongodb://127.0.0.1:27017/mercury_ref`.
3. Run `npm install`, `npm run seed`, then `npm run build`.
4. Start with `npm start` and open http://127.0.0.1:4008.

Seeding is idempotent and only inserts missing fixtures; it never drops collections or overwrites existing balances/activity.

## Demo surface

Account overview, checking/savings/treasury demo balances, internal simulated transfers with available-balance checks, payee CRUD, demo card management and freeze controls, transaction search/category filters/details, statement metadata rename/download, and a sample team-access roster.

All data is stored in the local MongoDB database configured by `MONGODB_URI`. The server binds to loopback only. No auth or external services are included.
