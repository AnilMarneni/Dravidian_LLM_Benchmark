
// Seeds ALL in-repo datasets/questions (datasets/<language>/dataset_*.json).
const fs=require('fs');const path=require('path');const mongoose=require('mongoose');
const{Dataset,Question,EvalRun}=require('./models');const{connect}=require('./db');
const ROOT=path.join(__dirname,'..','datasets');
function seedVersion(root=ROOT){try{return JSON.parse(fs.readFileSync(path.join(root,'version.json'),'utf8')).seedVersion;}catch{return 'unversioned';}}
async function seedData(root=ROOT){
 const version=seedVersion(root);
 // Replace, never duplicate. Runs referencing old datasets are cleared too.
 await Dataset.deleteMany({});await Question.deleteMany({});await EvalRun.deleteMany({});
 let datasets=0,questions=0;const byLanguage={};
 for(const lang of fs.readdirSync(root).sort()){
  if(!fs.statSync(path.join(root,lang)).isDirectory())continue;
  for(const file of fs.readdirSync(path.join(root,lang)).sort()){
   const d=JSON.parse(fs.readFileSync(path.join(root,lang,file),'utf8'));
   const ds=await Dataset.create({name:d.name,description:d.description,language:d.language,
    category:d.category,difficulty:d.difficulty,questionCount:d.questions.length,sourceFile:`${lang}/${file}`,source:d.source,sourceUrl:d.sourceUrl,license:d.license,seedVersion:version});
   await Question.insertMany(d.questions.map(q=>({...q,datasetId:ds._id,language:q.language||d.language})));
   datasets++;questions+=d.questions.length;byLanguage[lang]=(byLanguage[lang]||0)+d.questions.length;}}
 return{datasets,questions,byLanguage,seedVersion:version};}
// Auto-seed on the real Mongo path: seed only when the datasets collection
// does not already hold the full seed set (40), so a fresh Atlas DB works
// without a manual seed step, restarts never duplicate data, and a partial
// or duplicated seed self-repairs. A lock document ensures only one
// serverless instance seeds at a time; others wait for it to finish.
const SeedLock=mongoose.models.SeedLock||mongoose.model('SeedLock',
 new mongoose.Schema({_id:String,createdAt:{type:Date,default:Date.now}}));
const EXPECTED_DATASETS=40;
async function isCurrent(){return await Dataset.countDocuments()===EXPECTED_DATASETS&&
 await Dataset.countDocuments({seedVersion:seedVersion()})===EXPECTED_DATASETS;}
let seeding=null;
async function seedIfEmpty(){
 if(await isCurrent())return{seeded:false};
 seeding=seeding||(async()=>{
  for(let attempt=0;attempt<120;attempt++){
   if(await isCurrent())return{seeded:false};
   try{await SeedLock.create({_id:'indicparam-seed'});}
   catch(e){ // another instance holds the lock: wait, or steal if stale
    const lock=await SeedLock.findById('indicparam-seed').lean();
    if(lock&&Date.now()-new Date(lock.createdAt).getTime()>5*60*1000)
     await SeedLock.deleteOne({_id:'indicparam-seed',createdAt:lock.createdAt});
    await new Promise(r=>setTimeout(r,500));continue;}
   try{
    if(await isCurrent())return{seeded:false};
    const counts=await seedData();return{seeded:true,...counts};
   }finally{await SeedLock.deleteOne({_id:'indicparam-seed'});}}
  return{seeded:false};})();
 try{return await seeding;}finally{seeding=null;}}
if(require.main===module)(async()=>{await connect();console.log(await seedData());await mongoose.disconnect();})()
 .catch(e=>{console.error(e);process.exit(1);});
module.exports={seedData,seedIfEmpty,seedVersion};
