
// Load test: in-memory MongoDB (mongodb-memory-server) seeded with the full
// 40 datasets / 1,000 questions, real Express server on localhost, autocannon.
// NOTE: in-memory Mongo + single process on this VM — numbers characterise this
// setup only, not a production Atlas/Vercel deployment.
const fs=require('fs');const path=require('path');const mongoose=require('mongoose');
const autocannon=require('autocannon');const{MongoMemoryServer}=require('mongodb-memory-server');
async function bench(name,opts){const r=await autocannon(opts);
 const out={name,url:opts.url,method:opts.method||'GET',connections:opts.connections,durationSec:opts.duration,
  requestsPerSec:+r.requests.average.toFixed(1),totalRequests:r.requests.total,
  latencyMs:{p50:r.latency.p50,p99:r.latency.p99,avg:+r.latency.average.toFixed(2)},
  errors:r.errors,timeouts:r.timeouts,statusCodes:r.statusCodeStats};
 console.log(JSON.stringify(out));return out;}
(async()=>{const mongod=await MongoMemoryServer.create();await mongoose.connect(mongod.getUri());
 const counts=await require('../src/seed').seedData();console.log('seeded',counts);
 const{Dataset}=require('../src/models');const ds=await Dataset.findOne({language:'telugu'}).lean();
 const server=require('../src/app').listen(0);const base=`http://127.0.0.1:${server.address().port}`;
 const results=[];
 results.push(await bench('GET /api/datasets',{url:`${base}/api/datasets`,connections:20,duration:10}));
 results.push(await bench('GET questions',{url:`${base}/api/datasets/${ds._id}/questions?limit=25`,connections:20,duration:10}));
 results.push(await bench('POST /api/runs (mock, 25q)',{url:`${base}/api/runs`,method:'POST',connections:10,duration:10,
  headers:{'content-type':'application/json'},body:JSON.stringify({datasetId:String(ds._id),model:'mock-model',limit:25})}));
 await require('../src/queue').drain();
 const{EvalRun}=require('../src/models');
 const runs=await EvalRun.countDocuments({status:'completed'});
 console.log('completed runs after drain:',runs);
 fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify({seeded:counts,completedRuns:runs,results},null,2));
 server.close();await mongoose.disconnect();await mongod.stop();})()
 .catch(e=>{console.error(e);process.exit(1);});
