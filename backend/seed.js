const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./src/models/User');
const Dataset = require('./src/models/Dataset');
const Question = require('./src/models/Question');
const Run = require('./src/models/Run');

// Helper to delay (for simulating async intervals if needed)
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function seedDatabase() {
  console.log('\n==================================================');
  console.log('🌱 STARTING DATABASE SEEDING UTILITY');
  console.log('==================================================\n');

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('❌ MONGODB_URI environment variable is missing.');
    process.exit(1);
  }

  try {
    console.log(`Connecting to MongoDB...`);
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`✅ MongoDB Connected.`);

    // 1. Ensure Seed User exists
    const seedEmail = 'researcher@indicparam.org';
    let user = await User.findOne({ email: seedEmail });
    if (!user) {
      console.log('Creating Seed User account...');
      user = await User.create({
        name: 'Seed Researcher',
        email: seedEmail,
        password: 'indicparam_secure_pass_2026', // Plain password - pre-save hook will hash it
        role: 'analyst'
      });
      console.log(`✅ User created: ${user.name} (${user.email})`);
    } else {
      console.log(`✅ Seed User already exists: ${user.name}`);
    }

    // 2. Clear out old datasets if we want to refresh, or handle selectively.
    // The user wants to avoid duplicate insertions and insert 40 datasets.
    // Let's load datasets from datasets/
    const baseDatasetsDir = path.join(__dirname, '../datasets');
    if (!fs.existsSync(baseDatasetsDir)) {
      console.error(`❌ Datasets source folder not found at ${baseDatasetsDir}`);
      process.exit(1);
    }

    const languages = ['telugu', 'tamil', 'kannada', 'malayalam'];
    let totalDatasetsImported = 0;
    let totalQuestionsImported = 0;
    const importedDatasetsList = [];

    for (const lang of languages) {
      const langDir = path.join(baseDatasetsDir, lang);
      if (!fs.existsSync(langDir)) {
        console.log(`⚠️ Warning: Language folder not found: ${langDir}`);
        continue;
      }

      const files = fs.readdirSync(langDir).filter(f => f.endsWith('.json'));
      console.log(`\nParsing ${lang.toUpperCase()} datasets (${files.length} found)...`);

      for (const file of files) {
        const filePath = path.join(langDir, file);
        const rawContent = fs.readFileSync(filePath, 'utf-8');
        let dataPayload;
        try {
          dataPayload = JSON.parse(rawContent);
        } catch (err) {
          console.error(`❌ Error parsing JSON file ${filePath}: ${err.message}`);
          continue;
        }

        // Validate payload structure
        if (!dataPayload.name || !dataPayload.language || !dataPayload.category || !dataPayload.questions) {
          console.error(`❌ Validation failed for ${file}. Missing required fields.`);
          continue;
        }

        // Check if dataset exists
        let dataset = await Dataset.findOne({ name: dataPayload.name, language: dataPayload.language });
        if (dataset) {
          console.log(`   - Dataset "${dataPayload.name}" already exists. Cleaning existing questions to prevent duplicates...`);
          await Question.deleteMany({ datasetId: dataset._id });
        } else {
          console.log(`   - Creating new dataset: "${dataPayload.name}"`);
          dataset = await Dataset.create({
            name: dataPayload.name,
            description: dataPayload.description || 'Standardized evaluation benchmark dataset.',
            language: dataPayload.language,
            category: dataPayload.category,
            difficulty: dataPayload.difficulty || 'medium',
            createdBy: user._id
          });
        }

        // Validate and insert questions
        const questionsToInsert = [];
        for (const q of dataPayload.questions) {
          if (!q.questionText || !q.correctAnswer) {
            console.error(`     ⚠️ Invalid question text/answer. Skipping question.`);
            continue;
          }
          questionsToInsert.push({
            datasetId: dataset._id,
            type: q.type || 'mcq',
            questionText: q.questionText,
            options: q.options || [],
            correctAnswer: q.correctAnswer,
            explanation: q.explanation || '',
            language: q.language || dataset.language
          });
        }

        if (questionsToInsert.length > 0) {
          const inserted = await Question.insertMany(questionsToInsert);
          dataset.questionCount = inserted.length;
          await dataset.save();
          totalQuestionsImported += inserted.length;
          console.log(`     ✅ Inserted ${inserted.length} questions.`);
        }

        totalDatasetsImported++;
        importedDatasetsList.push(dataset);
      }
    }

    console.log(`\n==================================================`);
    console.log(`📊 CORE DATA SEED COMPLETE`);
    console.log(`   Total Datasets: ${totalDatasetsImported}`);
    console.log(`   Total Questions: ${totalQuestionsImported}`);
    console.log(`==================================================\n`);

    // 3. Generate completed benchmark runs & leaderboard data
    console.log('Generating realistic completed benchmark runs for analytics charts...');
    
    // Clear old seeded runs to avoid accumulation
    await Run.deleteMany({ name: { $regex: /^Demo Run:/ } });

    const evalModels = ['gemini-1.5-flash', 'gpt-4o-mini', 'llama-3-mock', 'qwen-2.5-mock'];
    
    // Let's create completed runs across a subset of datasets to build a rich leaderboard
    // We will pick 4 representative datasets to run evaluations on
    const sampleDatasets = importedDatasetsList.slice(0, 8); // Select a few datasets

    for (const ds of sampleDatasets) {
      console.log(`Creating demo evaluation runs for dataset: "${ds.name}"...`);
      
      // Let's fetch some questions from this dataset to create detail log outputs
      const dsQuestions = await Question.find({ datasetId: ds._id }).limit(5);

      // Create a completed run for each model
      for (const model of evalModels) {
        // Configure specific accuracy & latency ranges per model for realistic statistics
        let accuracy, avgLatency, tokenMultiplier;
        if (model === 'gpt-4o-mini') {
          accuracy = 88 + Math.random() * 8; // 88% - 96%
          avgLatency = 950 + Math.random() * 300; // 950ms - 1250ms
          tokenMultiplier = 1.2;
        } else if (model === 'gemini-1.5-flash') {
          accuracy = 84 + Math.random() * 8; // 84% - 92%
          avgLatency = 1100 + Math.random() * 400; // 1100ms - 1500ms
          tokenMultiplier = 1.5;
        } else if (model === 'llama-3-mock') {
          accuracy = 65 + Math.random() * 10; // 65% - 75%
          avgLatency = 1400 + Math.random() * 400; // 1400ms - 1800ms
          tokenMultiplier = 2.2; // Agglutinative morphological overhead
        } else {
          accuracy = 60 + Math.random() * 12; // 60% - 72%
          avgLatency = 1300 + Math.random() * 500; // 1300ms - 1800ms
          tokenMultiplier = 2.4;
        }

        const totalCount = ds.questionCount || 25;
        const correctCount = Math.round((accuracy / 100) * totalCount);
        const actualAcc = (correctCount / totalCount) * 100;
        const totalTokensUsed = Math.round(totalCount * 120 * tokenMultiplier);

        // Build details list using the retrieved questions
        const detailsList = dsQuestions.map((q, idx) => {
          const isCorrect = idx < Math.round((actualAcc / 100) * dsQuestions.length);
          const parsed = isCorrect ? q.correctAnswer : (q.correctAnswer === 'A' ? 'B' : 'A');
          return {
            questionId: q._id,
            modelName: model,
            rawResponse: `විශ්లేషణ (Analysis):\nప్రశ్న ప్రకారం సమాధానం.\nANSWER: [${parsed}]`,
            parsedAnswer: parsed,
            isCorrect: isCorrect,
            latencyMs: Math.round(avgLatency + (Math.random() - 0.5) * 400),
            tokensUsed: Math.round(110 * tokenMultiplier)
          };
        });

        // Insert completed Run record
        await Run.create({
          name: `Demo Run: ${model} on ${ds.name}`,
          datasetId: ds._id,
          models: [model],
          status: 'completed',
          progress: {
            totalQuestions: totalCount,
            completedQuestions: totalCount
          },
          results: [{
            modelName: model,
            accuracy: Math.round(actualAcc * 10) / 10,
            averageLatencyMs: Math.round(avgLatency),
            totalTokens: totalTokensUsed,
            correctCount: correctCount,
            totalCount: totalCount
          }],
          details: detailsList,
          createdBy: user._id,
          createdAt: new Date(Date.now() - (Math.random() * 7 * 24 * 60 * 60 * 1000)) // Random date within last 7 days
        });
      }
    }

    console.log(`✅ Successfully generated completed demo runs and stats logs.`);
    console.log(`\n🎉 SEEDING COMPLETED SUCCESSFULLY!`);
    console.log(`Run 'npm start' and load the dashboard to view populated charts.`);

  } catch (error) {
    console.error(`❌ Seeding failed with error: ${error.stack}`);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('MongoDB connection closed.');
  }
}

seedDatabase();
