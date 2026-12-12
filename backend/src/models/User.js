import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
 name:{type:String,required:true,trim:true,maxlength:80}, email:{type:String,required:true,unique:true,lowercase:true,trim:true}, password:{type:String,required:true,select:false}, role:{type:String,enum:["student","creator"],required:true}, headline:{type:String,default:"",maxlength:120}, bio:{type:String,default:"",maxlength:1000}, skills:[String], interests:[String], portfolio:{type:String,default:""}
},{timestamps:true});
export default mongoose.model("User",userSchema);
