
const{test,before,after}=require('node:test');const assert=require('node:assert');
const mongoose=require('mongoose');const{MongoMemoryServer}=require('mongodb-memory-server');
let mongod,server,base,datasetId;
before(async()=>{mongod=await MongoMemoryServer.create();
 await mongoose.connect(mongod.getUri());
 const{seedData}=require('../src/seed');const counts=await seedData();
 assert.strictEqual(counts.datasets,40);assert.strictEqual(counts.questions,1160);
 server=require('../src/app').listen(0);base=`http://127.0.0.1:${server.address().port}`;});
after(async()=>{if(server)server.close();await mongoose.disconnect();if(mongod)await mongod.stop();});
const j=async(p,o)=>{const r=await fetch(base+p,o);return{status:r.status,body:await r.json()};};
test('health',async()=>{const r=await j('/api/health');assert.strictEqual(r.body.ok,true);});
test('lists all 40 datasets, filterable by language',async()=>{
 const all=await j('/api/datasets');assert.strictEqual(all.body.datasets.length,40);
 const te=await j('/api/datasets?language=telugu');assert.strictEqual(te.body.datasets.length,10);
 assert.ok(te.body.datasets.every(d=>d.language==='telugu'));datasetId=te.body.datasets[0]._id;});
test('questions hide the answer key',async()=>{
 const r=await j(`/api/datasets/${datasetId}/questions?limit=5`);
 assert.strictEqual(r.body.questions.length,5);
 assert.ok(r.body.questions.every(q=>!('correctAnswer'in q)&&q.options.length>=2));});
test('unknown dataset 404s',async()=>{const r=await j('/api/datasets/507f1f77bcf86cd799439011');assert.strictEqual(r.status,404);});
test('eval run completes with accuracy/cost/latency summary',async()=>{
 const created=await j('/api/runs',{method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({datasetId,model:'mock-model',limit:25})});
 assert.strictEqual(created.status,202);
 await require('../src/queue').drain();
 const r=await j(`/api/runs/${created.body.run.id}`);const run=r.body.run;
 assert.strictEqual(run.status,'completed');assert.strictEqual(run.summary.totalCount,25);
 assert.strictEqual(run.details.length,25);
 assert.ok(run.summary.accuracy>=0&&run.summary.accuracy<=100);
 assert.strictEqual(run.summary.estimatedCostUsd,0); // mock model is free
 assert.ok(run.summary.totalTokens>0&&run.summary.avgLatencyMs>=0);
 assert.ok(run.details.every(d=>['A','B','C','D'].includes(d.parsedAnswer)));});
test('run creation validates input',async()=>{
 const r=await j('/api/runs',{method:'POST',headers:{'content-type':'application/json'},body:'{}'});
 assert.strictEqual(r.status,400);});

test('datasets carry real-source provenance',async()=>{const all=await j('/api/datasets');assert.ok(all.body.datasets.every(d=>d.source&&d.license&&d.seedVersion));assert.ok(all.body.datasets.some(d=>d.license==='CC-BY-4.0'));assert.ok(all.body.datasets.some(d=>d.license==='CC-BY-SA-4.0'));});
test('seedIfEmpty is idempotent on a seeded DB',async()=>{
 const{seedIfEmpty}=require('../src/seed');
 const r=await seedIfEmpty();assert.strictEqual(r.seeded,false);
 const all=await j('/api/datasets');assert.strictEqual(all.body.datasets.length,40);});

test('stale seed version is replaced, not duplicated',async()=>{const{Dataset}=require('../src/models');await Dataset.updateMany({},{seedVersion:'old-generated'});const{seedIfEmpty}=require('../src/seed');const r=await seedIfEmpty();assert.strictEqual(r.seeded,true);assert.strictEqual(await Dataset.countDocuments(),40);});
test('concurrent seedIfEmpty on empty DB seeds exactly once',async()=>{
 const{Dataset,Question}=require('../src/models');
 await Dataset.deleteMany({});await Question.deleteMany({});
 const{seedIfEmpty}=require('../src/seed');
 await Promise.all([seedIfEmpty(),seedIfEmpty(),seedIfEmpty()]);
 assert.strictEqual(await Dataset.countDocuments(),40);
 assert.strictEqual(await Question.countDocuments(),1160);});

test('BYOK apiKey is never persisted or returned',async()=>{
 const secret='byok-do-not-store-12345';
 const fresh=(await j('/api/datasets')).body.datasets[0]._id; // earlier tests reseeded
 const created=await j('/api/runs',{method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({datasetId:fresh,provider:'mock',model:'mock-model',limit:3,apiKey:secret})});
 assert.strictEqual(created.status,202);
 assert.ok(!JSON.stringify(created.body).includes(secret));
 const r=await j(`/api/runs/${created.body.run.id}`);
 assert.strictEqual(r.body.run.status,'completed');
 assert.ok(!JSON.stringify(r.body).includes(secret));
 const {EvalRun}=require('../src/models');
 const doc=await EvalRun.findById(created.body.run.id).lean();
 assert.ok(!JSON.stringify(doc).includes(secret));assert.ok(!('apiKey'in doc));});
test('health reports configured providers as booleans',async()=>{
 const r=await j('/api/health');
 assert.strictEqual(r.body.providers.mock,true);
 assert.strictEqual(typeof r.body.providers.groq,'boolean');
 assert.strictEqual(typeof r.body.providers.gemini,'boolean');});
test('unknown provider 400s',async()=>{
 const r=await j('/api/runs',{method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({datasetId:(await j('/api/datasets')).body.datasets[0]._id,provider:'bogus'})});
 assert.strictEqual(r.status,400);assert.match(r.body.error,/unknown provider/);});
