// DEMO_MODE=1: no MongoDB available (e.g. Vercel deploy before Atlas is set up).
// Serves the same API shape from the in-repo dataset JSON, runs computed
// synchronously in memory with the mock model. Clearly labelled via /api/health
// and the UI banner. NOT persistent; set MONGODB_URI for the real MERN path.
const fs=require('fs');const path=require('path');const express=require('express');
const{evaluateQuestion,summarise,getProvider,resolveProvider,configuredProviders,PROVIDERS}=require('./evaluator');
const root=path.join(__dirname,'..','datasets');const datasets=[];const runs=new Map();let seq=0;
for(const lang of fs.readdirSync(root).sort()){if(!fs.statSync(path.join(root,lang)).isDirectory())continue;for(const file of fs.readdirSync(path.join(root,lang)).sort()){
 const d=JSON.parse(fs.readFileSync(path.join(root,lang,file),'utf8'));
 datasets.push({_id:`${lang}-${file.replace('.json','')}`,name:d.name,description:d.description,
  language:d.language,category:d.category,difficulty:d.difficulty,questionCount:d.questions.length,
  source:d.source,sourceUrl:d.sourceUrl,license:d.license,questions:d.questions.map((q,i)=>({...q,_id:`${lang}-${file}-${i}`}))});}}
const pub=({questions,...d})=>d;const router=express.Router();
router.get('/api/health',(req,res)=>res.json({ok:true,db:'demo-in-memory',demo:true,
 providers:configuredProviders(),defaultProvider:(process.env.MODEL_PROVIDER||'mock').toLowerCase(),
 models:Object.fromEntries(Object.entries(PROVIDERS).map(([k,v])=>[k,(v.modelEnv&&process.env[v.modelEnv])||v.defaultModel])),
 note:'Demo mode: in-memory seeded data. Set MONGODB_URI for persistent MongoDB.'}));
router.get('/api/datasets',(req,res)=>{let out=datasets;
 if(req.query.language)out=out.filter(d=>d.language===req.query.language);
 res.json({datasets:out.map(pub)});});
router.get('/api/datasets/:id',(req,res)=>{const d=datasets.find(x=>x._id===req.params.id);
 if(!d)return res.status(404).json({error:'dataset not found'});res.json({dataset:pub(d)});});
router.get('/api/datasets/:id/questions',(req,res)=>{const d=datasets.find(x=>x._id===req.params.id);
 if(!d)return res.status(404).json({error:'dataset not found'});
 const limit=Math.min(Number(req.query.limit||25),1000);
 res.json({questions:d.questions.slice(0,limit).map(({correctAnswer,explanation,...q})=>q),count:Math.min(limit,d.questions.length)});});
router.post('/api/runs',async(req,res)=>{const{datasetId,provider:providerName,model,limit,apiKey}=req.body||{}; // BYOK, never stored
 const d=datasets.find(x=>x._id===datasetId);
 if(!datasetId)return res.status(400).json({error:'datasetId required'});
 if(!d)return res.status(404).json({error:'dataset not found'});
 let resolved;try{resolved=resolveProvider(providerName,model);}
 catch(e){return res.status(400).json({error:e.message});}
 const qs=d.questions.slice(0,Math.min(Number(limit||25),1000));
 const run={_id:`demo-run-${++seq}`,name:`${resolved.model} on ${d.name}`,datasetId,
  model:resolved.model,provider:resolved.provider,createdAt:new Date()};
 try{const provider=getProvider(resolved.provider,resolved.model,{apiKey:typeof apiKey==='string'&&apiKey.trim()?apiKey.trim():undefined});const details=[];
  for(const q of qs)details.push(await evaluateQuestion(provider,q));
  run.status='completed';run.summary=summarise(details,0);run.details=details;}
 catch(e){run.status='failed';run.error=e.message;}
 runs.set(run._id,run);res.status(202).json({run:{id:run._id,status:run.status,
  provider:run.provider,model:run.model,datasetId,summary:run.summary,error:run.error}});});
router.get('/api/runs',(req,res)=>res.json({runs:[...runs.values()].map(({details,...r})=>r)}));
router.get('/api/runs/:id',(req,res)=>{const run=runs.get(req.params.id);
 if(!run)return res.status(404).json({error:'run not found'});res.json({run});});
module.exports=router;
