# Load test results — IndicParam-Eval (MERN conversion)

Date: 2026-12-28. Tool: autocannon (via `npm run loadtest`, script in `loadtest/run.js`).
Raw output: `loadtest/raw-output.txt`, structured: `loadtest/results.json`.

## Method
- Real Express server on localhost (Node v24), single process, this VM.
- MongoDB: `mongodb-memory-server` (mongod 6.0.14, in-memory, same machine) —
  NOT MongoDB Atlas, NOT Vercel. Numbers characterise this local setup only;
  a networked Atlas/serverless deployment will differ (usually slower per query,
  but horizontally scaled).
- Seeded with the full in-repo corpus before the run: **40 datasets / 1,000
  questions** (250 each: Kannada, Malayalam, Tamil, Telugu).
- Each endpoint: 10 s sustained, keep-alive connections as listed.
- Eval-run creation uses the deterministic **mock model** (no paid API calls);
  each POST creates a 25-question run processed by the in-process queue.
  After the POST phase the queue was drained and completion verified in MongoDB.

## Results
| Endpoint | Connections | Duration | Req/s | Total | p50 | p99 | Errors |
|---|---|---|---|---|---|---|---|
| GET /api/datasets | 20 | 10 s | 858.9 | 8,589 | 17 ms | 70 ms | 0 |
| GET /api/datasets/:id/questions?limit=25 | 20 | 10 s | 1,004.0 | 10,040 | 16 ms | 64 ms | 0 |
| POST /api/runs (mock, 25 questions) | 10 | 10 s | 350.8 | 3,508 | 20 ms | 83 ms | 0 |

All responses were 200 (reads) / 202 (run creation). All **3,508** created runs
reached `completed` status in MongoDB after queue drain — no lost jobs in this run.
