# IndicParam-Eval — MERN conversion

LLM evaluation platform for low-resource Dravidian languages (Telugu, Tamil,
Kannada, Malayalam): browse benchmark datasets, run a model over MCQ questions,
and get accuracy / token count / estimated cost / latency per run.

This is the lean MERN conversion of the original IndicParam-Eval
(`main` branch of this repo holds the original: React + Express gateway +
Redis/BullMQ + Python FastAPI AI service + Docker Compose). This code lives at the root of
the `mern-conversion` branch.

## What changed from the original, and why
| Original | This conversion | Why |
|---|---|---|
| Redis + BullMQ queue (attempts, backoff) | In-process job queue (`src/queue.js`); EvalRun document in MongoDB is the durable record | Zero extra infra; deploys on Vercel. Tradeoff: jobs don't survive restart / don't scale across instances — swap BullMQ back in if that becomes a real need |
| FastAPI AI service (OpenAI/Gemini clients, OCR/PDF ingestion) | Node-side pluggable providers (`src/evaluator.js`): deterministic mock by default, Groq/Gemini free tier or OpenAI via env keys | One runtime/language; tests and load tests run free and reproducibly. PDF-to-MCQ ingestion and OCR were **dropped** in this lean conversion (not ported) |
| MongoDB/Mongoose (already), JWT auth, leaderboard, analytics pages | Mongoose models kept (Dataset, Question, EvalRun); auth/leaderboard/analytics UI dropped | Lean scope: datasets → questions → run → results. Answer key is never returned by the browse API |
| Docker Compose multi-container | Vercel: Vite frontend + Express as a serverless function (`api/index.js`) | No containers to operate |
| Committed secrets in compose/env (original repo) | `.env.example` only; all secrets via environment | Previously committed keys were **not** copied or reused; rotation remains the owner's job |

Dataset corpus (**40 datasets / 1,160 questions**, 290 per language) is
**real public benchmark data**, replacing the original repo's AI-generated
templated questions (removed 2026-12-28). Sources, sampled deterministically
by `scripts/build-datasets.py`, original text/options/answers unmodified:

| Source | License | What | Count |
|---|---|---|---|
| [AI4Bharat MILU-1.5](https://huggingface.co/datasets/ai4bharat/MILU-1.5) validation split | CC-BY-4.0 | 30 MCQ per domain x 8 domains (Arts & Humanities, Business Studies, Engineering & Tech, Environmental Sciences, Health & Medicine, Law & Governance, Science, Social Sciences) x 4 languages | 960 |
| [Meta Belebele](https://huggingface.co/datasets/facebook/belebele) | CC-BY-SA-4.0 | 50 reading-comprehension MCQ (passage + question) x 4 languages | 200 |

Every dataset record carries `source`, `sourceUrl`, `license`; every question
carries `sourceRef`. MILU (original) is gated on HuggingFace, so the ungated
MILU-1.5 release was used. Seeding is versioned (`datasets/version.json`):
if the stored `seedVersion` differs, datasets/questions are wiped and reseeded
(runs referencing old datasets are cleared), never duplicated.

**Mock-model honesty:** the default provider is a deterministic hash-based mock,
not a language model. Its accuracy is ~chance and must never be quoted as a
benchmark result. Real numbers require a real provider (below) with a key.

## Real models (free tier)
Pick the model per run in the UI dropdown, or set `MODEL_PROVIDER` as the
server default. Temperature 0, short answers (`ANSWER: [X]`), tokens from
provider usage metadata, cost reported as $0 on free tiers.

| Provider | Default model | Key env var | Get a free key |
|---|---|---|---|
| Groq | `openai/gpt-oss-120b` (`GROQ_MODEL` overrides) | `GROQ_API_KEY` | [console.groq.com](https://console.groq.com) → API Keys (no card) |
| Google Gemini | `gemini-3.8-flash` (`GEMINI_MODEL` overrides) | `GEMINI_API_KEY` | [aistudio.google.com](https://aistudio.google.com) → Get API key (no card) |
| OpenAI | `gpt-4o-mini` | `OPENAI_API_KEY` | Paid; optional |

**Bring your own key (default way to run real models):** pick Groq/Gemini in
the UI and paste your own free API key into the password field. It is sent
over HTTPS with that one run, used only for that run, and never stored in
the database, logs or browser storage (cleared from the page after the run).
Alternatively set `GROQ_API_KEY` and/or `GEMINI_API_KEY` in Vercel
(Project → Settings → Environment Variables, Production + Preview) and
redeploy, and leave the field empty. `GET /api/health` reports which
providers have a server key configured (booleans only, never key values).
A run with no key fails visibly in the UI naming what to set.

Free-tier caveats (checked Dec 2026; lineups/limits change, hence the model
env overrides): Groq retired Llama 3.3 70B from its free tier — free text
models are now `openai/gpt-oss-120b`, `openai/gpt-oss-20b` and Qwen, at
roughly 10 requests/min and 100 requests/day, so a 25-question run fits but
back-to-back runs will hit 429s (the evaluator retries once with backoff,
then fails with a clear rate-limit message). Gemini 2.5 Flash was retired
in favour of `gemini-3.8-flash` on the free tier; per-project limits are
shown in AI Studio, and free-tier content may be used by Google to improve
its products — fine for public benchmark questions, not for private data.
Accuracy from Groq/Gemini runs is a real measurement of that model on this
sample; mock accuracy is not.

## Architecture
```
client/   React + Vite UI (browse datasets, run evaluation, view results)
src/      Express API + Mongoose models + evaluator + in-process queue + seed
api/      Vercel serverless entry (same Express app)
datasets/ 40 dataset JSON files (seed source)
test/     node:test suites (API + evaluator) on mongodb-memory-server
loadtest/ autocannon script + RESULTS.md + raw output
```

API: `GET /api/health` (db + configured providers, booleans only),
`GET /api/datasets?language=`, `GET /api/datasets/:id`,
`GET /api/datasets/:id/questions?limit=` (answer key hidden),
`POST /api/runs {datasetId, provider, model, limit}` → 202, `GET /api/runs`, `GET /api/runs/:id`
(run summary: accuracy, correct/total, totalTokens, estimatedCostUsd, avgLatencyMs).

## Run locally
```bash
npm install
cp .env.example .env        # set MONGODB_URI (Atlas or local MongoDB)
npm run seed                # loads 40 datasets / 1,160 real questions
npm start                   # API on :4000
npm --prefix client install && npm --prefix client run dev   # UI on :5173
npm test                    # 24 tests, in-memory MongoDB, no Atlas needed
npm run loadtest            # autocannon, see loadtest/RESULTS.md
```
No MongoDB handy? `DEMO_MODE=1 npm start` serves the same API from the in-repo
JSON in memory (labelled in `/api/health` and the UI banner; not persistent).

## Environment variables
| Var | Required | Notes |
|---|---|---|
| `MONGODB_URI` | Yes (production) | MongoDB Atlas connection string. Without it the Vercel deployment runs in labelled demo mode |
| `PORT` | No | Default 4000 (local only) |
| `MODEL_PROVIDER` | No | Default provider: `mock` (default), `groq`, `gemini` or `openai`; UI overrides per run |
| `GROQ_API_KEY` | Only for groq | Free key from console.groq.com. Never commit |
| `GROQ_MODEL` | No | Default `openai/gpt-oss-120b` |
| `GEMINI_API_KEY` | Only for gemini | Free key from aistudio.google.com. Never commit |
| `GEMINI_MODEL` | No | Default `gemini-3.8-flash` |
| `OPENAI_API_KEY` | Only for openai | Never commit |
| `OPENAI_MODEL` | No | Default `gpt-4o-mini` |
| `MODEL_COST_PER_1K_TOKENS_USD` | No | Paid OpenAI cost estimate only; free tiers report $0 |
| `DEMO_MODE` | No | `1` = in-memory seeded demo, no MongoDB |

## Tests
`npm test` — node:test + mongodb-memory-server (mongod 6.0.14 pinned in
package.json config): **24/24 passing** (2026-12-28). Covers seeding counts
(40/1,160), provenance/license fields, stale-version replacement, dataset listing/filtering, answer-key hiding, 404/400 handling,
full mock eval run to `completed` with summary fields, answer parsing,
mock determinism, scoring, summary math, and Groq/Gemini provider
parsing/error handling with mocked fetch (missing key, 401, 429 retry),
and BYOK keys never being persisted or returned.

## Load test
autocannon against the seeded API (in-memory MongoDB, single local process —
see `loadtest/RESULTS.md` for method and caveats): datasets list **858.9 req/s**
(p99 70 ms), questions **1,004 req/s** (p99 64 ms), eval-run creation
**350.8 req/s** (p99 83 ms), 0 errors, all 3,508 created runs completed.

## Deploy (Vercel)
Live (free Hobby tier, MongoDB Atlas): https://indicparam-eval.vercel.app
Frontend + API serverless via `vercel.json` + `api/index.js`.
To go from demo mode to persistent MongoDB: create a free MongoDB Atlas M0
cluster (free tier only; no paid add-ons), allow network access, run `npm run seed` once with that
`MONGODB_URI`, and set `MONGODB_URI` (plus optionally `GROQ_API_KEY` /
`GEMINI_API_KEY` for real free-tier runs) in the Vercel project environment
variables, then redeploy.
Note: on serverless, the in-process queue runs within the function invocation
lifetime — fine for demo-scale runs; for long real-model runs use a persistent
host or restore a real queue (BullMQ) with a worker.
