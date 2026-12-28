import json, os, random, shutil
import pyarrow.parquet as pq
ROOT=os.path.expanduser("~/workspace/projects-mern/indicparam-eval/datasets")
LANGS=[("telugu","Telugu","tel_Telu"),("tamil","Tamil","tam_Taml"),("kannada","Kannada","kan_Knda"),("malayalam","Malayalam","mal_Mlym")]
MILU={"source":"AI4Bharat MILU-1.5 (validation split)","sourceUrl":"https://huggingface.co/datasets/ai4bharat/MILU-1.5","license":"CC-BY-4.0"}
BEL={"source":"Meta Belebele","sourceUrl":"https://huggingface.co/datasets/facebook/belebele","license":"CC-BY-SA-4.0"}
def slug(s): return s.lower().replace(" & ","-").replace(" ","-")
total=0
for lang,Lang,code in LANGS:
    rows=pq.read_table(f"/tmp/indic/{Lang}.parquet").to_pylist()
    domains=sorted(set(r['domain'] for r in rows))
    outdir=os.path.join(ROOT,lang); shutil.rmtree(outdir,ignore_errors=True); os.makedirs(outdir)
    idx=1; lang_total=0
    for dom in domains:
        pool=[r for r in rows if r['domain']==dom and all(r[f'option{i}'] for i in range(1,5)) and r['target'] in ('option1','option2','option3','option4')]
        random.Random(f"milu-{lang}-{dom}").shuffle(pool)
        qs=[]
        for r in pool[:30]:
            qs.append({"type":"mcq","questionText":r['question'],"options":[r[f'option{i}'] for i in range(1,5)],
              "correctAnswer":"ABCD"[int(r['target'][-1])-1],"explanation":"","language":lang,
              "sourceRef":f"MILU-1.5 {Lang} validation; domain={dom}; subject={r['subject']}"})
        d={"name":f"{Lang} MILU — {dom}","description":f"Real benchmark MCQ from AI4Bharat MILU-1.5 ({Lang}, validation split), {dom} domain. Original question/options/answer unmodified.",
           "language":lang,"category":slug(dom),"difficulty":"medium",**MILU,"questions":qs}
        json.dump(d,open(os.path.join(outdir,f"dataset_{idx:02d}.json"),"w"),ensure_ascii=False,indent=1)
        idx+=1; lang_total+=len(qs)
    brows=[json.loads(l) for l in open(f"/tmp/indic/{code}.jsonl")]
    random.Random(f"belebele-{lang}").shuffle(brows)
    for part in range(2):
        qs=[]
        for r in brows[part*25:(part+1)*25]:
            qs.append({"type":"mcq","questionText":r['flores_passage']+"\n\n"+r['question'],
              "options":[r[f'mc_answer{i}'] for i in range(1,5)],
              "correctAnswer":"ABCD"[int(r['correct_answer_num'])-1],"explanation":"","language":lang,
              "sourceRef":f"Belebele {code} q{r['question_number']}; passage source {r['link']}"})
        d={"name":f"{Lang} Belebele Reading Comprehension {part+1}","description":f"Real reading-comprehension MCQ from Meta Belebele ({Lang}). Original passage/question/options/answer unmodified.",
           "language":lang,"category":"reading-comprehension","difficulty":"medium",**BEL,"questions":qs}
        json.dump(d,open(os.path.join(outdir,f"dataset_{idx:02d}.json"),"w"),ensure_ascii=False,indent=1)
        idx+=1; lang_total+=len(qs)
    print(lang,lang_total); total+=lang_total
json.dump({"seedVersion":"2026-12-28-real-v1","sources":[MILU,BEL],"totalQuestions":total},open(os.path.join(ROOT,"version.json"),"w"),indent=1)
print("total",total)
