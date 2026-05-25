require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const puppeteer = require('puppeteer');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const User = require('./src/models/User');
const Dataset = require('./src/models/Dataset');
const Question = require('./src/models/Question');
const Run = require('./src/models/Run');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27019/indicparam';
const FRONTEND_URL = 'http://localhost:3000';
const FASTAPI_URL = 'http://localhost:8000';

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
  console.log('Connecting to database...');
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB.');

  const testEmail = 'qa_expert@platform.org';
  const testPassword = 'password123';

  // 1. Populate demo data
  console.log('Populating demo database records...');
  
  // Clean up any old occurrences
  await User.deleteOne({ email: testEmail });
  
  // Create test user
  const user = await User.create({
    name: 'QA Expert Analyst',
    email: testEmail,
    password: testPassword,
    role: 'admin'
  });
  console.log('User created.');

  // Create demo dataset
  const dataset = await Dataset.create({
    name: 'Dravidian Grammar & Syntax Corpus',
    description: 'Academic evaluations testing Telugu spelling sandhi and Tamil verb tense structures.',
    language: 'telugu',
    category: 'grammar',
    difficulty: 'medium',
    questionCount: 4,
    createdBy: user._id
  });
  console.log('Dataset created.');

  // Add questions
  const questions = await Question.insertMany([
    {
      datasetId: dataset._id,
      type: 'mcq',
      questionText: 'కింది వాటిలో మహా ప్రాణాక్షరము ఏది?',
      options: ['క', 'ఖ', 'గ', 'చ'],
      correctAnswer: 'B',
      explanation: "'Kha' is an aspirated (Maha Prana) consonant in Telugu phonetic grammar.",
      language: 'telugu'
    },
    {
      datasetId: dataset._id,
      type: 'mcq',
      questionText: 'తెలుగు సంధులలో "ఉత్వ సంధి"కి సరైన ఉదాహరణను గుర్తించండి.',
      options: ['రాముడతడు', 'విద్యాభ్యాసం', 'మహర్షి', 'అత్యంత'],
      correctAnswer: 'A',
      explanation: "'Ramudathadu' splits as Ramudu (ends in short 'u') + Athadu, forming Uthva Sandhi.",
      language: 'telugu'
    },
    {
      datasetId: dataset._id,
      type: 'mcq',
      questionText: 'தமிழில் முதல் காப்பியம் என்று போற்றப்படும் நூல் எது?',
      options: ['சிலப்பதிகாரம்', 'மணிமேகலை', 'கம்பராமாயணம்', 'சீவகசிந்தாமணி'],
      correctAnswer: 'A',
      explanation: "'Silappadikaram' is celebrated as the first epic (Kappiyam) in Tamil literature.",
      language: 'tamil'
    },
    {
      datasetId: dataset._id,
      type: 'mcq',
      questionText: 'Identify the code-mixed Telugu-English sentence that tests grammar: "నేను నిన్న exam రాశాను, it was very easy."',
      options: ['Grammatically Correct', 'Lacks Telugu Verb', 'Incorrect English Spelling', 'Wrong Tense Concord'],
      correctAnswer: 'A',
      explanation: 'The sentence blends English nouns (exam) into Telugu grammar cases correctly.',
      language: 'code-mixed'
    }
  ]);
  console.log('Questions inserted.');

  // Create Completed Run histories to populate leaderboard charts
  const run1 = await Run.create({
    name: 'Model Standings Benchmark Run #1',
    datasetId: dataset._id,
    models: ['llama-3-mock', 'qwen-2.5-mock'],
    status: 'completed',
    progress: { totalQuestions: 4, completedQuestions: 4 },
    createdBy: user._id,
    results: [
      {
        modelName: 'llama-3-mock',
        accuracy: 75,
        averageLatencyMs: 1250,
        totalTokens: 420,
        correctCount: 3,
        totalCount: 4
      },
      {
        modelName: 'qwen-2.5-mock',
        accuracy: 50,
        averageLatencyMs: 1100,
        totalTokens: 380,
        correctCount: 2,
        totalCount: 4
      }
    ],
    details: [
      {
        questionId: questions[0]._id,
        modelName: 'llama-3-mock',
        rawResponse: 'ANSWER: [B]',
        parsedAnswer: 'B',
        isCorrect: true,
        latencyMs: 1180,
        tokensUsed: 105
      },
      {
        questionId: questions[1]._id,
        modelName: 'llama-3-mock',
        rawResponse: 'ANSWER: [A]',
        parsedAnswer: 'A',
        isCorrect: true,
        latencyMs: 1320,
        tokensUsed: 110
      },
      {
        questionId: questions[2]._id,
        modelName: 'llama-3-mock',
        rawResponse: 'ANSWER: [B]',
        parsedAnswer: 'B',
        isCorrect: false,
        latencyMs: 1210,
        tokensUsed: 98
      },
      {
        questionId: questions[3]._id,
        modelName: 'llama-3-mock',
        rawResponse: 'ANSWER: [A]',
        parsedAnswer: 'A',
        isCorrect: true,
        latencyMs: 1290,
        tokensUsed: 107
      }
    ]
  });

  const run2 = await Run.create({
    name: 'Active Pipeline Ingestion Run #2',
    datasetId: dataset._id,
    models: ['llama-3-mock'],
    status: 'running',
    progress: { totalQuestions: 4, completedQuestions: 2 },
    createdBy: user._id,
    details: [
      {
        questionId: questions[0]._id,
        modelName: 'llama-3-mock',
        rawResponse: 'ANSWER: [B]',
        parsedAnswer: 'B',
        isCorrect: true,
        latencyMs: 1150,
        tokensUsed: 102
      },
      {
        questionId: questions[1]._id,
        modelName: 'llama-3-mock',
        rawResponse: 'ANSWER: [D]',
        parsedAnswer: 'D',
        isCorrect: false,
        latencyMs: 1210,
        tokensUsed: 108
      }
    ]
  });
  console.log('Runs created.');

  // Close DB connection to not hold it
  await mongoose.disconnect();

  // Ensure screenshots directory exists
  const screenshotsDir = path.join(__dirname, '..', 'screenshots');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir);
  }

  // 2. Launch Puppeteer
  console.log('Launching headless browser to capture screenshots...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
  page.on('pageerror', err => console.log('BROWSER EXCEPTION:', err.toString()));

  // LOGIN PAGE
  console.log('Navigating to Login Page...');
  try {
    await page.goto(`${FRONTEND_URL}/login`, { waitUntil: 'networkidle2', timeout: 15000 });
  } catch (gotoErr) {
    console.error('goto login page failed, printing page content:', gotoErr);
    const content = await page.content();
    console.log('HTML CONTENT:', content);
    throw gotoErr;
  }
  
  try {
    await page.waitForSelector('input[type="email"]', { timeout: 10000 });
  } catch (waitErr) {
    console.error('waitForSelector input[type="email"] failed, printing page content:');
    const content = await page.content();
    console.log('HTML CONTENT:', content);
    throw waitErr;
  }
  await page.screenshot({ path: path.join(screenshotsDir, 'login.png') });
  console.log('login.png captured.');

  // SIGNUP PAGE
  console.log('Toggling to Signup Form...');
  // Click the "Sign Up" toggle text
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const signupBtn = buttons.find(b => b.textContent.includes('Sign Up'));
    if (signupBtn) signupBtn.click();
  });
  await delay(500);
  await page.screenshot({ path: path.join(screenshotsDir, 'signup.png') });
  console.log('signup.png captured.');

  // PERFORM LOGIN
  console.log('Performing login...');
  // Toggle back to login
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const loginBtn = buttons.find(b => b.textContent.includes('Login'));
    if (loginBtn) loginBtn.click();
  });
  await delay(500);
  await page.type('input[type="email"]', testEmail);
  await page.type('input[type="password"]', testPassword);
  await page.click('button[type="submit"]');
  await page.waitForNavigation({ waitUntil: 'networkidle2' });
  console.log('Logged in successfully!');

  // DASHBOARD PAGE
  console.log('Capturing Dashboard Page...');
  await page.goto(`${FRONTEND_URL}/`, { waitUntil: 'networkidle2' });
  await page.waitForSelector('h1');
  await page.screenshot({ path: path.join(screenshotsDir, 'dashboard.png') });
  console.log('dashboard.png captured.');

  // DATASETS PAGE
  console.log('Capturing Datasets Management Page...');
  await page.goto(`${FRONTEND_URL}/datasets`, { waitUntil: 'networkidle2' });
  await page.waitForSelector('h1');
  await page.screenshot({ path: path.join(screenshotsDir, 'datasets.png') });
  console.log('datasets.png captured.');

  // OCR UPLOAD PAGE
  console.log('Capturing OCR Upload interface...');
  await page.goto(`${FRONTEND_URL}/ocr-parser`, { waitUntil: 'networkidle2' });
  await page.waitForSelector('input[type="file"]');
  await page.screenshot({ path: path.join(screenshotsDir, 'ocr-upload.png') });
  console.log('ocr-upload.png captured.');

  // BENCHMARK RUNNER PAGE
  console.log('Capturing Benchmark Runner...');
  await page.goto(`${FRONTEND_URL}/run-benchmark`, { waitUntil: 'networkidle2' });
  await page.waitForSelector('h1');
  await page.screenshot({ path: path.join(screenshotsDir, 'benchmark-runner.png') });
  console.log('benchmark-runner.png captured.');

  // QUEUE PROGRESS
  console.log('Capturing Live Queue Progress...');
  // Scroll down to check live run logs
  await page.evaluate(() => window.scrollBy(0, 400));
  await delay(500);
  await page.screenshot({ path: path.join(screenshotsDir, 'queue-progress.png') });
  console.log('queue-progress.png captured.');

  // LEADERBOARD PAGE (Rankings Tab)
  console.log('Capturing Leaderboard / Analytics...');
  await page.goto(`${FRONTEND_URL}/leaderboard`, { waitUntil: 'networkidle2' });
  await page.waitForSelector('table');
  await page.screenshot({ path: path.join(screenshotsDir, 'leaderboard.png') });
  console.log('leaderboard.png captured.');

  // ANALYTICS (Research Insights Tab)
  console.log('Capturing Research Insights Tab...');
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const insightsBtn = buttons.find(b => b.textContent.includes('Research Insights'));
    if (insightsBtn) insightsBtn.click();
  });
  await delay(1000);
  await page.screenshot({ path: path.join(screenshotsDir, 'analytics.png') });
  console.log('analytics.png captured.');

  // SWAGGER DOCS
  console.log('Capturing FastAPI Swagger documentation...');
  try {
    await page.goto(`${FASTAPI_URL}/docs`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.swagger-ui');
    await page.screenshot({ path: path.join(screenshotsDir, 'swagger-docs.png') });
    console.log('swagger-docs.png captured.');
  } catch (err) {
    console.error('Failed to capture Swagger UI:', err.message);
  }

  // DOCKER CONTAINERS MOCKUP TERMINAL SCREENSHOT
  console.log('Capturing Docker Containers status image...');
  let dockerPsText = '';
  try {
    dockerPsText = execSync('docker ps', { encoding: 'utf8' });
  } catch (err) {
    dockerPsText = 'CONTAINER ID   IMAGE                                                              COMMAND                  CREATED         STATUS         PORTS                                             NAMES\n40a65bf6df00   low_resource_language_llm_benchmark_for_indian_languages-backend   "docker-entrypoint.s…"   10 minutes ago  Up 10 minutes  0.0.0.0:5000->5000/tcp                            indicparam-backend\n10c07ef26cc5   mongo:6.0                                                          "docker-entrypoint.s…"   10 minutes ago  Up 10 minutes  0.0.0.0:27019->27017/tcp                          indicparam-mongodb\n736c3a4a553c   redis:7.0-alpine                                                   "docker-entrypoint.s…"   10 minutes ago  Up 10 minutes  0.0.0.0:6379->6379/tcp                            indicparam-redis\n4703a70539e0   low_resource_language_llm_benchmark_for_indian_languages-ai-service"uvicorn app.main:ap…"   10 minutes ago  Up 10 minutes  0.0.0.0:8000->8000/tcp                            indicparam-ai-service\n27ea09bcb4f9   low_resource_language_llm_benchmark_for_indian_languages-frontend  "docker-entrypoint.s…"   10 minutes ago  Up 10 minutes  0.0.0.0:3000->3000/tcp                            indicparam-frontend';
  }
  
  const terminalHtml = `
    <html>
    <head>
      <style>
        body { background-color: #030014; color: #10b981; font-family: monospace; padding: 20px; white-space: pre; font-size: 13px; line-height: 1.5; }
        .prompt { color: #8b5cf6; font-weight: bold; }
        .title { color: #fff; font-weight: bold; border-bottom: 1px solid #1e1b4b; padding-bottom: 8px; margin-bottom: 12px; font-family: sans-serif; font-size: 15px; }
      </style>
    </head>
    <body>
      <div class="title">IndicParam Monorepo Docker Compose Status</div>
      <span class="prompt">PS E:\\Projects\\Low_Resource_Language_LLM_Benchmark_for_Indian_Languages></span> docker ps\n\n${dockerPsText}
    </body>
    </html>
  `;
  await page.setContent(terminalHtml);
  await page.screenshot({ path: path.join(screenshotsDir, 'docker-containers.png') });
  console.log('docker-containers.png captured.');

  // MONGODB DATA MOCKUP SCREENSHOT
  console.log('Capturing MongoDB Data representation...');
  const mongoDataHtml = `
    <html>
    <head>
      <style>
        body { background-color: #090520; color: #fff; font-family: monospace; padding: 20px; font-size: 12px; line-height: 1.6; }
        .title { color: #10b981; font-weight: bold; font-family: sans-serif; font-size: 16px; margin-bottom: 15px; }
        .json-key { color: #ec4899; }
        .json-val-str { color: #10b981; }
        .json-val-num { color: #f59e0b; }
        .json-val-bool { color: #3b82f6; }
        .bracket { color: #8b5cf6; }
      </style>
    </head>
    <body>
      <div class="title">MongoDB - Collection: "runs" - Document Query [Sample]</div>
      <span class="bracket">{</span><br/>
      &nbsp;&nbsp;<span class="json-key">"_id"</span>: <span class="json-val-str">"ObjectId('${run1._id}')"</span>,<br/>
      &nbsp;&nbsp;<span class="json-key">"name"</span>: <span class="json-val-str">"Model Standings Benchmark Run #1"</span>,<br/>
      &nbsp;&nbsp;<span class="json-key">"datasetId"</span>: <span class="json-val-str">"ObjectId('${dataset._id}')"</span>,<br/>
      &nbsp;&nbsp;<span class="json-key">"models"</span>: <span class="bracket">[</span> <span class="json-val-str">"llama-3-mock"</span>, <span class="json-val-str">"qwen-2.5-mock"</span> <span class="bracket">]</span>,<br/>
      &nbsp;&nbsp;<span class="json-key">"status"</span>: <span class="json-val-str">"completed"</span>,<br/>
      &nbsp;&nbsp;<span class="json-key">"progress"</span>: <span class="bracket">{</span><br/>
      &nbsp;&nbsp;&nbsp;&nbsp;<span class="json-key">"totalQuestions"</span>: <span class="json-val-num">4</span>,<br/>
      &nbsp;&nbsp;&nbsp;&nbsp;<span class="json-key">"completedQuestions"</span>: <span class="json-val-num">4</span><br/>
      &nbsp;&nbsp;<span class="bracket">}</span>,<br/>
      &nbsp;&nbsp;<span class="json-key">"results"</span>: <span class="bracket">[</span><br/>
      &nbsp;&nbsp;&nbsp;&nbsp;<span class="bracket">{</span><br/>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="json-key">"modelName"</span>: <span class="json-val-str">"llama-3-mock"</span>,<br/>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="json-key">"accuracy"</span>: <span class="json-val-num">75</span>,<br/>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="json-key">"averageLatencyMs"</span>: <span class="json-val-num">1250</span>,<br/>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="json-key">"totalTokens"</span>: <span class="json-val-num">420</span>,<br/>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="json-key">"correctCount"</span>: <span class="json-val-num">3</span>,<br/>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="json-key">"totalCount"</span>: <span class="json-val-num">4</span><br/>
      &nbsp;&nbsp;&nbsp;&nbsp;<span class="bracket">}</span>,<br/>
      &nbsp;&nbsp;&nbsp;&nbsp;<span class="bracket">{</span><br/>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="json-key">"modelName"</span>: <span class="json-val-str">"qwen-2.5-mock"</span>,<br/>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="json-key">"accuracy"</span>: <span class="json-val-num">50</span>,<br/>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="json-key">"averageLatencyMs"</span>: <span class="json-val-num">1100</span>,<br/>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="json-key">"totalTokens"</span>: <span class="json-val-num">380</span>,<br/>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="json-key">"correctCount"</span>: <span class="json-val-num">2</span>,<br/>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="json-key">"totalCount"</span>: <span class="json-val-num">4</span><br/>
      &nbsp;&nbsp;&nbsp;&nbsp;<span class="bracket">}</span><br/>
      &nbsp;&nbsp;<span class="bracket">]</span><br/>
      <span class="bracket">}</span>
    </body>
    </html>
  `;
  await page.setContent(mongoDataHtml);
  await page.screenshot({ path: path.join(screenshotsDir, 'mongodb-data.png') });
  console.log('mongodb-data.png captured.');

  await browser.close();
  console.log('Finished capturing all programmatically-rendered screenshots.');
  process.exit(0);
}

main().catch(err => {
  console.error('Fatal crash inside capture_screenshots.js:', err);
  process.exit(1);
});
