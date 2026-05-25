/**
 * End-to-End Integration and System Verification Test Suite
 * Compiles database actions, JWT headers, FastAPI calls, and BullMQ worker loops.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const axios = require('axios');
const User = require('./src/models/User');
const Dataset = require('./src/models/Dataset');
const Question = require('./src/models/Question');
const Run = require('./src/models/Run');

const BACKEND_URL = `http://127.0.0.1:${process.env.PORT || 5000}`;
const FASTAPI_URL = process.env.FASTAPI_SERVICE_URL || 'http://127.0.0.1:8000';

async function runE2ETests() {
  console.log('\n==================================================');
  console.log('🚀 STARTING END-TO-END INTEGRATION TEST SUITE');
  console.log('==================================================\n');

  let testToken = '';
  let datasetId = '';
  let runId = '';
  const testEmail = `test_analyst_${Date.now()}@university.edu`;
  const testPassword = 'secure_test_password_2026';

  try {
    // ----------------------------------------------------
    // TEST 1: Service Status Health Checks
    // ----------------------------------------------------
    console.log('[1/7] Verifying Microservices Health...');
    
    try {
      const backendHealth = await axios.get(`${BACKEND_URL}/api/health`);
      console.log(`   - Express Gateway status: ${backendHealth.data.status}`);
    } catch (e) {
      throw new Error(`Express backend is offline at ${BACKEND_URL}. Run 'npm start' first.`);
    }

    try {
      const fastapiHealth = await axios.get(`${FASTAPI_URL}/api/health`);
      console.log(`   - FastAPI AI status: ${fastapiHealth.data.status}`);
    } catch (e) {
      throw new Error(`FastAPI AI service is offline at ${FASTAPI_URL}. Run uvicorn first.`);
    }
    console.log('✅ Health checks passed.\n');

    // ----------------------------------------------------
    // TEST 2: Authentication Flows
    // ----------------------------------------------------
    console.log('[2/7] Testing Authentication (Sign Up & Log In)...');
    
    // SignUp Request
    const signupRes = await axios.post(`${BACKEND_URL}/api/auth/signup`, {
      name: 'Test QA Analyst',
      email: testEmail,
      password: testPassword,
      role: 'analyst'
    });
    
    if (!signupRes.data.success || !signupRes.data.token) {
      throw new Error('SignUp response format invalid.');
    }
    console.log('   - SignUp: SUCCESS');

    // LogIn Request
    const loginRes = await axios.post(`${BACKEND_URL}/api/auth/login`, {
      email: testEmail,
      password: testPassword
    });

    if (!loginRes.data.success || !loginRes.data.token) {
      throw new Error('LogIn response format invalid.');
    }
    testToken = loginRes.data.token;
    console.log('   - LogIn: SUCCESS');
    
    // Auth Validation Profile Request
    const meRes = await axios.get(`${BACKEND_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${testToken}` }
    });
    console.log(`   - Profile verification: Welcome, ${meRes.data.user.name}`);
    console.log('✅ Authentication flows verified.\n');

    // ----------------------------------------------------
    // TEST 3: Dataset Metadata Creation
    // ----------------------------------------------------
    console.log('[3/7] Testing Dataset Metadata CRUD...');
    
    const datasetRes = await axios.post(
      `${BACKEND_URL}/api/datasets`,
      {
        name: 'Telugu Phonetic MCQ Benchmark',
        description: 'UGC-NET academic questions evaluating Telugu spelling rules',
        language: 'telugu',
        category: 'grammar',
        difficulty: 'medium'
      },
      { headers: { Authorization: `Bearer ${testToken}` } }
    );

    if (!datasetRes.data.success || !datasetRes.data.dataset._id) {
      throw new Error('Failed to create dataset metadata.');
    }
    datasetId = datasetRes.data.dataset._id;
    console.log(`   - Created Dataset ID: ${datasetId}`);

    // Verify filter listings
    const listRes = await axios.get(`${BACKEND_URL}/api/datasets?language=telugu`, {
      headers: { Authorization: `Bearer ${testToken}` }
    });
    if (listRes.data.datasets.length === 0) {
      throw new Error('Failed to retrieve datasets using language filters.');
    }
    console.log('✅ Dataset Metadata operations verified.\n');

    // ----------------------------------------------------
    // TEST 4: Question Ingestion & Bulk Inserts
    // ----------------------------------------------------
    console.log('[4/7] Testing Bulk Question Insertion...');
    
    const questionsPayload = [
      {
        type: 'mcq',
        questionText: 'క్రింది వాటిలో మహా ప్రాణాక్షరము ఏది?',
        options: ['క', 'ఖ', 'గ', 'చ'],
        correctAnswer: 'B',
        explanation: "'Kha' is an aspirated (Maha Prana) consonant in Telugu phonetic grammar."
      },
      {
        type: 'mcq',
        questionText: 'రాముడు అడవికి వెళ్ళాడు - ఇది ఏ రకమైన వాక్యము?',
        options: ['ప్రార్థనాత్మక వాక్యం', 'నిర్దేశాత్మక వాక్యం', 'కర్తరి వాక్యం', 'సందేహాత్మక వాక్యం'],
        correctAnswer: 'C',
        explanation: "Simple active voice sentence (Kartari Vakyam) in Telugu."
      }
    ];

    const bulkRes = await axios.post(
      `${BACKEND_URL}/api/datasets/${datasetId}/questions/bulk`,
      { questions: questionsPayload },
      { headers: { Authorization: `Bearer ${testToken}` } }
    );

    if (!bulkRes.data.success || bulkRes.data.count !== 2) {
      throw new Error('Failed to bulk upload questions.');
    }
    console.log(`   - Successfully imported ${bulkRes.data.count} questions.`);
    console.log('✅ Question ingestion verified.\n');

    // ----------------------------------------------------
    // TEST 5: FastAPI Prompt Evaluation Sandbox
    // ----------------------------------------------------
    console.log('[5/7] Testing FastAPI Single MCQ Evaluation Router...');
    
    const evalRes = await axios.post(`${FASTAPI_URL}/api/evaluate/single`, {
      modelName: 'llama-3-mock',
      language: 'telugu',
      questionText: 'క్రింది వాటిలో మహా ప్రాణాక్షరము ఏది?',
      options: ['క', 'ఖ', 'గ', 'చ'],
      correctAnswer: 'B'
    });

    if (!evalRes.data.success || evalRes.data.modelName !== 'llama-3-mock') {
      throw new Error('FastAPI single evaluation endpoint failed.');
    }
    console.log(`   - Model Output: "${evalRes.data.rawResponse}"`);
    console.log(`   - Parsed Choice: ${evalRes.data.parsedAnswer} | Correct status: ${evalRes.data.isCorrect}`);
    console.log(`   - Latency: ${evalRes.data.latencyMs}ms | Tokens: ${evalRes.data.tokensUsed}`);
    console.log('✅ FastAPI evaluation parser verified.\n');

    // ----------------------------------------------------
    // TEST 6: Async Evaluation Engine (Redis Queue + Worker)
    // ----------------------------------------------------
    console.log('[6/7] Testing Redis BullMQ Job Processing Loops...');
    
    const runRes = await axios.post(
      `${BACKEND_URL}/api/runs`,
      {
        name: 'E2E Validation Evaluation Run',
        datasetId: datasetId,
        models: ['llama-3-mock', 'qwen-2.5-mock']
      },
      { headers: { Authorization: `Bearer ${testToken}` } }
    );

    if (!runRes.data.success || !runRes.data.run._id) {
      throw new Error('Failed to enqueue benchmark run.');
    }
    runId = runRes.data.run._id;
    console.log(`   - Job enqueued successfully. Run ID: ${runId}`);

    // Poll the endpoint to monitor active worker status progress
    let isFinished = false;
    let attempts = 0;
    const maxAttempts = 15;

    console.log('   - Polling BullMQ worker progress logs:');
    while (!isFinished && attempts < maxAttempts) {
      attempts++;
      // Wait 1.5 seconds
      await new Promise(r => setTimeout(r, 1500));

      const statusRes = await axios.get(`${BACKEND_URL}/api/runs/${runId}`, {
        headers: { Authorization: `Bearer ${testToken}` }
      });

      const currentRun = statusRes.data.run;
      const progress = currentRun.progress;
      const pct = progress.totalQuestions > 0 ? Math.round((progress.completedQuestions / progress.totalQuestions) * 100) : 0;
      
      console.log(`     [Attempt ${attempts}] Status: ${currentRun.status} | Progress: ${pct}% (${progress.completedQuestions}/${progress.totalQuestions})`);

      if (currentRun.status === 'completed') {
        isFinished = true;
        console.log('\n   - Benchmark stats compiled:');
        currentRun.results.forEach(res => {
          console.log(`     * Model: ${res.modelName} | Accuracy: ${res.accuracy}% | Avg Latency: ${res.averageLatencyMs}ms`);
        });
      } else if (currentRun.status === 'failed') {
        throw new Error(`Worker execution failed: ${currentRun.errorDetails}`);
      }
    }

    if (!isFinished) {
      throw new Error('Worker job processing timed out before completion.');
    }
    console.log('✅ Async enqueued evaluation loops verified.\n');

    // ----------------------------------------------------
    // TEST 7: Aggregations & Leaderboard Standings
    // ----------------------------------------------------
    console.log('[7/7] Testing Analytics & Leaderboards Compiler...');
    
    const analyticsRes = await axios.get(`${BACKEND_URL}/api/analytics`, {
      headers: { Authorization: `Bearer ${testToken}` }
    });

    if (!analyticsRes.data.success || !analyticsRes.data.leaderboard) {
      throw new Error('Analytics compilation query failed.');
    }

    console.log('   - Leaderboard Standings:');
    analyticsRes.data.leaderboard.forEach((rank, idx) => {
      console.log(`     #${idx + 1} Model: ${rank.modelName} | Global Acc: ${rank.accuracy}% | Latency: ${rank.averageLatencyMs}ms`);
    });
    console.log('✅ Analytics engine verified.\n');

    // ----------------------------------------------------
    // E2E SUCCESS CLEANUP
    // ----------------------------------------------------
    console.log('==================================================');
    console.log('🎉 ALL INTEGRATION TESTS PASSED SUCCESSFULLY!');
    console.log('==================================================\n');
    
    // Connect locally to mongoose directly to scrub test data
    console.log('Cleaning up test documents from database...');
    await mongoose.connect(process.env.MONGODB_URI);
    await User.deleteOne({ email: testEmail });
    await Question.deleteMany({ datasetId: datasetId });
    await Dataset.findByIdAndDelete(datasetId);
    await Run.findByIdAndDelete(runId);
    await mongoose.disconnect();
    console.log('Test logs scrubbed. Cleanup complete!');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ INTEGRATION TEST CRASHED:');
    console.error(error.response?.data || error.message);
    
    // Mongoose cleanup fallback
    try {
      console.log('Attempting database cleanup on error...');
      await mongoose.connect(process.env.MONGODB_URI);
      await User.deleteOne({ email: testEmail });
      if (datasetId) {
        await Question.deleteMany({ datasetId: datasetId });
        await Dataset.findByIdAndDelete(datasetId);
      }
      if (runId) {
        await Run.findByIdAndDelete(runId);
      }
      await mongoose.disconnect();
      console.log('Cleanup finished.');
    } catch (e) {
      console.error('Scrubbing failed:', e.message);
    }
    process.exit(1);
  }
}

runE2ETests();
