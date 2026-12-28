
const mongoose=require('mongoose');
const Dataset=new mongoose.Schema({name:{type:String,required:true,trim:true},description:String,
 language:{type:String,required:true,index:true,enum:['telugu','tamil','kannada','malayalam','code-mixed']},
 category:{type:String,required:true,index:true},difficulty:{type:String,default:'medium'},
 questionCount:{type:Number,default:0},sourceFile:String,source:String,sourceUrl:String,license:String,seedVersion:String},{timestamps:true});
const Question=new mongoose.Schema({datasetId:{type:mongoose.Schema.Types.ObjectId,ref:'Dataset',required:true,index:true},
 type:{type:String,default:'mcq'},questionText:{type:String,required:true},options:[String],
 correctAnswer:{type:String,required:true},explanation:String,language:{type:String,required:true},sourceRef:String},{timestamps:true});
const EvalRun=new mongoose.Schema({name:String,datasetId:{type:mongoose.Schema.Types.ObjectId,ref:'Dataset',required:true,index:true},
 model:{type:String,required:true},provider:{type:String,default:'mock'},questionLimit:{type:Number,default:25},
 status:{type:String,enum:['pending','running','completed','failed'],default:'pending',index:true},
 error:String,startedAt:Date,completedAt:Date,
 summary:{totalCount:Number,correctCount:Number,accuracy:Number,totalTokens:Number,estimatedCostUsd:Number,avgLatencyMs:Number},
 details:[{questionId:{type:mongoose.Schema.Types.ObjectId,ref:'Question'},rawResponse:String,parsedAnswer:String,
   isCorrect:Boolean,latencyMs:Number,tokensUsed:Number}]},{timestamps:true});
module.exports={Dataset:mongoose.model('Dataset',Dataset),Question:mongoose.model('Question',Question),EvalRun:mongoose.model('EvalRun',EvalRun)};
