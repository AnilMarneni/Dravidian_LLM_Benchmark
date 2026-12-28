
const express=require('express');const cors=require('cors');const mongoose=require('mongoose');
const {Dataset,Question,EvalRun}=require('./models');const queue=require('./queue');
const {resolveProvider,configuredProviders,PROVIDERS}=require('./evaluator');
const app=express();app.use(cors());app.use(express.json({limit:'1mb'}));
if(process.env.DEMO_MODE==='1')app.use(require('./demo'));
const wrap=f=>(req,res,next)=>f(req,res,next).catch(next);
app.get('/api/health',(req,res)=>res.json({ok:true,db:mongoose.connection.readyState===1?'connected':'disconnected',
 providers:configuredProviders(), // booleans only, never key values
 defaultProvider:(process.env.MODEL_PROVIDER||'mock').toLowerCase(),
 models:Object.fromEntries(Object.entries(PROVIDERS).map(([k,v])=>[k,(v.modelEnv&&process.env[v.modelEnv])||v.defaultModel]))}));
app.get('/api/datasets',wrap(async(req,res)=>{const q={};
 if(req.query.language)q.language=req.query.language;if(req.query.category)q.category=req.query.category;
 res.json({datasets:await Dataset.find(q).sort({language:1,name:1}).lean()});}));
app.get('/api/datasets/:id',wrap(async(req,res)=>{const d=await Dataset.findById(req.params.id).lean();
 if(!d)return res.status(404).json({error:'dataset not found'});res.json({dataset:d});}));
app.get('/api/datasets/:id/questions',wrap(async(req,res)=>{
 const limit=Math.min(Number(req.query.limit||25),1000);
 const questions=await Question.find({datasetId:req.params.id}).limit(limit)
  .select('-correctAnswer -explanation').lean(); // answer key never leaves the API on browse
 res.json({questions,count:questions.length});}));
app.post('/api/runs',wrap(async(req,res)=>{const{datasetId,provider,model,name,limit,apiKey}=req.body||{}; // apiKey: BYOK, used for this run only, never stored/logged/returned
 if(!datasetId)return res.status(400).json({error:'datasetId required'});
 let resolved;try{resolved=resolveProvider(provider,model);}
 catch(e){return res.status(400).json({error:e.message});}
 const ds=await Dataset.findById(datasetId);if(!ds)return res.status(404).json({error:'dataset not found'});
 const run=await EvalRun.create({name:name||`${resolved.model} on ${ds.name}`,datasetId,
  model:resolved.model,provider:resolved.provider,questionLimit:Math.min(Number(limit||25),1000)});
 await queue.enqueue(run._id,typeof apiKey==='string'&&apiKey.trim()?apiKey.trim():undefined); // inline: serverless freezes after response, background jobs stall
 const done=await EvalRun.findById(run._id).lean();
 res.status(202).json({run:{id:run._id,status:done.status,provider:run.provider,model:run.model,
  datasetId,summary:done.summary,error:done.error}});}));
app.get('/api/runs',wrap(async(req,res)=>res.json({runs:await EvalRun.find().sort({createdAt:-1}).limit(50).select('-details').lean()})));
app.get('/api/runs/:id',wrap(async(req,res)=>{const run=await EvalRun.findById(req.params.id).lean();
 if(!run)return res.status(404).json({error:'run not found'});res.json({run});}));
app.use((err,req,res,next)=>res.status(err.name==='CastError'?400:500).json({error:err.message}));
module.exports=app;
