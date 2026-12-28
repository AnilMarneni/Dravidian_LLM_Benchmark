
const app=require('./app');const{connect}=require('./db');const{seedIfEmpty}=require('./seed');
(async()=>{await connect();await seedIfEmpty();const port=process.env.PORT||4000;
 app.listen(port,()=>console.log(`IndicParam-Eval API on :${port}`));})()
 .catch(e=>{console.error(e.message);process.exit(1);});
