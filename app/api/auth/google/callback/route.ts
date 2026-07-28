import { env } from "cloudflare:workers";
import { eq } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { createSession } from "../../../../auth";
import { getDb } from "../../../../../db";
import { users } from "../../../../../db/schema";

export async function GET(request:Request) {
  const url=new URL(request.url);
  const state=url.searchParams.get("state"); const code=url.searchParams.get("code");
  const jar=await cookies(); const expected=jar.get("maillot_oauth_state")?.value;
  jar.set("maillot_oauth_state","",{path:"/",maxAge:0});
  if(!code||!state||state!==expected)return Response.redirect(new URL("/auth?error=google",request.url));
  const config=env as unknown as {GOOGLE_CLIENT_ID?:string;GOOGLE_CLIENT_SECRET?:string};
  if(!config.GOOGLE_CLIENT_ID||!config.GOOGLE_CLIENT_SECRET)return Response.redirect(new URL("/auth?error=config",request.url));
  const h=await headers(); const host=h.get("x-forwarded-host")||h.get("host"); const protocol=h.get("x-forwarded-proto")||"https";
  const redirectUri=`${protocol}://${host}/api/auth/google/callback`;
  const tokenResponse=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams({code,client_id:config.GOOGLE_CLIENT_ID,client_secret:config.GOOGLE_CLIENT_SECRET,redirect_uri:redirectUri,grant_type:"authorization_code"})});
  if(!tokenResponse.ok)return Response.redirect(new URL("/auth?error=google",request.url));
  const token=await tokenResponse.json() as {access_token:string};
  const profileResponse=await fetch("https://openidconnect.googleapis.com/v1/userinfo",{headers:{authorization:`Bearer ${token.access_token}`}});
  const profile=await profileResponse.json() as {email?:string;name?:string;email_verified?:boolean};
  if(!profile.email||!profile.email_verified)return Response.redirect(new URL("/auth?error=email",request.url));
  const email=profile.email.toLowerCase(); const db=getDb(); const now=new Date();
  await db.insert(users).values({email,displayName:(profile.name||email).slice(0,80),authProvider:"google",createdAt:now,lastSeenAt:now}).onConflictDoUpdate({target:users.email,set:{displayName:(profile.name||email).slice(0,80),lastSeenAt:now}});
  await createSession(email);
  return Response.redirect(new URL("/",request.url));
}
