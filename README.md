# Common Room campus events

CSC337 variant 1 for Abdul Samad, FA23-BCS-005. Students reserve seats and staff move reservations from reserved to confirmed to attended. Capacity is enforced in one conditional SQL insert.

## Run locally

Use Node 22 or 24, run `npm ci`, copy `.env.example` to `.env.local`, and set NEXTAUTH_SECRET to a random secret. Run `npm run dev` and open http://localhost:3000. The API creates and seeds the local SQLite database on first use. Exam accounts are student1 and staff1 with password pass1234.

## Verification

Run `npm run build` then `npm test`. Playwright uses an isolated database and production server on port 3137. The browser suite uses Edge on Windows and Chrome elsewhere. PW_CHANNEL overrides this choice. Test output and correlation logs belong in evidence/.

## Vercel

Configure API_BASE_URL as the canonical production origin followed by /api/v1, NEXTAUTH_URL as the origin, and NEXTAUTH_SECRET as an independent random secret. Supply a hosted libSQL database URL and write token using DATABASE_URL and DATABASE_AUTH_TOKEN. Local database files are only for local runs. Deploy and check /api/health.
