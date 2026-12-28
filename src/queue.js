
// Lean in-process job queue replacing Redis/BullMQ.
// Tradeoff: zero extra infra and fine for a single instance / serverless demo,
// but jobs are lost on restart and do not scale across instances. The EvalRun
// document in MongoDB is the durable record; a stuck 'running' run after a
// restart can be re-queued manually. Swap back to BullMQ if multi-instance
// throughput or retries-with-backoff become real requirements.
const {EvalRun,Question}=require('./models');
const {getProvider,evaluateQuestion,summarise}=require('./evaluator');
let chain=Promise.resolve();let pending=0;
async function processRun(runId,apiKey){ // apiKey: per-run BYOK, memory only, never saved
 const run=await EvalRun.findById(runId);if(!run)return;
 run.status='running';run.startedAt=new Date();await run.save();
 try{
  const questions=await Question.find({datasetId:run.datasetId}).limit(run.questionLimit||1000).lean();
  const provider=getProvider(run.provider,run.model,{apiKey});const details=[];
  for(const q of questions)details.push(await evaluateQuestion(provider,q));
  run.details=details;
  // Mock/Groq/Gemini free tier: cost is $0. Only paid OpenAI uses the env rate.
  run.summary=summarise(details,run.provider==='openai'
   ?Number(process.env.MODEL_COST_PER_1K_TOKENS_USD||0):0);
  run.status='completed';run.completedAt=new Date();
 }catch(e){run.status='failed';run.error=e.message;}
 await run.save();return run;}
function enqueue(runId,apiKey){pending++;chain=chain.then(()=>processRun(runId,apiKey)).catch(()=>{}).finally(()=>pending--);return chain;}
module.exports={enqueue,processRun,drain:()=>chain,pendingCount:()=>pending};
