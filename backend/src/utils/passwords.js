import {randomBytes,scrypt as scryptCallback,timingSafeEqual} from "node:crypto";
import {promisify} from "node:util";
const scrypt=promisify(scryptCallback);
export async function hashPassword(password){const cost=16384,blockSize=8,parallelization=1,salt=randomBytes(16);const key=await scrypt(password,salt,64,{N:cost,r:blockSize,p:parallelization,maxmem:64*1024*1024});return `scrypt$${cost}$${blockSize}$${parallelization}$${salt.toString("base64url")}$${Buffer.from(key).toString("base64url")}`;}
export async function verifyPassword(password,encoded){try{const [scheme,n,r,p,saltText,keyText]=encoded.split("$");if(scheme!=="scrypt")return false;const expected=Buffer.from(keyText,"base64url"),salt=Buffer.from(saltText,"base64url");const actual=Buffer.from(await scrypt(password,salt,expected.length,{N:Number(n),r:Number(r),p:Number(p),maxmem:64*1024*1024}));return actual.length===expected.length&&timingSafeEqual(actual,expected);}catch{return false;}}
