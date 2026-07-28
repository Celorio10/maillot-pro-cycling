"use client";

import { FormEvent, useState } from "react";

export default function AuthPage() {
  const [mode,setMode]=useState<"login"|"register">("login");
  const [error,setError]=useState(""); const [loading,setLoading]=useState(false);
  const submit=async(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault(); setLoading(true); setError("");
    const data=new FormData(event.currentTarget);
    const response=await fetch("/api/auth",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({mode,email:data.get("email"),password:data.get("password"),displayName:data.get("displayName")})});
    const result=await response.json() as {error?:string};
    if(response.ok)window.location.href="/"; else {setError(result.error||"No se pudo iniciar sesión.");setLoading(false)}
  };
  return <main className="authPage"><a className="authBrand" href="/"><span>M</span><b>MAÍLLOT</b></a><section><p className="eyebrow">TU CARRERA · TU CUENTA</p><h1>{mode==="login"?"Vuelve al pelotón":"Hazte profesional"}</h1><p>Guarda tus temporadas, continúa desde cualquier dispositivo y entra en la clasificación mundial.</p><a className="googleButton" href="/api/auth/google/start"><b>G</b> CONTINUAR CON GOOGLE</a><div className="authDivider"><span>O CON CORREO</span></div><form onSubmit={submit}>{mode==="register"&&<label>NOMBRE<input name="displayName" required maxLength={80} autoComplete="name"/></label>}<label>CORREO<input name="email" type="email" required autoComplete="email"/></label><label>CONTRASEÑA<input name="password" type="password" minLength={8} required autoComplete={mode==="login"?"current-password":"new-password"}/></label>{error&&<p className="authError">! {error}</p>}<button disabled={loading}>{loading?"COMPROBANDO…":mode==="login"?"INICIAR SESIÓN →":"CREAR CUENTA →"}</button></form><button className="authSwitch" onClick={()=>{setMode(mode==="login"?"register":"login");setError("")}}>{mode==="login"?"¿Aún no tienes cuenta? Regístrate":"¿Ya tienes cuenta? Inicia sesión"}</button></section></main>;
}
