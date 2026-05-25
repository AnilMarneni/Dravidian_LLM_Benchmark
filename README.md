# IndicParam-Eval

🚀 **A Production-Grade Decoupled LLM Benchmarking SaaS Platform for Low-Resource Dravidian Languages**

[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb)](https://www.mongodb.com/)
[![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis)](https://redis.io/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker)](https://www.docker.com/)

An industry-ready full-stack benchmarking platform inspired by the NLP research paper:  
*“IndicParam: Benchmark to evaluate LLMs on low-resource Indic Languages”*.  

Unlike generic CRUD applications, **IndicParam-Eval** bridges applied research and systems engineering, providing an asynchronous SaaS platform evaluating Large Language Models (LLMs) on low-resource Dravidian scripts (**Telugu, Tamil, Kannada, and Malayalam**) across grammar, MCQ reasoning, and cultural contexts.

---

## 2. Project Overview

### The Problem
Evaluating generative AI capabilities in low-resource languages is severely limited by dataset scarcity, morphological complexity, and tokenization inefficiencies. Standard benchmarks (like MMLU) are heavily biased towards English and high-resource Indo-Aryan scripts (like Hindi), neglecting Dravidian languages that share distinct structural traits.

### Why Dravidian Languages Matter
Dravidian languages are spoken by over **250 million people** but are classified as low-resource in NLP due to:
*   **Agglutinative Morphology**: Multiple semantic prefixes and suffixes are appended to verb roots to form long, complex words.
*   **Complex Syntax & Concord**: Gender, tense, and number concord rules diverge significantly from Western grammatical structures.
*   **Multilingual & Code-Mixed Speech**: Conversational Indic text blends native script morphology with English nouns (e.g., combining English "exam" with Telugu case markers to form *exam-కి*).

### How IndicParam-Eval Bridges Research & Engineering
IndicParam-Eval translates research methodologies into a scalable SaaS product. The platform automates:
1.  **Linguistic Ingestion**: Digitizing physical exam sheets via OCR text extraction and using LLMs as structured JSON parsers.
2.  **Distributed Benchmarking**: Enqueuing massive evaluation jobs across model engines without gateway timeouts using Redis queue brokers.
3.  **Optimization Telemetry**: Plotting model performance tradeoffs (Latency vs. Accuracy vs. Token cost) to inform business decisions for production model selection.

---

## 3. Key Features

*   **📚 Standardized Dravidian Benchmark Suites**: Pre-packaged with **40 high-quality benchmark datasets** comprising **1000+ linguistically authentic evaluation questions** across Telugu, Tamil, Kannada, and Malayalam.
*   **🌐 Comprehensive Multilingual & Code-Mixed Support**: Evaluates models on verb conjugations, tense agreements, respectful markers, cultural history, general knowledge, logical analogies, and code-mixed English-Dravidian scripts (e.g. Telugu-English, Tamil-English).
*   **📄 PDF OCR Ingestion**: File-upload ingestion utilizing `pypdf` page extractions and schema-constrained Gemini structured prompts to automatically format unstructured text streams into valid MCQ JSON.
*   **⚡ Async Queue Processing (Redis + BullMQ)**: Decoupled benchmark executor offloading API execution to a background worker daemon, protecting the Express Gateway from timeouts.
*   **📊 Cost-Performance Analytics**: Recharts dashboards presenting grouped accuracy ratings, tokenization multiplier cost statistics, and latency-performance scatter plots.
*   **🛡️ Production-Grade Security**: JWT stateless access protection, parameter sanitization blocking NoSQL injection attempts, and a custom sliding-window memory rate limiter.
*   **🐳 Multi-Container Orchestration**: Production-ready `docker-compose` stack isolating frontend, backend, database, cache, and FastAPI microservices.
*   **🚨 React DOM Crash Shield**: Root wrapping via a custom React `ErrorBoundary` component, rendering a glassmorphic recovery card when runtime rendering crashes occur.

---

## 4. System Architecture Diagrams

### 1. High-Level Platform Architecture
![High-Level Platform Architecture](./screenshots/architecture-overview.png)

### 2. Redis + BullMQ Async Queue Architecture
![Redis/BullMQ Async Queue Architecture](./screenshots/redis-queue-architecture.png)

### 3. OCR + AI Ingestion Pipeline
![OCR + AI Ingestion Pipeline](./screenshots/ocr-pipeline.png)

### 4. Benchmark Execution & Evaluation Flow
![Benchmark Execution & Evaluation Flow](./screenshots/benchmark-flow.png)

---

## 5. Standardized Multilingual Benchmark Suites

IndicParam-Eval contains **40 high-quality benchmark datasets** (10 per language) with a total of **1000 standardized questions** covering grammar, culture, general knowledge, and logical reasoning.

| Language | Datasets | Total Questions | Benchmark Categories |
| :--- | :--- | :--- | :--- |
| **Telugu (తెలుగు)** | 10 datasets | 250 MCQs / Fibs | Verb Conjugations, Tense Concord, Vibhakti, Literature, Geography, Analogies |
| **Tamil (தமிழ்)** | 10 datasets | 250 MCQs / Fibs | Agglutinative Verb Suffixes, Sangam Literature, Traditional Arts, Local Geography |
| **Kannada (ಕನ್ನಡ)** | 10 datasets | 250 MCQs / Fibs | Gender/Plural Suffixes, Kavirajamarga Era Works, Regional Landmarks, Analogies |
| **Malayalam (മലയാളം)** | 10 datasets | 250 MCQs / Fibs | Aspect Conjugations, Father of Language (Ezhuthachan) Works, Local Geography |

### Evaluation Domain Structure
Each dataset targets a specific linguistic or domain evaluation:
1.  **Grammar & Syntax**: Assessment of pronouns, subject-verb agreement, gender markers, tense agreement, and complex sandhi rules.
2.  **Classical Literature & Epics**: Evaluating cultural literacy, historical texts, poets, and medieval epics.
3.  **Geography & Landmarks**: Region-specific geography, local agriculture, rivers, and historical dynasties.
4.  **Code-Mixed Conversational Understanding**: Real-world mixed sentences (English-Indic blending) representing urban speaking patterns.
5.  **Assertion-Reason Logical Inference**: Evaluating reasoning capacity using complex contextual assertions.
6.  **Linguistic Analogies**: High-order lexical relationships (e.g. River : Water :: Forest : Trees).

---

## 6. Folder Structure

```
/
├── backend/                   # Node.js Express Gateway
│   ├── src/
│   │   ├── config/            # db.js (with startup cleanup), redis.js (URL parsers)
│   │   ├── controllers/       # Controller logic (NoSQL parameter hardened)
│   │   ├── middlewares/       # auth.js, validation.js, rateLimiter.js (custom Map limiters)
│   │   ├── models/            # Mongoose Schemas (User, Dataset, Question, Run)
│   │   ├── routes/            # Route maps protected by JWT auth & rate limiters
│   │   └── queue/             # BullMQ evaluationQueue.js & worker.js daemons
│   ├── server.js              # Server entry point & global rate limit rules
│   ├── sanity_test.js         # Basic db connections verification script
│   └── integration_test.js    # Comprehensive E2E system testing suite
│
├── ai-service/                # Python FastAPI Microservice
│   ├── app/
│   │   ├── routes/            # ocr.py (Form file uploads), evaluate.py (grading endpoints)
│   │   ├── services/          # ocr_parser.py (pure pypdf), llm_client.py (asyncio tasks)
│   │   ├── config.py          # Port mapping & API Keys environments loader
│   │   └── main.py            # FastAPI initialization with CORS
│   └── requirements.txt       # Dependencies manifest (multipart added)
│
├── frontend/                  # React Client SPA
│   ├── src/
│   │   ├── components/        # Navbar.jsx, ErrorBoundary.jsx (crash boundary)
│   │   ├── context/           # AuthContext.jsx (stateless profile session mapper)
│   │   ├── pages/             # Dashboard, Datasets, OCRParser, RunBenchmark, Leaderboard (tabbed)
│   │   ├── services/          # api.js (Axios middleware with bearer token headers)
│   │   ├── App.jsx            # Router config with dynamic React.lazy & Suspense PageLoaders
│   │   └── main.jsx           # Root rendering mount wrapped in ErrorBoundary
│   └── tailwind.config.js     # Custom color tokens & keyframe animations
│
├── docker-compose.yml         # Dev environment container orchestrations
└── README.md                  # Main Documentation
```

---

## 7. Technology Stack Specifications

### Frontend
| Technology | Category | Choice Rationale |
| :--- | :--- | :--- |
| **React (v19)** | UI Library | Component reuse and hooks management for reactive client states. |
| **TailwindCSS** | Styles Engine | Utility-first, clean class declarations providing premium dark-space theme styles. |
| **React Router** | Client Routing | Declarative routing wrapped in custom authentication checking guards. |
| **Recharts** | Visualizations | Declarative canvas charts mapping accuracy distributions and scatter plot coordinates. |
| **Axios** | API Client | Integrated request interceptors injecting JWT headers on private calls automatically. |

### Backend Gateway
| Technology | Category | Choice Rationale |
| :--- | :--- | :--- |
| **Node.js + Express**| API Gateway | Non-blocking event loop enabling efficient microservices gateway execution. |
| **MongoDB** | Database | Flexible document structure to store complex runs, nested results, and questions. |
| **Mongoose** | ODM | Schema typing, indexing controls, pre-save hooks, and Cascade Deletes. |
| **JWT** | Auth | Stateless validation decoupling session records from server memory. |

### AI NLP Microservice & Queue Broker
| Technology | Category | Choice Rationale |
| :--- | :--- | :--- |
| **FastAPI** | Python Web Frame | Asynchronous Python framework with fast response times for heavy AI service calls. |
| **pypdf** | PDF Engine | Pure Python PDF parser bypassing compilation compiler errors on pre-release Python versions. |
| **Redis** | In-Memory Broker | High-throughput broker acting as task cache storage. |
| **BullMQ** | Task Queue | Advanced job controller managing attempts, failures, status, and worker logs. |

---

## 8. Core Engineering Highlights

### 1. Redis + BullMQ Asynchronous Processing
Evaluating multiple models across large question lists requires significant execution time. Doing this synchronously blocks Node's single-threaded event loop.  
*IndicParam-Eval* delegates this work to a **Redis-backed BullMQ queue**:
*   The Express API router accepts the trigger request, writes a `pending` state, pushes the job payload, and immediately returns a `201` status.
*   The job is configured with `attempts: 3` and an exponential backoff retry scheme:
    ```javascript
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 }
    ```
*   A background worker thread processes the list sequentially, updates MongoDB progress logs, and completes the run.

### 2. NoSQL query parameter sanitization
To protect database endpoints from NoSQL operator injection (e.g. `?language[$ne]=telugu`), the filter parameters undergo type validations before execution:
```javascript
if (language && typeof language === 'string') filter.language = language;
```
This forces MongoDB to evaluate values strictly as query strings, neutralizing malicious query objects.

### 3. Graceful Crash Recovery & Stale Runs Sweeper
If the server crashes or restarts mid-run, active jobs would normally stay marked as `running` indefinitely. We implemented an automatic startup cleanup script:
```javascript
const staleResult = await Run.updateMany(
  { status: { $in: ['running', 'pending'] } },
  { $set: { status: 'failed', errorDetails: 'Stale run: Server restarted or terminated mid-execution.' } }
);
```
This resets stale database rows on cold boot, maintaining UI consistency.

---

## 9. Research Insights & Tokenization Overhead

### Agglutinative morphology challenges
Dravidian scripts suffix multiple aspect, case, tense, and gender markers directly to verb roots.  
For example:
*   English: *"in my home"* (3 separate words)
*   Telugu: *"నా ఇంట్లో"* (2 words: *Na* + *Intlo*, where the case suffix *lo* represents "in").

Because standard LLM tokenizers (such as GPT-4's `tiktoken`) are trained mostly on Latin alphabets, they lack pre-existing subwords for Dravidian characters. Consequently, single Dravidian letters are fragmented into bytes, requiring up to **3.2 times more tokens** per word compared to English.

### Latency-Accuracy Optimization Landscape
This fragmentation results in a dual penalty:
1.  **Context Bloat & Latency**: Large token lengths increase latency and context window usage.
2.  **Accuracy Degradation**: Over-fragmentation breaks semantic patterns, causing accuracy to drop, especially on regional cultural reasoning tasks (e.g., folklore, local historical dynasties) where pre-training data is scarce.

---

## 10. Screenshots

### 1. User Authentication Portal
| Login Panel | Registration Page |
| :--- | :--- |
| ![Login Panel](./screenshots/login.png) | ![Registration Page](./screenshots/signup.png) |
| *Sleek flat-panel user session login portal.* | *Decoupled JWT analyst registration workflow.* |

### 2. Interactive Analyst Dashboard
![Analyst Dashboard](./screenshots/dashboard.png)
*Central evaluation control room presenting dataset counts, total benchmarked models, and active execution runs.*

### 3. Dataset & Question Corpus Management
![Dataset Management](./screenshots/datasets.png)
*Detailed corpus viewer showing Telugu grammatical datasets and MCQ validation interfaces.*

### 4. OCR Ingestion Pipeline
![OCR PDF Upload](./screenshots/ocr-upload.png)
*Interactive drag-and-drop parser converting raw textbook PDF pages into schema-compliant JSON evaluation cards.*

### 5. Asynchronous Benchmark Runner
![Benchmark Runner Dashboard](./screenshots/benchmark-runner.png)
*Analyst execution workspace allowing simultaneous selection of multiple models and test suites.*

### 6. Background Queue Telemetry
![BullMQ Active Progress Log](./screenshots/queue-progress.png)
*Real-time updates showing running evaluation queues, step progress logs, and BullMQ worker statuses.*

### 7. Evaluation Leaderboard & Research Insights
| Model Accuracy Rankings | Linguistic Tokenization Analysis |
| :--- | :--- |
| ![Leaderboard Rankings](./screenshots/leaderboard.png) | ![Linguistic Fragmentation Metrics](./screenshots/analytics.png) |
| *Grouped model performance standings sorted by Dravidian accuracy percentages.* | *Research telemetry tracking tokenization fragmentation and morphosyntactic latency metrics.* |

### 8. System & API Operations
#### FastAPI Microservice Swagger Specification
![FastAPI Swagger Docs](./screenshots/swagger-docs.png)
*Self-documenting interactive schema playground for NLP evaluation pipelines.*

#### Monorepo Docker orchestration Status
![Docker Compose Container Log](./screenshots/docker-containers.png)
*Running state of isolated microservices (Node, Python, MongoDB, Redis, React).*

#### MongoDB Evaluation Document Schema
![MongoDB Document Structure](./screenshots/mongodb-data.png)
*Database representation of structured evaluation parameters and parsed LLM outputs.*

---

## 11. Verification & Launch Guide

### Local Development Setup
1.  **Prerequisites**: Make sure local MongoDB and Redis instances are running.
2.  **Start Express Server**:
    ```bash
    cd backend
    npm install
    npm run dev
    ```
3.  **Start FastAPI Service**:
    ```bash
    cd ai-service
    pip install -r requirements.txt
    uvicorn app.main:app --port 8000 --reload
    ```
4.  **Start React Frontend**:
    ```bash
    cd frontend
    npm install
    npm run dev
    ```

### Docker Orchestration Launch
To build and start the entire multi-container monorepo stack:
```bash
docker-compose up --build
```
Access the client dashboard at `http://localhost:3000`.

### Run Automated E2E System Tests
To execute the integration tests, connect to the database (override MONGODB_URI if utilizing Docker) and run:
```bash
cd backend
$env:MONGODB_URI='mongodb://127.0.0.1:27019/indicparam'; node integration_test.js
```
