
const mongoose=require('mongoose');
async function connect(uri){const u=uri||process.env.MONGODB_URI;
 if(!u)throw new Error('MONGODB_URI is not set (see .env.example)');
 await mongoose.connect(u);return mongoose.connection;}
module.exports={connect};
