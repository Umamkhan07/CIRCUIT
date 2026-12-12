import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import projectRoutes from "./src/routes/projectRoutes.js";
import taskRoutes from "./src/routes/taskRoutes.js";
import applicationRoutes from "./src/routes/applicationRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";
dotenv.config();
if(!process.env.JWT_SECRET){console.error("JWT_SECRET is required. Set it in backend/.env before starting the API.");process.exit(1);}
const app=express();
app.use(cors({origin:process.env.CLIENT_ORIGIN||"http://localhost:5173"}));app.use(express.json({limit:"1mb"}));
app.get("/api/health",(_req,res)=>res.json({status:"ok",app:"CIRCUIT API"}));
app.use("/api/auth",authRoutes);app.use("/api/projects",projectRoutes);app.use("/api/tasks",taskRoutes);app.use("/api/applications",applicationRoutes);
const PORT=process.env.PORT||5000;
mongoose.connect(process.env.MONGO_URI||"mongodb://127.0.0.1:27017/circuit").then(()=>{console.log("MongoDB connected");app.listen(PORT,()=>console.log(`CIRCUIT API running on port ${PORT}`));}).catch(error=>{console.error("MongoDB connection failed:",error.message);process.exit(1);});
