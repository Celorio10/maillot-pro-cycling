import { env } from "cloudflare:workers";
import { cookies, headers } from "next/headers";

export async function GET() {
  const clientId=(env as unknown as {GOOGLE_CLIENT_ID?:string}).GOOGLE_CLIENT_ID;
  if(!clientId)return Response.json({error:"Google todavía no está configurado."},{status:503});
  const state=crypto.randomUUID();
  (await cookies()).set("maillot_oauth_state",state,{httpOnly:true,secure:true,sameSite:"lax",path:"/",maxAge:600});
  const h=await headers();
  const host=h.get("x-forwarded-host")||h.get("host");
  const protocol=h.get("x-forwarded-proto")||"https";
  const callback=`${protocol}://${host}/api/auth/google/callback`;
  const params=new URLSearchParams({client_id:clientId,redirect_uri:callback,response_type:"code",scope:"openid email profile",state,prompt:"select_account"});
  return Response.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
}
