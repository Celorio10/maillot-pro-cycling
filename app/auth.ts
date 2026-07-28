import { and, eq, gt } from "drizzle-orm";
import { cookies } from "next/headers";
import { getDb } from "../db";
import { sessions, users } from "../db/schema";

export type AppUser = { displayName:string; email:string };
export const SESSION_COOKIE="maillot_session";
const SESSION_DAYS=30;

function bytesToBase64(bytes:Uint8Array) {
  let binary="";
  bytes.forEach(byte=>binary+=String.fromCharCode(byte));
  return btoa(binary);
}

function base64ToBytes(value:string) {
  const binary=atob(value);
  return Uint8Array.from(binary,char=>char.charCodeAt(0));
}

export async function hashToken(token:string) {
  const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token));
  return bytesToBase64(new Uint8Array(digest));
}

export async function hashPassword(password:string) {
  const iterations=60000;
  const salt=crypto.getRandomValues(new Uint8Array(16));
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);
  const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations},key,256);
  return `pbkdf2_sha256$${iterations}$${bytesToBase64(salt)}$${bytesToBase64(new Uint8Array(bits))}`;
}

export async function verifyPassword(password:string,stored:string) {
  const [algorithm,iterations,salt,expected]=stored.split("$");
  if(algorithm!=="pbkdf2_sha256"||!iterations||!salt||!expected)return false;
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);
  const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:base64ToBytes(salt),iterations:Number(iterations)},key,256);
  const actual=new Uint8Array(bits); const target=base64ToBytes(expected);
  if(actual.length!==target.length)return false;
  let difference=0;
  for(let i=0;i<actual.length;i++)difference|=actual[i]^target[i];
  return difference===0;
}

export async function createSession(email:string) {
  const token=bytesToBase64(crypto.getRandomValues(new Uint8Array(32))).replaceAll("+","-").replaceAll("/","_").replaceAll("=","");
  const now=new Date(); const expiresAt=new Date(now.getTime()+SESSION_DAYS*86400000);
  await getDb().insert(sessions).values({tokenHash:await hashToken(token),userEmail:email,createdAt:now,expiresAt});
  const jar=await cookies();
  jar.set(SESSION_COOKIE,token,{httpOnly:true,secure:true,sameSite:"lax",path:"/",expires:expiresAt});
}

export async function destroySession() {
  const jar=await cookies(); const token=jar.get(SESSION_COOKIE)?.value;
  if(token)await getDb().delete(sessions).where(eq(sessions.tokenHash,await hashToken(token)));
  jar.set(SESSION_COOKIE,"",{httpOnly:true,secure:true,sameSite:"lax",path:"/",maxAge:0});
}

export async function getCurrentUser():Promise<AppUser|null> {
  const token=(await cookies()).get(SESSION_COOKIE)?.value;
  if(!token)return null;
  const rows=await getDb().select({email:users.email,displayName:users.displayName}).from(sessions).innerJoin(users,eq(sessions.userEmail,users.email)).where(and(eq(sessions.tokenHash,await hashToken(token)),gt(sessions.expiresAt,new Date()))).limit(1);
  return rows[0]??null;
}
