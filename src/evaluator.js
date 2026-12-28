// Pluggable model providers. Default: deterministic mock (no network, no cost),
// so tests/load tests are reproducible. Real free-tier providers: Groq and
// Google Gemini (keys via env, never in code). OpenAI kept for paid use.
// Provider is chosen per run (UI dropdown) or by MODEL_PROVIDER env default.
// Model defaults are env-overridable because free-tier lineups change often:
// as of Dec 2026 Groq retired Llama 3.3 70B from its free tier (free text
// models: openai/gpt-oss-120b, openai/gpt-oss-20b, qwen) and Gemini 2.5 Flash
// was retired in favour of gemini-3.8-flash on the free tier.
const crypto=require('crypto');
const PROVIDERS={
 mock:{label:'Mock (free, fake)',defaultModel:'mock-model',envKey:null,freeTier:true},
 groq:{label:'Groq GPT-OSS 120B (free tier)',defaultModel:'openai/gpt-oss-120b',envKey:'GROQ_API_KEY',modelEnv:'GROQ_MODEL',freeTier:true},
 gemini:{label:'Gemini 3.8 Flash (free tier)',defaultModel:'gemini-3.8-flash',envKey:'GEMINI_API_KEY',modelEnv:'GEMINI_MODEL',freeTier:true},
 openai:{label:'OpenAI (paid)',defaultModel:'gpt-4o-mini',envKey:'OPENAI_API_KEY',modelEnv:'OPENAI_MODEL',freeTier:false}};
function parseAnswer(text){const m=String(text||'').match(/ANSWER:\s*\[?([A-D])\]?/i);if(m)return m[1].toUpperCase();
 const s=String(text||'').match(/\b([A-D])\b/);return s?s[1].toUpperCase():'';}
function buildPrompt(q){const opts=q.options.map((o,i)=>`${'ABCD'[i]}) ${o}`).join('\n');
 return `Read the question and select the correct option. Respond ONLY as 'ANSWER: [X]'.\nQuestion: ${q.questionText}\nOptions:\n${opts}`;}
// Resolve requested provider/model (per run) against env defaults.
// Throws on an unknown provider so the API can 400 instead of silently mocking.
function resolveProvider(provider,model){
 const name=String(provider||process.env.MODEL_PROVIDER||'mock').toLowerCase();
 const meta=PROVIDERS[name];
 if(!meta)throw new Error(`unknown provider '${name}' (use mock, groq, gemini or openai)`);
 const chosen=(model&&model!=='mock-model')?model
  :(meta.modelEnv&&process.env[meta.modelEnv])||meta.defaultModel;
 return{provider:name,model:chosen,label:meta.label,freeTier:meta.freeTier};}
// Booleans only — key values never leave the server.
function configuredProviders(){const out={};
 for(const[name,meta]of Object.entries(PROVIDERS))out[name]=!meta.envKey||!!process.env[meta.envKey];
 return out;}
function missingKeyError(meta){return new Error(
 `${meta.envKey} not set — paste your API key in the UI for this run, or set ${meta.envKey} in Vercel and redeploy`);}
const sleep=ms=>new Promise(s=>setTimeout(s,ms));
// One retry on 429 with backoff (Retry-After honoured, capped), then a clear
// rate-limit error. No retry storm: free tiers are quota-bound, not flaky.
async function fetchWithRetry(url,opts,deps={}){
 const doFetch=deps.fetch||fetch;const wait=deps.sleep||sleep;
 let r=await doFetch(url,opts);
 if(r.status===429){const ra=Number(r.headers&&r.headers.get&&r.headers.get('retry-after'));
  await wait(Math.min(ra>0?ra*1000:2000,10000));r=await doFetch(url,opts);}
 return r;}
async function providerError(name,meta,r){
 if(r.status===401||r.status===403)return new Error(
  `${name} rejected the API key (${r.status}) — check ${meta.envKey} in Vercel`);
 if(r.status===429)return new Error(
  `${name} free-tier rate limit hit (429) — wait a minute, or the daily quota is exhausted; try fewer questions`);
 let detail='';try{const j=await r.json();detail=(j.error&&(j.error.message||j.error))||'';}catch{}
 return new Error(`${name} HTTP ${r.status}${detail?`: ${String(detail).slice(0,200)}`:''}`);}
function mockProvider(model){return{async complete(prompt){
 // Deterministic pseudo-answer: hash of prompt -> A-D. NOT a real model; accuracy
 // against the answer key is therefore ~chance and must never be quoted as a benchmark.
 const h=crypto.createHash('sha256').update(model+prompt).digest()[0];
 return{text:`ANSWER: [${'ABCD'[h%4]}]`,tokensUsed:prompt.split(/\s+/).length+4};}};}
// OpenAI-compatible chat completions (Groq, OpenAI).
function chatProvider(name,model,deps={}){const meta=PROVIDERS[name];
 const url=name==='groq'?'https://api.groq.com/openai/v1/chat/completions'
  :'https://api.openai.com/v1/chat/completions';
 return{async complete(prompt){
  const key=deps.apiKey||process.env[meta.envKey];if(!key)throw missingKeyError(meta);
  const body={model,temperature:0,max_tokens:256,messages:[{role:'user',content:prompt}]};
  if(model.startsWith('openai/gpt-oss'))body.reasoning_effort='low';
  const r=await fetchWithRetry(url,{method:'POST',
   headers:{'content-type':'application/json',authorization:`Bearer ${key}`},
   body:JSON.stringify(body)},deps);
  if(!r.ok)throw await providerError(name==='groq'?'Groq':'OpenAI',meta,r);
  const j=await r.json();
  return{text:(j.choices&&j.choices[0]&&j.choices[0].message.content)||'',
   tokensUsed:j.usage?j.usage.total_tokens:0};}};}
function geminiProvider(model,deps={}){const meta=PROVIDERS.gemini;
 return{async complete(prompt){
  const key=deps.apiKey||process.env[meta.envKey];if(!key)throw missingKeyError(meta);
  const url=`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const r=await fetchWithRetry(url,{method:'POST',
   headers:{'content-type':'application/json','x-goog-api-key':key},
   body:JSON.stringify({contents:[{parts:[{text:prompt}]}],
    generationConfig:{temperature:0,maxOutputTokens:256}})},deps);
  if(!r.ok)throw await providerError('Gemini',meta,r);
  const j=await r.json();
  const parts=(j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts)||[];
  return{text:parts.map(p=>p.text||'').join(''),
   tokensUsed:(j.usageMetadata&&j.usageMetadata.totalTokenCount)||0};}};}
function getProvider(name,model,deps){
 const{provider,model:chosen}=resolveProvider(name,model);
 if(provider==='mock')return mockProvider(chosen);
 if(provider==='gemini')return geminiProvider(chosen,deps);
 return chatProvider(provider,chosen,deps);}
async function evaluateQuestion(provider,q){const t0=Date.now();const out=await provider.complete(buildPrompt(q));
 const parsedAnswer=parseAnswer(out.text);
 return{questionId:q._id,rawResponse:out.text,parsedAnswer,
  isCorrect:parsedAnswer===String(q.correctAnswer).toUpperCase(),
  latencyMs:Date.now()-t0,tokensUsed:out.tokensUsed||0};}
function summarise(details,costPer1k=0){const total=details.length;
 const correct=details.filter(d=>d.isCorrect).length;
 const tokens=details.reduce((a,d)=>a+d.tokensUsed,0);
 return{totalCount:total,correctCount:correct,accuracy:total?+(100*correct/total).toFixed(2):0,
  totalTokens:tokens,estimatedCostUsd:+((tokens/1000)*costPer1k).toFixed(6),
  avgLatencyMs:total?+(details.reduce((a,d)=>a+d.latencyMs,0)/total).toFixed(2):0};}
module.exports={PROVIDERS,parseAnswer,buildPrompt,resolveProvider,configuredProviders,
 mockProvider,chatProvider,geminiProvider,getProvider,evaluateQuestion,summarise};
