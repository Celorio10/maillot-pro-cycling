import { eq } from "drizzle-orm";
import { createSession, destroySession, hashPassword, verifyPassword } from "../../auth";
import { getDb } from "../../../db";
import { users } from "../../../db/schema";

export async function POST(request:Request) {
 try {
  const body=await request.json() as {mode?:string;email?:string;password?:string;displayName?:string};
  const email=(body.email??"").trim().toLowerCase();
  const password=body.password??"";
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return Response.json({error:"Introduce un correo válido."},{status:400});
  if(password.length<8)return Response.json({error:"La contraseña debe tener al menos 8 caracteres."},{status:400});
  const db=getDb();
  const existing=(await db.select().from(users).where(eq(users.email,email)).limit(1))[0];
  if(body.mode==="register") {
    if(existing)return Response.json({error:"Ya existe una cuenta con ese correo."},{status:409});
    const now=new Date();
    await db.insert(users).values({email,displayName:(body.displayName?.trim()||email.split("@")[0]).slice(0,80),passwordHash:await hashPassword(password),authProvider:"email",createdAt:now,lastSeenAt:now});
  } else {
    if(!existing?.passwordHash||!await verifyPassword(password,existing.passwordHash))return Response.json({error:"Correo o contraseña incorrectos."},{status:401});
    await db.update(users).set({lastSeenAt:new Date()}).where(eq(users.email,email));
  }
  await createSession(email);
  return Response.json({ok:true});
 } catch(error) {
  console.error("Authentication error",error);
  return Response.json({error:"No se pudo completar la autenticación. Inténtalo de nuevo."},{status:500});
 }
}

export async function DELETE() {
  await destroySession();
  return Response.json({ok:true});
}
