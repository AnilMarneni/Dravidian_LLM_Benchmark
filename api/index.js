// Vercel serverless entry. With MONGODB_URI set: real MongoDB path.
// Without it: DEMO_MODE in-memory seeded demo (labelled in UI), so the
// deployment works before Atlas is provisioned.
if(!process.env.MONGODB_URI)process.env.DEMO_MODE='1';
const app=require('../src/app');const{connect}=require('../src/db');const{seedIfEmpty}=require('../src/seed');const mongoose=require('mongoose');
let ready;module.exports=async(req,res)=>{
 if(process.env.DEMO_MODE!=='1'){ready=ready||(async()=>{if(mongoose.connection.readyState!==1)await connect();await seedIfEmpty();})().catch(e=>{ready=null;throw e;});await ready;}
 return app(req,res);};
