import{useEffect,useRef,useState}from'react';
const api=(p,o)=>fetch(p,o).then(async r=>{const d=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(d.error||`Request failed (${r.status})`);return d;});
export default function App(){
 const[datasets,setDatasets]=useState([]);const[lang,setLang]=useState('');
 const[sel,setSel]=useState(null);const[questions,setQuestions]=useState([]);
 const[run,setRun]=useState(null);const[busy,setBusy]=useState(false);const[demo,setDemo]=useState(false);
 const[opening,setOpening]=useState(null);const[error,setError]=useState('');
 const[choice,setChoice]=useState('mock');const[configured,setConfigured]=useState({});
 const[apiKey,setApiKey]=useState(''); // BYOK: memory only, never localStorage, cleared after each run
 const detailRef=useRef(null);
 const MODELS=[
  {provider:'mock',model:'mock-model',label:'Mock (free, fake)'},
  {provider:'groq',model:'openai/gpt-oss-120b',label:'Groq GPT-OSS 120B (free tier)'},
  {provider:'gemini',model:'gemini-3.8-flash',label:'Gemini 3.8 Flash (free tier)'}];
 const selected=MODELS.find(m=>m.provider===choice)||MODELS[0];
 useEffect(()=>{api('/api/health').then(h=>{setDemo(!!h.demo);setConfigured(h.providers||{});}).catch(()=>{});},[]);
 useEffect(()=>{api('/api/datasets'+(lang?`?language=${lang}`:''))
  .then(d=>setDatasets(d.datasets||[]))
  .catch(e=>setError(`Could not load datasets: ${e.message}`));},[lang]);
 // The detail section renders below the 40-card grid, so scroll it into
 // view as soon as a dataset is selected or the click looks dead.
 useEffect(()=>{if(sel)detailRef.current?.scrollIntoView({behavior:'smooth',block:'start'});},[sel]);
 async function open(ds){setSel(ds);setRun(null);setQuestions([]);setError('');setOpening(ds._id);
  try{const d=await api(`/api/datasets/${ds._id}/questions?limit=10`);setQuestions(d.questions||[]);}
  catch(e){setError(`Could not load questions for ${ds.name}: ${e.message}`);}
  finally{setOpening(null);}}
 async function startRun(){setBusy(true);setError('');
  try{const d=await api('/api/runs',{method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({datasetId:sel._id,provider:selected.provider,model:selected.model,limit:25,
    ...(apiKey.trim()?{apiKey:apiKey.trim()}:{})})});
   let id=d.run.id;
   for(let i=0;i<60;i++){const r=await api(`/api/runs/${id}`);setRun(r.run);
    if(['completed','failed'].includes(r.run.status))break;
    await new Promise(s=>setTimeout(s,500));}}
  catch(e){setError(`Run failed to start: ${e.message}`);}
  setApiKey('');setBusy(false);}
 return(<main><h1>IndicParam-Eval</h1>
  {demo&&<p className="card">Demo mode: in-memory seeded data with a deterministic mock model. Set MONGODB_URI (MongoDB Atlas) for the persistent MERN deployment.</p>}
  <p className="muted">LLM evaluation on low-resource Dravidian languages: Telugu, Tamil, Kannada, Malayalam.
  Mock accuracy is chance-level and not a benchmark result; Groq/Gemini runs are real models on free-tier keys configured server-side.</p>
  <label>Language <select value={lang} onChange={e=>setLang(e.target.value)}>
   <option value="">All</option>{['telugu','tamil','kannada','malayalam'].map(l=><option key={l}>{l}</option>)}</select></label>
  <p className="muted">{datasets.length} datasets</p>
  {error&&<p className="card error" role="alert">{error}</p>}
  <div className="grid">{datasets.map(ds=>(<div className={'card'+(sel&&sel._id===ds._id?' selected':'')} key={ds._id}>
   <strong>{ds.name}</strong><p className="muted">{ds.language} · {ds.category} · {ds.difficulty} · {ds.questionCount} questions</p>
   <button disabled={opening===ds._id} onClick={()=>open(ds)}>
    {opening===ds._id?'Loading…':(sel&&sel._id===ds._id?'Browsing':'Browse')}</button></div>))}</div>
  {sel&&(<section className="card" ref={detailRef}><h2>{sel.name}</h2>
   <label>Model <select value={choice} onChange={e=>setChoice(e.target.value)}>
    {MODELS.map(m=><option key={m.provider} value={m.provider}>
     {m.label}{m.provider!=='mock'&&configured[m.provider]===false?' — key not set':''}</option>)}
   </select></label>{' '}
   {choice!=='mock'&&(<span><label>Your API key <input type="password" autoComplete="off"
     placeholder={choice==='groq'?'gsk_…':'Paste key'} value={apiKey}
     onChange={e=>setApiKey(e.target.value)}/></label>
    <span className="muted"> Used only for this run, sent over HTTPS, never stored.
     Get a free key: <a href="https://console.groq.com" target="_blank" rel="noreferrer">Groq</a> ·{' '}
     <a href="https://aistudio.google.com" target="_blank" rel="noreferrer">Gemini</a>.
     Leave empty to use a server-configured key.</span></span>)}{' '}
   <button disabled={busy} onClick={startRun}>{busy?'Running…':`Run evaluation (25 questions)`}</button>
   {run&&run.summary&&(<p>{run.provider} · {run.model} · Accuracy {run.summary.accuracy}% ({run.summary.correctCount}/{run.summary.totalCount}) ·
    tokens {run.summary.totalTokens} · cost ${run.summary.estimatedCostUsd}{run.provider!=='openai'?' (free tier)':''} ·
    avg latency {run.summary.avgLatencyMs} ms · status {run.status}</p>)}
   {run&&run.status==='failed'&&<p className="error" role="alert">Run failed ({run.provider} · {run.model}): {run.error}</p>}
   {opening===sel._id&&<p className="muted">Loading questions…</p>}
   {!opening&&!error&&questions.length===0&&<p className="muted">No questions returned for this dataset.</p>}
   <ol>{questions.map(q=>(<li key={q._id}>{q.questionText}
    <ul>{q.options.map((o,i)=><li key={i}>{'ABCD'[i]}) {o}</li>)}</ul></li>))}</ol>
  </section>)}
 </main>);}
