import mongoose from "mongoose";
const applicationSchema=new mongoose.Schema({project:{type:mongoose.Schema.Types.ObjectId,ref:"Project",required:true},student:{type:mongoose.Schema.Types.ObjectId,ref:"User"},studentName:{type:String,required:true,trim:true},studentEmail:{type:String,required:true,trim:true,lowercase:true},skills:[String],message:{type:String,default:""},status:{type:String,enum:["Pending","Accepted","Rejected"],default:"Pending"}},{timestamps:true});
applicationSchema.index({project:1,studentEmail:1},{unique:true});
export default mongoose.model("Application",applicationSchema);
