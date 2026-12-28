
const{test}=require('node:test');const assert=require('node:assert');
const{parseAnswer,mockProvider,evaluateQuestion,summarise}=require('../src/evaluator');
test('parseAnswer handles ANSWER: [X], bare and missing',()=>{
 assert.strictEqual(parseAnswer('reasoning ANSWER: [b]'),'B');
 assert.strictEqual(parseAnswer('ANSWER: C'),'C');
 assert.strictEqual(parseAnswer('no answer here'),'') ;});
test('mock provider is deterministic',async()=>{
 const p=mockProvider('mock-model');const a=await p.complete('same prompt');const b=await p.complete('same prompt');
 assert.deepStrictEqual(a,b);assert.match(a.text,/ANSWER: \[[A-D]\]/);});
test('scoring marks correct/incorrect against key',async()=>{
 const q={_id:'507f1f77bcf86cd799439011',questionText:'Q?',options:['a','b','c','d'],correctAnswer:'A'};
 const right=await evaluateQuestion({complete:async()=>({text:'ANSWER: [A]',tokensUsed:10})},q);
 const wrong=await evaluateQuestion({complete:async()=>({text:'ANSWER: [B]',tokensUsed:10})},q);
 assert.strictEqual(right.isCorrect,true);assert.strictEqual(wrong.isCorrect,false);});
test('summarise computes accuracy, tokens, cost, latency',()=>{
 const s=summarise([{isCorrect:true,tokensUsed:1000,latencyMs:10},{isCorrect:false,tokensUsed:1000,latencyMs:30}],0.5);
 assert.deepStrictEqual(s,{totalCount:2,correctCount:1,accuracy:50,totalTokens:2000,estimatedCostUsd:1,avgLatencyMs:20});});

const{resolveProvider,configuredProviders,chatProvider,geminiProvider,getProvider}=require('../src/evaluator');
function fakeRes(status,body,headers={}){return{status,ok:status>=200&&status<300,
 headers:{get:k=>headers[k.toLowerCase()]||null},json:async()=>body};}
test('resolveProvider defaults, env override and unknown provider',()=>{
 delete process.env.MODEL_PROVIDER;delete process.env.GROQ_MODEL;
 assert.deepStrictEqual(resolveProvider(),{provider:'mock',model:'mock-model',label:'Mock (free, fake)',freeTier:true});
 assert.strictEqual(resolveProvider('groq').model,'openai/gpt-oss-120b');
 assert.strictEqual(resolveProvider('gemini').model,'gemini-3.8-flash');
 assert.strictEqual(resolveProvider('groq','custom-model').model,'custom-model');
 process.env.GROQ_MODEL='env-model';
 assert.strictEqual(resolveProvider('groq').model,'env-model');
 delete process.env.GROQ_MODEL;
 assert.throws(()=>resolveProvider('nope'),/unknown provider/);});
test('configuredProviders reports booleans only',()=>{
 delete process.env.GROQ_API_KEY;process.env.GEMINI_API_KEY='test-key-not-real';
 const c=configuredProviders();
 assert.deepStrictEqual(c.mock,true);assert.strictEqual(c.groq,false);assert.strictEqual(c.gemini,true);
 assert.ok(!JSON.stringify(c).includes('test-key'));delete process.env.GEMINI_API_KEY;});
test('groq provider parses answer and usage, sends temp 0',async()=>{
 process.env.GROQ_API_KEY='test-key';let seen;
 const p=chatProvider('groq','openai/gpt-oss-120b',{fetch:async(url,opts)=>{seen={url,opts};
  return fakeRes(200,{choices:[{message:{content:'ANSWER: [B]'}}],usage:{total_tokens:42}});}});
 const out=await p.complete('prompt');
 assert.strictEqual(out.text,'ANSWER: [B]');assert.strictEqual(out.tokensUsed,42);
 assert.match(seen.url,/api\.groq\.com\/openai\/v1\/chat\/completions/);
 const body=JSON.parse(seen.opts.body);
 assert.strictEqual(body.temperature,0);assert.strictEqual(body.model,'openai/gpt-oss-120b');
 delete process.env.GROQ_API_KEY;});
test('missing key, 401 and 429 errors are clear; 429 retries once',async()=>{
 delete process.env.GROQ_API_KEY;
 await assert.rejects(()=>chatProvider('groq','m').complete('p'),/GROQ_API_KEY not set — paste your API key/);
 process.env.GROQ_API_KEY='bad';
 await assert.rejects(()=>chatProvider('groq','m',{fetch:async()=>fakeRes(401,{})}).complete('p'),
  /rejected the API key \(401\).*GROQ_API_KEY/);
 let calls=0;
 const out=await chatProvider('groq','m',{sleep:async()=>{},fetch:async()=>{calls++;
  return calls===1?fakeRes(429,{},{'retry-after':'1'})
   :fakeRes(200,{choices:[{message:{content:'ANSWER: [A]'}}],usage:{total_tokens:1}});}}).complete('p');
 assert.strictEqual(calls,2);assert.strictEqual(out.text,'ANSWER: [A]');
 await assert.rejects(()=>chatProvider('groq','m',{sleep:async()=>{},
  fetch:async()=>fakeRes(429,{})}).complete('p'),/free-tier rate limit hit \(429\)/);
 delete process.env.GROQ_API_KEY;});
test('gemini provider parses parts and usageMetadata',async()=>{
 process.env.GEMINI_API_KEY='test-key';let seen;
 const p=geminiProvider('gemini-3.8-flash',{fetch:async(url,opts)=>{seen={url,opts};
  return fakeRes(200,{candidates:[{content:{parts:[{text:'ANSWER: '},{text:'[C]'}]}}],
   usageMetadata:{totalTokenCount:77}});}});
 const out=await p.complete('prompt');
 assert.strictEqual(out.text,'ANSWER: [C]');assert.strictEqual(out.tokensUsed,77);
 assert.match(seen.url,/generativelanguage\.googleapis\.com\/v1beta\/models\/gemini-3\.8-flash:generateContent/);
 assert.strictEqual(seen.opts.headers['x-goog-api-key'],'test-key');
 assert.strictEqual(JSON.parse(seen.opts.body).generationConfig.temperature,0);
 delete process.env.GEMINI_API_KEY;
 await assert.rejects(()=>geminiProvider('m').complete('p'),/GEMINI_API_KEY not set — paste your API key/);});
test('getProvider routes by name',async()=>{
 const out=await getProvider('mock','mock-model').complete('hi');
 assert.match(out.text,/ANSWER: \[[A-D]\]/);});

test('BYOK per-run key overrides env and is used in auth header',async()=>{
 process.env.GROQ_API_KEY='env-key';let auth;
 const p=chatProvider('groq','m',{apiKey:'byok-secret',fetch:async(url,opts)=>{auth=opts.headers.authorization;
  return fakeRes(200,{choices:[{message:{content:'ANSWER: [D]'}}],usage:{total_tokens:1}});}});
 await p.complete('p');assert.strictEqual(auth,'Bearer byok-secret');
 delete process.env.GROQ_API_KEY;
 // BYOK works with no env key at all (Gemini header)
 let gkey;const g=geminiProvider('m',{apiKey:'byok-gemini',fetch:async(url,opts)=>{gkey=opts.headers['x-goog-api-key'];
  return fakeRes(200,{candidates:[{content:{parts:[{text:'ANSWER: [A]'}]}}],usageMetadata:{totalTokenCount:1}});}});
 await g.complete('p');assert.strictEqual(gkey,'byok-gemini');});
