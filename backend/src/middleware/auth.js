import {verifyToken} from "../utils/jwt.js";
export function requireAuth(req,res,next){const token=(req.headers.authorization||"").replace(/^Bearer\s+/i,"");if(!token)return res.status(401).json({message:"Sign in to continue."});try{req.user=verifyToken(token,process.env.JWT_SECRET);next();}catch{return res.status(401).json({message:"Your session expired. Sign in again."});}}
export function allowRoles(...roles){return(req,res,next)=>roles.includes(req.user?.role)?next():res.status(403).json({message:"This action is not available for your account role."});}
