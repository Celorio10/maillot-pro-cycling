"use client";

import { useEffect, useRef, useState } from "react";

type Specialty = "Escalador" | "Clasicómano" | "Sprinter" | "Contrarrelojista" | "Todoterreno";
type Race = { name: string; type: string; level: string; terrain: string; days: number; prestige: number };
type Rider = { name: string; team: string; score: number; role: string };
type UciRankingRider = {
  rank: number; previousRank: number; name: string; team: string; nation: string;
  nationName: string; age: number|null; points: number;
};
type UciRankingResponse = {
  riders: UciRankingRider[]; season: number; total: number; publishedAt: string|null;
  checkedAt: string; source: string;
};
type User = { email: string; displayName: string };
type SaveSummary = { id: string; riderName: string; season: number; week: number; uciPoints: number; gameState: Game; updatedAt: string };
type Feedback = { kind: "success"|"warning"|"danger"; kicker: string; title: string; summary: string; changes: string[]; detail?: string };
type SeasonStats = { uci:number; wins:number; top10:number; raceDays:number; dnfs:number; bestPlace:number; trophies:string[] };
type SeasonSummary = SeasonStats & { season:number; team:string; missed:number; ratingStart:number; ratingEnd:number; verdict:string };
type Game = {
  name: string; age: number; country: string; specialty: Specialty; team: string;
  season: number; week: number; energy: number; form: number; morale: number; health: number;
  uci: number; fantasy: number; value: number; salary: number; level: number; xp: number;
  stats: Record<string, number>; results: { race: string; place: number; points: number; note: string }[];
  trophies: string[]; injury: string; contract: number;
  reputation: number; teamTrust: number; wins: number; raceDays: number; achievements: string[];
  seasonUci?: number; lastUciGain?: number;
  yearWeek?: number; seasonPlanned?: boolean; selectedRaces?: number[]; missedRaces?: string[]; dnfs?: number;
  seasonStats?: SeasonStats; seasonStartOverall?: number; seasonHistory?: SeasonSummary[]; pendingSeasonSummary?: SeasonSummary;
  activeTour?: { race: string; stage: number; gc: number; points: number; mountain: number; youth: number; stageWins: number };
};

const teams = [
  { name:"UAE Team Emirates XRG", tier:"WorldTour", country:"🇦🇪", focus:"Vueltas", stars:"T. Pogačar · J. Almeida", rating:99 },
  { name:"Team Visma | Lease a Bike", tier:"WorldTour", country:"🇳🇱", focus:"Vueltas", stars:"J. Vingegaard · W. van Aert", rating:96 },
  { name:"Lidl–Trek", tier:"WorldTour", country:"🇺🇸", focus:"Completo", stars:"M. Pedersen · J. Ciccone", rating:93 },
  { name:"Red Bull–BORA–hansgrohe", tier:"WorldTour", country:"🇩🇪", focus:"Vueltas", stars:"R. Evenepoel · F. Lipowitz", rating:94 },
  { name:"INEOS Grenadiers", tier:"WorldTour", country:"🇬🇧", focus:"Etapas", stars:"C. Rodríguez · O. Onley", rating:91 },
  { name:"Soudal Quick-Step", tier:"WorldTour", country:"🇧🇪", focus:"Clásicas", stars:"T. Merlier · M. Landa", rating:90 },
  { name:"Alpecin–Premier Tech", tier:"WorldTour", country:"🇧🇪", focus:"Clásicas", stars:"M. van der Poel · J. Philipsen", rating:95 },
  { name:"Decathlon CMA CGM", tier:"WorldTour", country:"🇫🇷", focus:"Completo", stars:"P. Roglič · P. Lapeira", rating:91 },
  { name:"Bahrain Victorious", tier:"WorldTour", country:"🇧🇭", focus:"Etapas", stars:"A. Tiberi · S. Buitrago", rating:88 },
  { name:"EF Education–EasyPost", tier:"WorldTour", country:"🇺🇸", focus:"Ataques", stars:"B. Healy · R. Carapaz", rating:89 },
  { name:"Groupama–FDJ United", tier:"WorldTour", country:"🇫🇷", focus:"Jóvenes", stars:"R. Grégoire · D. Gaudu", rating:86 },
  { name:"Movistar Team", tier:"WorldTour", country:"🇪🇸", focus:"Vueltas", stars:"E. Mas · I. Romeo", rating:87 },
  { name:"Team Jayco AlUla", tier:"WorldTour", country:"🇦🇺", focus:"Sprints", stars:"M. Matthews · B. O'Connor", rating:88 },
  { name:"XDS Astana Team", tier:"WorldTour", country:"🇰🇿", focus:"Puntos", stars:"S. Velasco · M. Tejada", rating:85 },
  { name:"Team Picnic PostNL", tier:"WorldTour", country:"🇳🇱", focus:"Jóvenes", stars:"F. Jakobsen · W. Barguil", rating:83 },
  { name:"Lotto–Intermarché", tier:"WorldTour", country:"🇧🇪", focus:"Clásicas", stars:"A. De Lie · B. Girmay", rating:89 },
  { name:"NSN Cycling Team", tier:"WorldTour", country:"🇮🇱", focus:"Etapas", stars:"D. Gee · M. Woods", rating:86 },
  { name:"Uno-X Mobility", tier:"WorldTour", country:"🇳🇴", focus:"Ataques", stars:"T. H. Johannessen · S. Wærenskjold", rating:87 },
  { name:"Pinarello–Q36.5", tier:"ProTeam", country:"🇨🇭", focus:"Clásicas", stars:"T. Pidcock · F. Christen", rating:88 },
  { name:"Tudor Pro Cycling", tier:"ProTeam", country:"🇨🇭", focus:"Completo", stars:"M. Hirschi · J. Alaphilippe", rating:87 },
  { name:"Cofidis", tier:"ProTeam", country:"🇫🇷", focus:"Etapas", stars:"B. Coquard · E. Buchmann", rating:83 },
  { name:"Caja Rural–Seguros RGA", tier:"ProTeam", country:"🇪🇸", focus:"Escapadas", stars:"J. Orluis Aular · A. Barceló", rating:78 },
  { name:"Equipo Kern Pharma", tier:"ProTeam", country:"🇪🇸", focus:"Jóvenes", stars:"P. Castrillo · R. García Pierna", rating:80 },
  { name:"Euskaltel–Euskadi", tier:"ProTeam", country:"🇪🇸", focus:"Montaña", stars:"M. Bizkarra · X. Berasategi", rating:77 },
  { name:"TotalEnergies", tier:"ProTeam", country:"🇫🇷", focus:"Escapadas", stars:"E. Tesson · J. Dujardin", rating:79 },
  { name:"Team Polti VisitMalta", tier:"ProTeam", country:"🇮🇹", focus:"Jóvenes", stars:"D. Piganzoli · G. Lonardi", rating:79 },
  { name:"Team Novo Nordisk", tier:"ProTeam", country:"🇺🇸", focus:"Desarrollo", stars:"D. Lozano · A. Peron", rating:74 },
];

const riders: Rider[] = [
  {name:"Tadej Pogačar",team:"UAE Team Emirates XRG",score:100,role:"Todoterreno"},
  {name:"Jonas Vingegaard",team:"Team Visma | Lease a Bike",score:96,role:"Vueltas"},
  {name:"Mathieu van der Poel",team:"Alpecin–Premier Tech",score:95,role:"Clásicas"},
  {name:"Remco Evenepoel",team:"Red Bull–BORA–hansgrohe",score:94,role:"Crono"},
  {name:"Mads Pedersen",team:"Lidl–Trek",score:92,role:"Clásicas"},
  {name:"Wout van Aert",team:"Team Visma | Lease a Bike",score:91,role:"Todoterreno"},
  {name:"Jasper Philipsen",team:"Alpecin–Premier Tech",score:90,role:"Sprint"},
  {name:"João Almeida",team:"UAE Team Emirates XRG",score:89,role:"Vueltas"},
  {name:"Ben Healy",team:"EF Education–EasyPost",score:88,role:"Atacante"},
  {name:"Tom Pidcock",team:"Pinarello–Q36.5",score:88,role:"Clásicas"},
];

const calendar: Race[] = [
  {name:"Challenge Mallorca",type:"1.Pro",level:"Preparación",terrain:"Mixto",days:1,prestige:3},
  {name:"UAE Tour",type:"2.UWT",level:"WorldTour",terrain:"Montaña + crono",days:7,prestige:6},
  {name:"Strade Bianche",type:"1.UWT",level:"Monumento moderno",terrain:"Gravel y muros",days:1,prestige:8},
  {name:"Milano–Sanremo",type:"1.UWT",level:"Monumento",terrain:"Clásica rápida",days:1,prestige:10},
  {name:"Itzulia Basque Country",type:"2.UWT",level:"WorldTour",terrain:"Media montaña",days:6,prestige:7},
  {name:"Liège–Bastogne–Liège",type:"1.UWT",level:"Monumento",terrain:"Muros",days:1,prestige:10},
  {name:"Giro d'Italia",type:"2.UWT",level:"Grand Tour",terrain:"Completo",days:21,prestige:14},
  {name:"Critérium du Dauphiné",type:"2.UWT",level:"WorldTour",terrain:"Alta montaña",days:8,prestige:8},
  {name:"Tour de France",type:"2.UWT",level:"Grand Tour",terrain:"Completo",days:21,prestige:18},
  {name:"Clásica San Sebastián",type:"1.UWT",level:"WorldTour",terrain:"Muros",days:1,prestige:7},
  {name:"La Vuelta",type:"2.UWT",level:"Grand Tour",terrain:"Montaña",days:21,prestige:13},
  {name:"Mundial en ruta",type:"CM",level:"Campeonato",terrain:"Mixto",days:1,prestige:15},
  {name:"Il Lombardia",type:"1.UWT",level:"Monumento",terrain:"Montaña",days:1,prestige:10},
];
const raceWeeks = [4,7,10,12,15,18,21,25,29,33,36,40,44];

const baseStats: Record<Specialty, Record<string, number>> = {
  Escalador:{MON:78,LLA:57,CRONO:64,SPR:52,TEC:65,RES:72},
  Clasicómano:{MON:67,LLA:73,CRONO:66,SPR:72,TEC:80,RES:75},
  Sprinter:{MON:48,LLA:77,CRONO:57,SPR:84,TEC:72,RES:66},
  Contrarrelojista:{MON:65,LLA:78,CRONO:84,SPR:57,TEC:66,RES:74},
  Todoterreno:{MON:72,LLA:72,CRONO:72,SPR:68,TEC:72,RES:74},
};

const emptySeasonStats:SeasonStats={uci:0,wins:0,top10:0,raceDays:0,dnfs:0,bestPlace:999,trophies:[]};
const defaultGame: Game = {name:"",age:19,country:"España",specialty:"Escalador",team:"Equipo Kern Pharma",season:2026,week:0,yearWeek:1,seasonPlanned:false,selectedRaces:[],missedRaces:[],dnfs:0,seasonStats:{...emptySeasonStats},seasonHistory:[],energy:92,form:64,morale:72,health:100,uci:0,fantasy:0,value:0.18,salary:54000,level:1,xp:0,stats:baseStats.Escalador,results:[],trophies:[],injury:"",contract:2027,reputation:12,teamTrust:45,wins:0,raceDays:0,achievements:[]};
function normalizeGame(value:Partial<Game>):Game {
  const legacyWeek=Math.max(0,Math.min(calendar.length-1,Number(value.week)||0));
  const legacySeasonStats=value.seasonStats??{...emptySeasonStats,uci:Number(value.seasonUci)||0};
  return {...defaultGame,...value,week:legacyWeek,yearWeek:Number(value.yearWeek)||raceWeeks[legacyWeek]||1,seasonPlanned:value.seasonPlanned??true,selectedRaces:Array.isArray(value.selectedRaces)?value.selectedRaces:calendar.map((_,i)=>i),missedRaces:Array.isArray(value.missedRaces)?value.missedRaces:[],dnfs:Number(value.dnfs)||0,uci:Number(value.uci)||0,seasonUci:Number(value.seasonUci)||0,lastUciGain:Number(value.lastUciGain)||0,fantasy:Number(value.fantasy)||0,seasonStats:{...emptySeasonStats,...legacySeasonStats,trophies:Array.isArray(legacySeasonStats.trophies)?legacySeasonStats.trophies:[]},seasonHistory:Array.isArray(value.seasonHistory)?value.seasonHistory:[],stats:{...baseStats[value.specialty??defaultGame.specialty],...(value.stats??{})},results:Array.isArray(value.results)?value.results:[],trophies:Array.isArray(value.trophies)?value.trophies:[],achievements:Array.isArray(value.achievements)?value.achievements:[]};
}
function uciPointsFor(place:number,prestige:number,scope:"stage"|"race"|"gc") {
  let points=0;
  if(place===1) points=prestige*(scope==="stage"?10:scope==="gc"?22:18);
  else if(place<=3) points=prestige*(scope==="stage"?6:scope==="gc"?13:10);
  else if(place<=10) points=Math.round(prestige*(scope==="stage"?3:scope==="gc"?7:5));
  else if(place<=20) points=Math.round(prestige*(scope==="stage"?1.5:scope==="gc"?4:3));
  else if(place<=40) points=Math.max(2,Math.round(prestige*(scope==="stage" ? 0.65 : 1.2)));
  else if(place<=60) points=Math.max(1,Math.round(prestige*.45));
  return Math.max(scope==="stage"?1:scope==="gc"?3:2,points);
}

function MiniIcon({children}:{children:string}) { return <span className="icon" aria-hidden>{children}</span> }
function Meter({label,value,color="lime"}:{label:string,value:number,color?:string}) {
  return <div className="meter"><div><span>{label}</span><b>{Math.round(value)}</b></div><i><em className={color} style={{width:`${Math.max(0,Math.min(100,value))}%`}}/></i></div>
}
function stageTerrainFor(race:Race, stage:number) {
  if(race.days===1) return race.terrain;
  if(stage===race.days-1) return "Contrarreloj";
  if(stage%5===4) return "Alta montaña";
  if(stage%4===3) return "Media montaña";
  if(stage%3===2) return "Sprint";
  return "Llano";
}
function textHash(value:string) {
  return [...value].reduce((sum,char)=>(sum*31+char.charCodeAt(0))%100000,17);
}
function profileFor(race:Race, stage:number) {
  const terrain=stageTerrainFor(race,stage);
  const seed=textHash(`${race.name}-${stage}`);
  const mountainous=/Montaña|muros|Muros|Gravel|Mixto/.test(terrain);
  const medium=/Media|Mixto|Gravel|muros|Muros/.test(terrain);
  const chrono=/crono|Contrarreloj/.test(terrain);
  const distance=chrono?24+seed%24:138+seed%79;
  const elevation=mountainous?2900+seed%1900:medium?1700+seed%1300:550+seed%850;
  const climbCount=mountainous?4+seed%3:medium?2+seed%3:seed%2;
  const wind=8+seed%25;
  const windDirection=["Lateral","De cara","Favorable"][seed%3];
  const finish=mountainous?"Final en alto":chrono?"Meta técnica":/Sprint|Llano|rápida/.test(terrain)?"Sprint probable":"Final quebrado";
  const bars=Array.from({length:30},(_,i)=>{
    if(chrono) return 20+((i*7+seed)%18);
    if(mountainous) return Math.min(96,18+((Math.sin((i+seed%7)/2.5)+1)*18)+Math.max(0,i-12)*2.4+(i%8===0?18:0));
    if(medium) return 18+((Math.sin((i+seed%5)/2)+1)*20)+(i%9===0?20:0);
    return 14+((Math.sin((i+seed%4)/3)+1)*8)+(i>22?i-22:0);
  });
  return {terrain,distance,elevation,climbCount,wind,windDirection,finish,bars,difficulty:mountainous?5:medium?4:chrono?3:2};
}

function ShareHub({game,onClose}:{game:Game|null;onClose:()=>void}) {
  const [shareUrl,setShareUrl]=useState("https://www.mailloteljuego.es");
  const [copied,setCopied]=useState(false);
  useEffect(()=>{
    const url=new URL(window.location.origin);
    url.searchParams.set("utm_source","player");
    url.searchParams.set("utm_medium","share");
    url.searchParams.set("utm_campaign","maillot_launch");
    setShareUrl(url.toString());
  },[]);
  const text=game?.name
    ? `🚴 ${game.name} ya suma ${game.uci} puntos UCI y ${game.wins??0} victorias en Maíllot. ¿Puedes construir una carrera mejor?`
    : "🚴 De promesa a leyenda: crea tu ciclista, elige equipo y conquista el pelotón en Maíllot.";
  const encodedText=encodeURIComponent(text); const encodedUrl=encodeURIComponent(shareUrl);
  const nativeShare=async()=>{
    if(navigator.share) {
      try { await navigator.share({title:"Maíllot — Pro Cycling Career",text,url:shareUrl}); } catch{}
    } else {
      await navigator.clipboard.writeText(`${text} ${shareUrl}`); setCopied(true);
    }
  };
  const copy=async()=>{await navigator.clipboard.writeText(shareUrl);setCopied(true);setTimeout(()=>setCopied(false),2400)};
  const open=(url:string)=>window.open(url,"_blank","noopener,noreferrer,width=720,height=620");
  return <div className="modal shareModal" role="dialog" aria-modal="true" aria-labelledby="share-title" onClick={onClose}><article onClick={event=>event.stopPropagation()}><button className="close" onClick={onClose}>×</button><div className="shareMark">↗</div><p className="eyebrow">HAZ CRECER EL PELOTÓN</p><h2 id="share-title">Reta a tus amigos</h2><p>{game?`Comparte tu carrera: ${game.season}, ${game.uci} puntos UCI y ${game.wins??0} victorias.`:"Invita a otros aficionados a escribir su propia carrera profesional."}</p><div className="sharePreview"><span>MAÍLLOT</span><b>{text}</b><small>{shareUrl.replace(/^https?:\/\//,"").split("?")[0]}</small></div><button className="nativeShare" onClick={nativeShare}><span>◎</span><div><b>INSTAGRAM, TIKTOK Y MÁS</b><small>Abrir el menú de compartir del móvil</small></div><strong>→</strong></button><div className="shareGrid"><button className="shareX" onClick={()=>open(`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`)}><b>𝕏</b><span>X</span></button><button className="shareWhatsApp" onClick={()=>open(`https://wa.me/?text=${encodedText}%20${encodedUrl}`)}><b>◉</b><span>WhatsApp</span></button><button className="shareFacebook" onClick={()=>open(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`)}><b>f</b><span>Facebook</span></button><button className="shareTelegram" onClick={()=>open(`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`)}><b>➤</b><span>Telegram</span></button></div><button className={`copyShare ${copied?"copied":""}`} onClick={copy}>{copied?"✓ ENLACE COPIADO":"□ COPIAR ENLACE"}</button><small className="shareNote">En ordenador, copia el enlace para Instagram o TikTok. En el móvil, usa el menú nativo para elegir la aplicación instalada.</small></article></div>;
}

export default function CareerApp({initialUser}:{initialUser:User|null}) {
  const [game,setGame] = useState<Game|null>(null);
  const [saveId,setSaveId] = useState<string|null>(null);
  const [saves,setSaves] = useState<SaveSummary[]>([]);
  const [community,setCommunity] = useState<{riderName:string;season:number;uciPoints:number}[]>([]);
  const [uciRanking,setUciRanking] = useState<UciRankingResponse|null>(null);
  const [uciRankingState,setUciRankingState] = useState<"loading"|"fresh"|"cached"|"error">("loading");
  const [cloudState,setCloudState] = useState<"idle"|"loading"|"saved"|"error">("idle");
  const [draft,setDraft] = useState(defaultGame);
  const [screen,setScreen] = useState("inicio");
  const [tab,setTab] = useState("centro");
  const [message,setMessage] = useState("");
  const [messageKind,setMessageKind] = useState<"success"|"warning"|"info">("info");
  const [feedback,setFeedback] = useState<Feedback|null>(null);
  const [activeAction,setActiveAction] = useState("");
  const [teamFilter,setTeamFilter] = useState("Todos");
  const [showHelp,setShowHelp] = useState(false);
  const [shareOpen,setShareOpen] = useState(false);
  const [raceReminderDismissed,setRaceReminderDismissed] = useState("");
  const [planningSelection,setPlanningSelection] = useState<number[]>([]);
  const firstLoad = useRef(true);

  useEffect(()=>{
    const load=async()=>{
      if(!initialUser) {
        try { const local=localStorage.getItem("maillot-career"); if(local) setGame(normalizeGame(JSON.parse(local))); } catch{}
        return;
      }
      setCloudState("loading");
      try {
        const response=await fetch("/api/saves");
        const data=await response.json();
        const remote=((data.saves||[]) as SaveSummary[]).map(save=>({...save,gameState:normalizeGame(save.gameState)}));
        setSaves(remote);
        const local=localStorage.getItem("maillot-career");
        if(!remote.length && local) {
          const legacy=normalizeGame(JSON.parse(local));
          const created=await fetch("/api/saves",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({riderName:legacy.name,season:legacy.season,week:legacy.week,uciPoints:legacy.uci,gameState:legacy})});
          const result=await created.json();
          setSaveId(result.id); setGame(legacy); setScreen("juego");
          localStorage.removeItem("maillot-career");
          setMessage("Partida anterior importada y guardada en tu cuenta.");
        }
        setCloudState("saved");
      } catch { setCloudState("error"); }
    };
    load();
  },[initialUser]);
  useEffect(()=>{
    if(firstLoad.current){ firstLoad.current=false; return; }
    if(!game) return;
    if(!initialUser){ localStorage.setItem("maillot-career",JSON.stringify(game)); return; }
    const timer=setTimeout(async()=>{
      setCloudState("loading");
      try {
        const payload={id:saveId,riderName:game.name,season:game.season,week:game.week,uciPoints:game.uci,gameState:game};
        const response=await fetch("/api/saves",{method:saveId?"PUT":"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});
        const data=await response.json();
        if(!saveId&&data.id)setSaveId(data.id);
        setCloudState(response.ok?"saved":"error");
      } catch { setCloudState("error"); }
    },700);
    return()=>clearTimeout(timer);
  },[game,saveId,initialUser]);
  useEffect(()=>{
    if(screen!=="inicio"&&tab!=="ranking")return;
    if(tab==="ranking") fetch("/api/leaderboard").then(r=>r.json()).then(d=>setCommunity(d.leaderboard||[])).catch(()=>setCommunity([]));
    let cachedRanking:UciRankingResponse|null=null;
    try { cachedRanking=JSON.parse(localStorage.getItem("maillot-uci-ranking")||"null"); } catch {}
    Promise.resolve().then(()=>{
      setUciRankingState(cachedRanking?"cached":"loading");
      if(cachedRanking) setUciRanking(cachedRanking);
    });
    fetch("/api/uci-ranking",{cache:"no-store"})
      .then(async response=>{
        if(!response.ok) throw new Error("UCI no disponible");
        return response.json() as Promise<UciRankingResponse>;
      })
      .then(data=>{
        setUciRanking(data);
        setUciRankingState("fresh");
        localStorage.setItem("maillot-uci-ranking",JSON.stringify(data));
      })
      .catch(()=>setUciRankingState(cachedRanking?"cached":"error"));
  },[tab,screen]);
  useEffect(()=>{
    if(!message)return;
    const timer=setTimeout(()=>setMessage(""),7000);
    return()=>clearTimeout(timer);
  },[message]);
  useEffect(()=>{
    if(!game || game.seasonPlanned || planningSelection.length)return;
    const suggested=game.specialty==="Clasicómano"?[0,2,3,5,9,11,12]:game.specialty==="Escalador"?[1,4,5,6,7,8,10,11,12]:game.specialty==="Sprinter"?[0,1,3,6,8,10,11]:[0,1,2,4,7,8,10,11];
    setPlanningSelection(suggested);
  },[game,planningSelection.length]);
  const pulse=(action:string)=>{setActiveAction(action);setTimeout(()=>setActiveAction(""),650)};
  const flash=(text:string,kind:"success"|"warning"|"info"="info")=>{setMessageKind(kind);setMessage(text)};
  const currentRace = calendar[Math.min(game?.week ?? 0,calendar.length-1)];
  const currentStage = game?.activeTour?.stage??1;
  const stageProfile = profileFor(currentRace,currentStage);
  const overall = game ? Math.round(Object.values(game.stats).reduce((a,b)=>a+b,0)/6) : 0;
  const objective = game?.team.includes("UAE") || game?.team.includes("Visma") ? "Top 10 o ayudar al líder" : "Entrar en el top 25 / buscar fuga";
  const tacticalAdvice = !game ? "" : game.energy<45
    ? "Con poca energía, ir a rueda reduce el riesgo de hundimiento."
    : /Montaña|muros|Muros/.test(stageProfile.terrain) && game.stats.MON>=74
      ? "El perfil favorece tu escalada: atacar en el último puerto puede darte la etapa."
      : /Sprint|Llano|rápida/.test(stageProfile.terrain) && game.stats.SPR>=74
        ? "Guarda energía a rueda y lanza tu sprint en el final."
        : /crono|Contrarreloj/.test(stageProfile.terrain)
          ? "Es una crono individual: la estrategia agresiva aprovecha tu potencia, pero consume más."
          : "Perfil poco favorable: trabajar para el líder mejora la confianza del equipo.";
  const filteredTeams = teams.filter(t=>teamFilter==="Todos" || t.tier===teamFilter);
  const raceReminderKey = game ? `${game.season}-${game.week}-${game.yearWeek}` : "";
  const isRaceWeek = Boolean(game?.seasonPlanned && !game.activeTour && raceWeeks[game.week] <= (game.yearWeek??1));
  const showRaceReminder = isRaceWeek && raceReminderDismissed!==raceReminderKey && !game?.pendingSeasonSummary;
  const rollSeason=(base:Game):Game=>{
    const stats={...emptySeasonStats,...(base.seasonStats??{}),uci:base.seasonUci??base.seasonStats?.uci??0};
    const ratingEnd=Math.round(Object.values(base.stats).reduce((a,b)=>a+b,0)/6);
    const verdict=stats.wins>=3||stats.uci>=500?"Temporada extraordinaria. Te has convertido en una referencia del pelotón.":stats.wins>0||stats.uci>=200||stats.top10>=4?"Gran temporada. El equipo considera que has dado un salto de nivel.":stats.uci>=75||stats.top10>=2?"Objetivos cumplidos. Tu progresión es sólida y tendrás más responsabilidad.":stats.dnfs>=3?"Año muy complicado. El equipo priorizará salud, recuperación y confianza.":"Temporada de aprendizaje. El director espera mayor regularidad el próximo año.";
    const summary:SeasonSummary={...stats,season:base.season,team:base.team,missed:(base.missedRaces??[]).length,ratingStart:base.seasonStartOverall??ratingEnd,ratingEnd,verdict};
    return {...base,season:base.season+1,age:base.age+1,week:0,yearWeek:1,seasonPlanned:false,selectedRaces:[],missedRaces:[],activeTour:undefined,seasonUci:0,lastUciGain:0,seasonStats:{...emptySeasonStats},seasonHistory:[summary,...(base.seasonHistory??[])],pendingSeasonSummary:summary,energy:92,form:58,morale:Math.min(100,base.morale+8),contract:Math.max(base.contract,base.season+2)};
  };
  const advanceWeeks=(base:Game,weeks:number)=>{
    const target=(base.yearWeek??1)+weeks;
    const selected=base.selectedRaces??[];
    const missed=selected.filter(i=>i>=base.week&&raceWeeks[i]<(target)).map(i=>calendar[i].name);
    const nextIndex=selected.find(i=>i>=base.week&&raceWeeks[i]>=target);
    if(nextIndex===undefined)return rollSeason({...base,missedRaces:[...(base.missedRaces??[]),...missed]});
    return {...base,yearWeek:target,week:nextIndex,missedRaces:[...(base.missedRaces??[]),...missed]};
  };
  const confirmCalendar=()=>{
    if(!game)return;
    if(planningSelection.length<5)return flash("El director exige al menos cinco objetivos en la temporada.","warning");
    if(planningSelection.length>10)return flash("El calendario es excesivo: selecciona como máximo diez carreras.","warning");
    const sorted=[...planningSelection].sort((a,b)=>a-b);
    setGame({...game,seasonPlanned:true,selectedRaces:sorted,week:sorted[0],yearWeek:1,missedRaces:[],seasonStartOverall:overall,seasonStats:{...emptySeasonStats},energy:92,form:55});
    setFeedback({kind:"success",kicker:"REUNIÓN DE EQUIPO",title:`Calendario ${game.season} aprobado`,summary:`El director ha confirmado ${sorted.length} objetivos. Dispones de tres semanas de pretemporada antes de la primera cita.`,changes:[`${sorted.length} carreras seleccionadas`,`Primera carrera: semana ${raceWeeks[sorted[0]]}`,"Pretemporada iniciada","Cada acción consumirá una semana"],detail:"Entrena con cuidado: si avanzas más allá de la semana de una carrera seleccionada, perderás la convocatoria."});
    setPlanningSelection([]);
  };

  const createCareer=()=>{
    if(!draft.name.trim()) return flash("Falta el nombre del ciclista. Completa ese campo para firmar.","warning");
    if(!initialUser) { window.location.href="/auth"; return; }
    setSaveId(null);
    setGame({...draft,stats:{...baseStats[draft.specialty]},team:draft.team});
    setScreen("juego"); flash("Contrato firmado y partida creada. El progreso se guardará automáticamente.","success");
    setFeedback({kind:"success",kicker:"CONTRATO PROFESIONAL",title:`Bienvenido, ${draft.name}`,summary:`${draft.team} te incorpora como ${draft.specialty.toLowerCase()}. Tu carrera comienza ahora.`,changes:["Partida creada","Contrato hasta 2027","Primer objetivo desbloqueado"],detail:"Empieza entrenando o disputa tu primera carrera desde el Centro de carrera."});
  };
  const train=(kind:string)=>{
    pulse(`train-${kind}`);
    if(game?.activeTour)return flash("No puedes entrenar durante una carrera por etapas. Debes terminarla o abandonarla.","warning");
    if(!game || game.energy<12 || game.injury) return flash(game?.injury ? "Entrenamiento bloqueado: estás lesionado. Usa recuperación y fisioterapia." : "Entrenamiento bloqueado: necesitas recuperar energía.","warning");
    if(isRaceWeek){setRaceReminderDismissed("");return flash(`Esta semana compites en ${currentRace.name}. Decide primero si tomas la salida o renuncias a la convocatoria.`,"warning")}
    const map:Record<string,string[]>={Montaña:["MON","RES"],Sprint:["SPR","LLA"],Crono:["CRONO","LLA"],Técnica:["TEC","SPR"],Fondo:["RES","MON"]};
    const next={...game,energy:game.energy-14,form:Math.min(100,game.form+4),xp:game.xp+18,stats:{...game.stats}};
    map[kind].forEach(k=>next.stats[k]=Math.min(99,next.stats[k]+1));
    if(next.xp>=100){next.xp-=100;next.level++;next.morale=Math.min(100,next.morale+8)}
    const advanced=advanceWeeks(next,1);
    const missed=(advanced.missedRaces?.length??0)-(game.missedRaces?.length??0);
    setGame(advanced); flash(`Semana completada · ${kind}: Forma +4 · Energía −14${missed?` · Has perdido ${missed} convocatoria`:""}`,"success");
  };
  const recover=()=>{
    if(!game) return;
    if(game.activeTour)return flash("La vuelta está en curso. La recuperación se realiza entre etapas sin avanzar semanas.","warning");
    if(isRaceWeek){setRaceReminderDismissed("");return flash(`No puedes saltarte ${currentRace.name} por accidente. Decide primero qué hacer con la convocatoria.`,"warning")}
    pulse("recover");
    const beforeEnergy=game.energy; const beforeHealth=game.health;
    const advanced=advanceWeeks({...game,energy:Math.min(100,game.energy+28),health:Math.min(100,game.health+12),form:Math.max(45,game.form-2),injury:game.health+12>=85?"":game.injury},1);
    const missed=(advanced.missedRaces?.length??0)-(game.missedRaces?.length??0);
    setGame(advanced);
    flash(`Semana de recuperación · Energía +${Math.min(100,beforeEnergy+28)-beforeEnergy} · Salud +${Math.min(100,beforeHealth+12)-beforeHealth}${missed?" · Convocatoria perdida":""}`,"success");
  };
  const skipCurrentRace=()=>{
    if(!game)return;
    const skipped=currentRace.name;
    const advanced=advanceWeeks(game,1);
    setRaceReminderDismissed("");
    setGame(advanced);
    setTab("centro");
    setFeedback({kind:"warning",kicker:"DECISIÓN DE CALENDARIO",title:`Renuncias a ${skipped}`,summary:"El equipo registra la ausencia como una convocatoria perdida.",changes:["Carrera no disputada","1 semana consumida","Sin puntos UCI","Confianza del equipo sin mejora"],detail:"La carrera queda marcada como PERDIDA en tu calendario. La temporada continúa con el siguiente objetivo."});
  };
  const race=(strategy:string)=>{
    if(!game) return;
    if((game.yearWeek??1)<raceWeeks[game.week])return flash(`${currentRace.name} se disputa en la semana ${raceWeeks[game.week]}. Aún faltan ${raceWeeks[game.week]-(game.yearWeek??1)} semanas de preparación.`,"warning");
    pulse(`race-${strategy}`);
    const r=currentRace;
    const stageNumber=game.activeTour?.stage??1;
    const stageTerrain=stageTerrainFor(r,stageNumber);
    const statFit = /Montaña|muros|Muros/.test(stageTerrain)?game.stats.MON:/crono|Contrarreloj/.test(stageTerrain)?game.stats.CRONO:/rápida|Sprint|Llano/.test(stageTerrain)?game.stats.SPR:(overall+game.stats.RES)/2;
    const strat = strategy==="Ataque"?5:strategy==="A rueda"?2:-2;
    const fatigue = (r.days===1?Math.max(6,Math.round(r.days*2.2)):5) + (strategy==="Ataque"?7:0);
    const roll=Math.random()*33;
    let place=Math.max(1,Math.round(110-(statFit*.72+game.form*.22+game.morale*.08+strat+roll)));
    if(strategy==="Trabajo de equipo") place+=Math.round(15+Math.random()*25);
    const isTour=r.days>1;
    const stageAward=uciPointsFor(place,r.prestige,isTour?"stage":"race");
    const injured=Math.random()>(0.97-(100-game.health)/400);
    const abandoned=injured&&Math.random()<.65;
    const note=abandoned?"DNF: retirada médica tras una caída":injured?"Caída: contusión y 2 semanas de baja":strategy==="Trabajo de equipo"?"Objetivo de equipo cumplido":place<=10?"Resultado sobresaliente":"Kilómetros de aprendizaje";
    const currentGc=game.activeTour?.gc??Math.max(8,place+Math.round(Math.random()*14));
    const gc=Math.max(1,Math.round((currentGc*(stageNumber-1)+place)/stageNumber+(Math.random()*5-2.5)));
    const stagePoints=(game.activeTour?.points??0)+(place<=15?16-place:0);
    const mountain=(game.activeTour?.mountain??0)+(/montaña|Montaña/.test(stageTerrain)&&place<=10?11-place:0);
    const youth=game.age<=25?Math.max(1,gc-Math.round(Math.random()*8)):0;
    const finalStage=isTour&&stageNumber>=r.days;
    const eventPlace=abandoned?0:isTour?gc:place;
    const gcAward=finalStage?uciPointsFor(gc,r.prestige,"gc"):0;
    const eventPoints=abandoned?0:stageAward+gcAward;
    const resultLabel=isTour&&!finalStage?`${r.name} · Etapa ${stageNumber}`:r.name;
    const priorSeason={...emptySeasonStats,...(game.seasonStats??{})};
    const seasonTrophy=!abandoned&&eventPlace===1&&(!isTour||finalStage)?r.name:"";
    const seasonStats:SeasonStats={uci:priorSeason.uci+eventPoints,wins:priorSeason.wins+(!abandoned&&place===1?1:0),top10:priorSeason.top10+(!abandoned&&place<=10?1:0),raceDays:priorSeason.raceDays+1,dnfs:priorSeason.dnfs+(abandoned?1:0),bestPlace:!abandoned?Math.min(priorSeason.bestPlace,eventPlace):priorSeason.bestPlace,trophies:seasonTrophy?[...priorSeason.trophies,seasonTrophy]:priorSeason.trophies};
    let next:Game={...game,energy:Math.max(5,game.energy-fatigue),health:injured?62:Math.max(65,game.health-Math.ceil(fatigue/5)),form:Math.max(45,game.form-(finalStage&&r.days>10?7:1)),uci:(game.uci??0)+eventPoints,seasonUci:(game.seasonUci??0)+eventPoints,seasonStats,lastUciGain:eventPoints,fantasy:(game.fantasy??0)+eventPoints+Math.max(0,12-place),value:game.value+eventPoints/850,salary:game.salary,xp:game.xp+Math.max(8,eventPoints/2),results:[{race:resultLabel,place:eventPlace,points:eventPoints,note},...game.results],injury:injured?"Contusión costal · 2 semanas":game.injury,trophies:seasonTrophy?[...game.trophies,r.name]:game.trophies,reputation:(game.reputation??12)+(!abandoned&&place<=10?2:0),teamTrust:Math.min(100,(game.teamTrust??45)+(strategy==="Trabajo de equipo"?4:!abandoned&&place<=10?2:-1)),wins:(game.wins??0)+(!abandoned&&place===1?1:0),raceDays:(game.raceDays??0)+1,dnfs:(game.dnfs??0)+(abandoned?1:0),achievements:[...(game.achievements??[])]};
    if(isTour&&!finalStage&&!abandoned) next.activeTour={race:r.name,stage:stageNumber+1,gc,points:stagePoints,mountain,youth,stageWins:(game.activeTour?.stageWins??0)+(place===1?1:0)};
    else next.activeTour=undefined;
    if(place===1&&!next.achievements.includes("Primera victoria"))next.achievements.push("Primera victoria");
    if(finalStage&&gc<=10&&!next.achievements.includes("Top 10 en vuelta"))next.achievements.push("Top 10 en vuelta");
    if(!isTour||finalStage||abandoned){
      const nextIndex=(game.selectedRaces??[]).find(i=>i>game.week);
      const afterRaceWeek=Math.max(game.yearWeek??1,raceWeeks[game.week])+Math.max(1,Math.ceil(r.days/7));
      next=nextIndex===undefined?rollSeason({...next,yearWeek:afterRaceWeek}):{...next,week:nextIndex,yearWeek:afterRaceWeek};
    }
    setGame(next); flash(abandoned?`${resultLabel}: retirada médica · 0 puntos UCI`:`${resultLabel} completada: ${place}.º${isTour?` · General ${gc}.º`:""} · +${eventPoints} UCI`,abandoned?"warning":"success");
    setFeedback({
      kind:injured?"danger":place<=10?"success":"warning",
      kicker:abandoned?"ABANDONO":injured?"PARTE MÉDICO":isTour&&!finalStage?`ETAPA ${stageNumber} COMPLETADA`:"RESULTADO OFICIAL",
      title:abandoned?`Retirada en ${resultLabel}`:`${place}.º en ${resultLabel}`,
      summary:abandoned?"El médico del equipo ha ordenado la retirada. La carrera termina aquí y comienza la recuperación.":injured?"Una caída ha condicionado la jornada. Podrás continuar, pero tu salud ha bajado.":place===1?"¡Victoria! Has levantado los brazos y tu reputación se dispara.":place<=10?"Gran actuación: cumples el objetivo y ganas peso dentro del equipo.":note,
      changes:[abandoned?"0 puntos UCI":`+${eventPoints} puntos UCI · Total ${next.uci}`,`Energía −${fatigue}`,abandoned?"DNF añadido al historial":isTour?`General: ${gc}.º`:`Confianza: ${next.teamTrust}%`,abandoned?"Contusión · recuperación necesaria":place===1?"Victoria añadida al palmarés":strategy==="Trabajo de equipo"?"El director valora tu trabajo":"Experiencia acumulada"],
      detail:abandoned?`Has quedado fuera de ${r.name}. La lesión puede hacerte perder próximas convocatorias si no dedicas semanas a recuperarte.`:`Puntuación: ${stageAward} por la ${isTour?"etapa":"carrera"}${gcAward?` + ${gcAward} por la clasificación general`:""}. ${isTour&&!finalStage?`La vuelta continúa con la etapa ${stageNumber+1} de ${r.days}.`:`Resultado archivado. ${note}.`}`
    });
  };
  const sign=(name:string)=>{
    if(!game) return; const t=teams.find(x=>x.name===name)!;
    pulse(`sign-${name}`);
    const need=t.tier==="WorldTour"?78:68;
    if(overall<need || game.uci<(t.tier==="WorldTour"?250:80)) return flash(`Negociación rechazada por ${name}: necesitas media ${need} y ${t.tier==="WorldTour"?250:80} puntos UCI.`,"warning");
    setGame({...game,team:name,salary:Math.round((t.rating*game.value+70)*1000),contract:game.season+2,morale:Math.min(100,game.morale+12)});
    flash(`Contrato firmado con ${name} hasta ${game.season+2}.`,"success");
    setFeedback({kind:"success",kicker:"MERCADO DE FICHAJES",title:`Nuevo equipo: ${name}`,summary:"Tu agente ha cerrado el acuerdo. El cambio de maillot es oficial.",changes:[`Contrato hasta ${game.season+2}`,`Moral +12`,`Salario: €${Math.round((t.rating*game.value+70)*1000).toLocaleString("es-ES")}`],detail:"Tu rol se negociará carrera a carrera según forma, reputación y confianza."});
  };
  const reset=()=>{setGame(null);setSaveId(null);setScreen("inicio");setMessage("");};
  const loadSave=(save:SaveSummary)=>{pulse(`load-${save.id}`);setGame(save.gameState);setSaveId(save.id);setScreen("juego");flash(`Partida de ${save.riderName} cargada · Temporada ${save.season} · ${save.uciPoints} UCI`,"success");};
  const deleteSave=async(id:string)=>{
    if(!initialUser)return;
    if(!window.confirm("¿Eliminar esta partida definitivamente?"))return;
    await fetch(`/api/saves?id=${encodeURIComponent(id)}`,{method:"DELETE"});
    setSaves(list=>list.filter(s=>s.id!==id));
    if(saveId===id)reset();
  };
  const logout=async()=>{await fetch("/api/auth",{method:"DELETE"});window.location.href="/"};

  if(!game || screen==="inicio") return <main className="start">
    <header className="brandbar"><div className="logoMark">M</div><div><b>MAÍLLOT</b><small>PRO CYCLING CAREER</small></div><div className="account">{initialUser?<><span><b>{initialUser.displayName}</b><small>Cuenta sincronizada</small></span><button onClick={logout}>SALIR</button></>:<a className="signin" href="/auth">INICIAR SESIÓN</a>}<button className="shareTrigger" onClick={()=>setShareOpen(true)}>↗ INVITAR</button><button onClick={()=>setShowHelp(true)}>GUÍA</button></div></header>
    <section className="hero">
      <div className="heroCopy"><p className="eyebrow">MODO CARRERA · TEMPORADA 2026</p><h1>DE PROMESA<br/>A <span>LEYENDA.</span></h1><p>Cada pedalada cuenta. Elige equipo, prepara tu calendario y sobrevive al pelotón: contratos, lesiones, órdenes de equipo, grandes vueltas y cinco monumentos.</p>
        <div className="facts"><span><b>28</b> equipos</span><span><b>13</b> grandes citas</span><span><b>∞</b> carreras posibles</span></div>
      </div>
      <div className="setupCard">
        {initialUser&&saves.length>0&&<div className="savePicker"><div className="step"><span>↻</span><div><b>TUS PARTIDAS</b><small>Guardadas en la nube</small></div></div>{saves.slice(0,3).map(s=><article key={s.id}><button className={activeAction===`load-${s.id}`?"doing":""} onClick={()=>loadSave(s)}><b>{activeAction===`load-${s.id}`?"CARGANDO…":s.riderName}</b><small>{s.season} · {s.uciPoints} UCI</small></button><button aria-label={`Eliminar partida de ${s.riderName}`} onClick={()=>deleteSave(s.id)}>×</button></article>)}<p>NUEVA CARRERA</p></div>}
        <div className="step"><span>01</span><div><b>IDENTIDAD</b><small>Tu historia empieza aquí</small></div></div>
        <label>Nombre del ciclista<input value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})} placeholder="Ej. Carlos García"/></label>
        <div className="two"><label>Nacionalidad<select value={draft.country} onChange={e=>setDraft({...draft,country:e.target.value})}><option>España</option><option>Colombia</option><option>Argentina</option><option>México</option><option>Chile</option><option>Francia</option><option>Italia</option><option>Bélgica</option></select></label><label>Edad<select value={draft.age} onChange={e=>setDraft({...draft,age:+e.target.value})}>{[18,19,20,21,22,23].map(x=><option key={x}>{x}</option>)}</select></label></div>
        <div className="step"><span>02</span><div><b>ARQUETIPO</b><small>Define tus atributos iniciales</small></div></div>
        <div className="specialties">{(Object.keys(baseStats) as Specialty[]).map((s,i)=><button className={draft.specialty===s?"active":""} key={s} onClick={()=>setDraft({...draft,specialty:s})}><i>{["⛰","◆","⚡","◴","✦"][i]}</i>{s}</button>)}</div>
        <div className="step"><span>03</span><div><b>PRIMER CONTRATO</b><small>Empieza abajo o acepta presión</small></div></div>
        <select className="teamSelect" value={draft.team} onChange={e=>setDraft({...draft,team:e.target.value})}>{teams.filter(t=>t.tier==="ProTeam"||t.rating<87).map(t=><option key={t.name}>{t.name}</option>)}</select>
        {message&&<p className="alert">{message}</p>}
        <button className="primary" onClick={createCareer}>{initialUser?"FIRMAR Y EMPEZAR":"CREAR CUENTA Y EMPEZAR"} <span>→</span></button>
      </div>
    </section>
    <section className="database"><div><p className="eyebrow">UCI WORLD RANKING · {uciRankingState==="fresh"?"ACTUALIZADO":"CONECTANDO"}</p><h2>EL PELOTÓN TE ESPERA</h2><small className="databaseSource">{uciRanking?.publishedAt?`Puntos oficiales publicados el ${new Date(uciRanking.publishedAt).toLocaleDateString("es-ES")}`:"Consultando la clasificación oficial…"}</small></div><div className="riderStrip">{uciRanking?.riders.length?uciRanking.riders.slice(0,5).map(r=><article key={r.name}><span>#{r.rank}</span><div><b>{r.name}</b><small>{r.team}</small></div><strong>{r.points.toLocaleString("es-ES",{maximumFractionDigits:2})}<i> UCI</i></strong></article>):riders.slice(0,5).map((r,i)=><article className="rankingSkeleton" key={r.name}><span>#{i+1}</span><div><b>{r.name}</b><small>{r.team}</small></div><strong>…</strong></article>)}</div></section>
    {shareOpen&&<ShareHub game={game} onClose={()=>setShareOpen(false)}/>}
    {showHelp&&<div className="modal" onClick={()=>setShowHelp(false)}><article onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setShowHelp(false)}>×</button><p className="eyebrow">MANUAL DEL DIRECTOR</p><h2>Cómo llegar al arcoíris</h2><p>Entrena para subir atributos, descansa antes de tus objetivos y elige una estrategia en cada carrera. Los puntos UCI abren puertas; el rendimiento, la moral y el trabajo de equipo deciden tu rol.</p><div className="helpgrid"><div><b>Forma</b><p>Rendimiento inmediato. Cae tras competir.</p></div><div><b>Energía</b><p>Reserva física. Con poca energía aumenta el riesgo.</p></div><div><b>Salud</b><p>Lesiones y carga acumulada.</p></div><div><b>Fantasy</b><p>Premia puestos, regularidad y protagonismo.</p></div></div></article></div>}
  </main>;

  return <main className="game">
    <aside>
      <div className="asideBrand"><div className="logoMark">M</div><b>MAÍLLOT<small>CAREER</small></b></div>
      <div className={`cloud ${cloudState}`}>{!initialUser?"○ Modo invitado · guardado local":cloudState==="loading"?"↻ Guardando…":cloudState==="error"?"! Error de guardado":"● Guardado en tu cuenta"}</div>
      <div className="profile"><div className="avatar">{game.name.slice(0,2).toUpperCase()}</div><div className="profileIdentity"><b>{game.name}</b><small>{game.country} · {game.age} años</small></div><div className="profileStats"><span><small>MEDIA</small><b>{overall}</b></span><span><small>UCI</small><b>{game.uci} <i>pts</i></b></span></div></div>
      <nav>{[["centro","⌂","Centro de carrera"],["calendario","▦","Calendario"],["entreno","△","Entrenamiento"],["equipo","♜","Mi equipo"],["mercado","↗","Mercado"],["ranking","★","Ranking mundial"],["palmares","♛","Palmarés"]].map(x=><button key={x[0]} className={tab===x[0]?"active":""} onClick={()=>setTab(x[0])}><MiniIcon>{x[1]}</MiniIcon>{x[2]}</button>)}</nav>
      <div className="seasonBox"><small>TEMPORADA</small><b>{game.season}</b><span>Semana {game.yearWeek??1} / 52</span><i><em style={{width:`${((game.yearWeek??1)/52)*100}%`}}/></i></div>
      <button className="reset" onClick={reset}>↺ Nueva carrera</button>
    </aside>
    <div className="workspace">
      <header><div><small>{game.season} · SEMANA {game.yearWeek??1} DE 52</small><h2>{tab==="centro"?"CENTRO DE CARRERA":tab.toUpperCase()}</h2></div><div className="topStats"><span><i className="dot green"/>Forma <b>{game.form}</b></span><span><i className="dot amber"/>Energía <b>{game.energy}</b></span><span><i className="dot red"/>Salud <b>{game.health}%</b></span><button className="shareTop" onClick={()=>setShareOpen(true)}>↗ INVITAR</button><button onClick={()=>setShowHelp(true)}>?</button></div></header>
      {message&&<div className={`toast ${messageKind}`} role="status" aria-live="polite"><i>{messageKind==="success"?"✓":messageKind==="warning"?"!":"i"}</i><div><span>{messageKind==="success"?"ACCIÓN COMPLETADA":messageKind==="warning"?"ATENCIÓN":"RADIO DEL EQUIPO"}</span><b>{message}</b></div><em></em><button aria-label="Cerrar notificación" onClick={()=>setMessage("")}>×</button></div>}

      {tab==="centro"&&<div className="dashboard">
        <section className="raceHero"><div className="raceTop"><span>{game.activeTour?`ETAPA ${game.activeTour.stage} / ${currentRace.days}`:(game.yearWeek??1)<raceWeeks[game.week]?`PREPARACIÓN · SEMANA ${game.yearWeek}`:"DÍA DE CARRERA"}</span><small>Semana {raceWeeks[game.week]} · {currentRace.type} · {currentRace.level}</small></div><div className="raceName"><div className="raceBadge">{currentRace.name.slice(0,2).toUpperCase()}</div><div><p>{game.activeTour?`General ${game.activeTour.gc}.º · ${game.activeTour.points} pts regularidad`:currentRace.terrain} · {currentRace.days} {currentRace.days===1?"día":"días"}</p><h1>{currentRace.name}</h1><small>Objetivo del director: {objective}</small></div><div className="countdown"><b>{game.activeTour?game.activeTour.stage:Math.max(0,raceWeeks[game.week]-(game.yearWeek??1))}</b><span>{game.activeTour?"ETAPA":"SEMANAS"}<br/>{game.activeTour?"EN CURSO":"PARA SALIR"}</span></div></div>
          <div className="stageBrief">
            <div className="stageBriefHead"><div><span>PERFIL DE LA JORNADA</span><b>{stageProfile.terrain}</b></div><div className="difficulty"><small>DIFICULTAD</small><strong>{"◆".repeat(stageProfile.difficulty)}<i>{"◇".repeat(5-stageProfile.difficulty)}</i></strong></div></div>
            <div className="profileChart" aria-label={`Perfil de etapa ${stageProfile.terrain}, ${stageProfile.distance} kilómetros y ${stageProfile.elevation} metros de desnivel`}>
              <div className="profileBars">{stageProfile.bars.map((height,i)=><i key={i} style={{height:`${height}%`}} className={i>26?"finishBar":""}/>)}</div>
              <span className="startFlag">SALIDA</span><span className="finishFlag">META</span>
            </div>
            <div className="stageFacts"><span><small>DISTANCIA</small><b>{stageProfile.distance} km</b></span><span><small>DESNIVEL +</small><b>{stageProfile.elevation.toLocaleString("es-ES")} m</b></span><span><small>PUERTOS</small><b>{stageProfile.climbCount||"—"}</b></span><span><small>VIENTO</small><b>{stageProfile.wind} km/h · {stageProfile.windDirection}</b></span><span><small>PREVISIÓN</small><b>{stageProfile.finish}</b></span></div>
            <div className="tacticalAdvice"><span>◎ CONSEJO DEL DIRECTOR</span><p>{tacticalAdvice}</p></div>
          </div>
          <div className={`raceActions ${(game.yearWeek??1)<raceWeeks[game.week]?"notReady":""}`}><button className={activeAction==="race-Trabajo de equipo"?"doing":""} onClick={()=>race("Trabajo de equipo")}><span>♟</span><b>{activeAction==="race-Trabajo de equipo"?"SIMULANDO…":"TRABAJAR"}</b><small>Seguro · gana confianza</small></button><button className={activeAction==="race-A rueda"?"doing":""} onClick={()=>race("A rueda")}><span>◎</span><b>{activeAction==="race-A rueda"?"SIMULANDO…":"IR A RUEDA"}</b><small>Equilibrado · protege energía</small></button><button className={`attack ${activeAction==="race-Ataque"?"doing":""}`} onClick={()=>race("Ataque")}><span>⚡</span><b>{activeAction==="race-Ataque"?"SIMULANDO…":"ATACAR"}</b><small>Riesgo alto · gloria máxima</small></button></div>
        </section>
        <section className="metrics"><article className="uciMetric"><div><small>RANKING UCI · TOTAL CARRERA</small><b>{game.uci?`${game.uci} pts`:"0 pts"}</b><span>Temporada: {game.seasonUci??0} · Última prueba: +{game.lastUciGain??0}</span></div><MiniIcon>↗</MiniIcon></article><article><div><small>VALOR DE MERCADO</small><b>€{game.value.toFixed(2)}M</b><span>Contrato hasta {game.contract}</span></div><MiniIcon>€</MiniIcon></article><article><div><small>CONFIANZA EQUIPO</small><b>{game.teamTrust??45}%</b><span>Reputación {game.reputation??12}</span></div><MiniIcon>✦</MiniIcon></article><article><div><small>FANTASY INDEX</small><b>{game.fantasy}</b><span>{game.raceDays??game.results.length} días de carrera</span></div><MiniIcon>F</MiniIcon></article></section>
        <div className="columns"><section className="panel"><div className="panelHead"><h3>ESTADO DEL CORREDOR</h3><button onClick={()=>setTab("entreno")}>GESTIONAR →</button></div><div className="body"><Meter label="Forma competitiva" value={game.form}/><Meter label="Energía disponible" value={game.energy} color="amber"/><Meter label="Moral" value={game.morale} color="blue"/><Meter label="Salud" value={game.health} color="red"/>{game.injury&&<p className="injury">✚ {game.injury}</p>}</div></section>
          <section className="panel"><div className="panelHead"><h3>ÚLTIMOS RESULTADOS</h3><button onClick={()=>setTab("palmares")}>VER TODO →</button></div><div className="results">{game.results.length?game.results.slice(0,4).map((r,i)=><div key={`${r.race}-${i}`}><span className={r.place>0&&r.place<=10?"good":r.place===0?"dnf":""}>{r.place===0?"DNF":`${r.place}.º`}</span><div><b>{r.race}</b><small>{r.note}</small></div><strong>+{r.points}</strong></div>):<div className="empty">Aún no has tomado la salida.<small>Tu dorsal espera su primera historia.</small></div>}</div></section></div>
      </div>}

      {tab==="entreno"&&<section className="contentPage"><div className="pageTitle"><div><p className="eyebrow">SEMANA {game.yearWeek??1} · PLANIFICACIÓN</p><h1>CONSTRUYE TU MOTOR</h1></div><button className={`recovery ${activeAction==="recover"?"doing":""}`} onClick={recover}>{activeAction==="recover"?"✓ RECUPERANDO…":"☾ SEMANA DE RECUPERACIÓN"}</button></div><p className={`timeWarning ${isRaceWeek?"raceNow":""}`}>{isRaceWeek?`⚑ SEMANA DE CARRERA: ${currentRace.name}. El entrenamiento está bloqueado hasta que decidas sobre la convocatoria.`:`Cada sesión consume una semana completa. Próxima carrera: ${currentRace.name}, semana ${raceWeeks[game.week]}.`}</p><div className="trainingGrid">{["Montaña","Sprint","Crono","Técnica","Fondo"].map((x,i)=><button className={activeAction===`train-${x}`?"doing":""} key={x} onClick={()=>train(x)}><span>{activeAction===`train-${x}`?"✓":["⛰","⚡","◴","◇","∞"][i]}</span><b>{activeAction===`train-${x}`?"COMPLETADO":x}</b><small>1 semana · −14 energía · +4 forma</small><i>{activeAction===`train-${x}`?"CAMBIOS APLICADOS":"ENTRENAR →"}</i></button>)}</div><div className="statsPanel"><h3>ATRIBUTOS DEL CORREDOR</h3><div>{Object.entries(game.stats).map(([k,v])=><Meter key={k} label={k} value={v}/>)}</div><p>Media actual <b>{overall}</b> · Especialidad <b>{game.specialty}</b></p></div></section>}

      {tab==="calendario"&&<section className="contentPage"><div className="pageTitle"><div><p className="eyebrow">SEMANA {game.yearWeek??1} · PROGRAMA {game.season}</p><h1>TUS BATALLAS</h1></div><p className="hint">Las semanas avanzan al entrenar, descansar y competir. Una carrera pasada no puede recuperarse.</p></div><div className="calendarList">{calendar.map((r,i)=>{const selected=(game.selectedRaces??[]).includes(i);const missed=(game.missedRaces??[]).includes(r.name);return <article className={i===game.week?"current":missed?"missed":!selected?"unselected":raceWeeks[i]<(game.yearWeek??1)?"done":""} key={r.name}><span>{missed?"×":!selected?"—":raceWeeks[i]<(game.yearWeek??1)?"✓":`S${raceWeeks[i]}`}</span><div><b>{r.name}</b><small>{r.terrain} · {r.days}d · Semana {raceWeeks[i]}</small></div><i>{missed?"PERDIDA":selected?r.type:"NO ELEGIDA"}</i><strong>{"★".repeat(Math.min(5,Math.ceil(r.prestige/3)))}</strong>{i===game.week&&<em>PRÓXIMA</em>}</article>})}</div></section>}

      {tab==="equipo"&&<section className="contentPage"><div className="teamHero"><p className="eyebrow">TU EQUIPO</p><h1>{game.team}</h1><div><span>ROL <b>{overall>82?"LÍDER":overall>74?"Cazador de etapas":"Gregario / Promesa"}</b></span><span>SALARIO <b>€{game.salary.toLocaleString("es-ES")}</b></span><span>CONTRATO <b>{game.contract}</b></span><span>CONFIANZA <b>{Math.round((game.morale+game.form)/2)}%</b></span></div></div><div className="squad"><h3>JERARQUÍA Y COMPETENCIA INTERNA</h3>{riders.filter(r=>r.team===game.team).concat([{name:game.name,team:game.team,score:overall,role:game.specialty}]).map(r=><article key={r.name}><div className="miniAvatar">{r.name.slice(0,2)}</div><div><b>{r.name}</b><small>{r.role}</small></div><strong>{r.score}</strong></article>)}</div></section>}

      {tab==="mercado"&&<section className="contentPage"><div className="pageTitle"><div><p className="eyebrow">MERCADO DE CONTRATOS</p><h1>¿QUIÉN QUIERE TU FIRMA?</h1></div><div className="filters">{["Todos","WorldTour","ProTeam"].map(x=><button className={teamFilter===x?"active":""} onClick={()=>setTeamFilter(x)} key={x}>{x}</button>)}</div></div><div className="teamGrid">{filteredTeams.map(t=><article key={t.name}><div><span>{t.country}</span><i>{t.tier}</i></div><h3>{t.name}</h3><p>{t.focus} · {t.stars}</p><section><small>PRESTIGIO</small><b>{t.rating}</b></section><button className={activeAction===`sign-${t.name}`?"doing":""} disabled={game.team===t.name} onClick={()=>sign(t.name)}>{game.team===t.name?"✓ EQUIPO ACTUAL":activeAction===`sign-${t.name}`?"NEGOCIANDO…":"NEGOCIAR CONTRATO"}</button></article>)}</div></section>}

      {tab==="ranking"&&<section className="contentPage"><div className="pageTitle"><div><p className="eyebrow">CLASIFICACIÓN OFICIAL</p><h1>UCI WORLD RANKING {uciRanking?.season??game.season}</h1></div><p className="hint">Puntos oficiales UCI de carretera · Élite masculina · clasificación individual.</p></div><div className={`uciStatus ${uciRankingState}`}><span>{uciRankingState==="loading"?"↻":uciRankingState==="fresh"?"●":uciRankingState==="cached"?"◐":"!"}</span><div><b>{uciRankingState==="loading"?"ACTUALIZANDO DESDE UCI…":uciRankingState==="fresh"?"DATOS OFICIALES ACTUALIZADOS":uciRankingState==="cached"?"MOSTRANDO LA ÚLTIMA COPIA DISPONIBLE":"CLASIFICACIÓN TEMPORALMENTE NO DISPONIBLE"}</b><small>{uciRanking?.publishedAt?`Publicada el ${new Date(uciRanking.publishedAt).toLocaleDateString("es-ES",{day:"2-digit",month:"long",year:"numeric"})} · ${uciRanking.source}`:"La app volverá a intentarlo al abrir esta pantalla."}</small></div>{uciRankingState==="loading"&&<i/>}</div><div className="rankingColumns"><div><h3 className="rankTitle">PELOTÓN PROFESIONAL · PUNTOS UCI</h3><div className="worldRanking officialRanking">{uciRanking?.riders.length?uciRanking.riders.map(r=>{const movement=r.previousRank-r.rank;return <article key={`${r.rank}-${r.name}`}><span>{r.rank}</span><div className="rankMove">{movement>0?`↑${movement}`:movement<0?`↓${Math.abs(movement)}`:"—"}</div><div><b>{r.name}</b><small>{r.nation} · {r.team}{r.age?` · ${r.age} años`:""}</small></div><strong>{r.points.toLocaleString("es-ES",{maximumFractionDigits:2})}<i>pts</i></strong></article>}):<p className="noRanking">{uciRankingState==="loading"?"Consultando la última publicación de la UCI…":"No se ha podido cargar el ranking. Vuelve a abrir esta pestaña para reintentarlo."}</p>}</div><a className="uciSource" href="https://www.uci.org/discipline/road/6TBjsDD8902tud440iv1Cu?tab=rankings" target="_blank" rel="noreferrer">VER CLASIFICACIÓN EN UCI.ORG ↗</a></div><div><h3 className="rankTitle">COMUNIDAD MAÍLLOT · PUNTOS DE CARRERA</h3><div className="playerRankCard"><small>TU CORREDOR</small><b>{game.name}</b><strong>{game.uci.toLocaleString("es-ES")} <i>pts UCI</i></strong><span>Media de juego {overall} · {game.team}</span></div><div className="worldRanking community">{community.length?community.map((r,i)=><article key={`${r.riderName}-${i}`}><span>{i+1}</span><div className="miniAvatar">{r.riderName.slice(0,2)}</div><div><b>{r.riderName}</b><small>Temporada {r.season}</small></div><strong>{r.uciPoints.toLocaleString("es-ES")}</strong></article>):<p className="noRanking">Sé el primero en entrar en la clasificación.</p>}</div></div></div></section>}

      {tab==="palmares"&&<section className="contentPage"><div className="pageTitle"><div><p className="eyebrow">LEGADO</p><h1>PALMARÉS Y ARCHIVO</h1></div><div className="bigNumber"><b>{game.wins??game.trophies.length}</b><small>VICTORIAS · {game.dnfs??0} DNF</small></div></div><div className="trophyGrid">{["Tour de France","Giro d'Italia","La Vuelta","Milano–Sanremo","Tour de Flandes","Paris–Roubaix","Liège–Bastogne–Liège","Il Lombardia","Mundial en ruta"].map(x=><article className={game.trophies.includes(x)?"won":""} key={x}><span>♛</span><b>{x}</b><small>{game.trophies.includes(x)?"CONQUISTADO":"PENDIENTE"}</small></article>)}</div>{(game.achievements??[]).length>0&&<div className="achievements"><h3>LOGROS DE CARRERA</h3>{game.achievements.map(x=><span key={x}>✦ {x}</span>)}</div>}{(game.seasonHistory??[]).length>0&&<div className="seasonArchive"><h3>ANUARIO DE TEMPORADAS</h3>{game.seasonHistory?.map(s=><article key={s.season}><div><b>{s.season}</b><small>{s.team}</small></div><span><strong>{s.uci}</strong><small>UCI</small></span><span><strong>{s.wins}</strong><small>VICTORIAS</small></span><span><strong>{s.top10}</strong><small>TOP 10</small></span><em>{s.verdict}</em></article>)}</div>}<div className="history"><h3>LIBRO DE RESULTADOS</h3>{game.results.map((r,i)=><p key={`${r.race}-${i}`}><b>{r.place===0?"DNF":`${r.place}.º`}</b><span>{r.race}</span><small>{r.note}</small><strong>+{r.points} UCI</strong></p>)}</div></section>}
    </div>
    {showRaceReminder&&!feedback&&<div className="modal raceReminderModal" role="dialog" aria-modal="true" aria-labelledby="race-reminder-title"><article><div className="raceReminderFlag">⚑</div><p className="eyebrow">RADIO DEL EQUIPO · SEMANA {game.yearWeek}</p><h2 id="race-reminder-title">¡Semana de carrera!</h2><p>Estás convocado para <strong>{currentRace.name}</strong>. No podrás entrenar ni descansar hasta decidir qué hacer.</p><div className="raceReminderRace"><div className="raceBadge">{currentRace.name.slice(0,2).toUpperCase()}</div><div><b>{currentRace.name}</b><small>{currentRace.type} · {currentRace.terrain} · {currentRace.days} {currentRace.days===1?"día":"días"}</small></div><span><small>ENERGÍA</small><b>{game.energy}%</b></span><span><small>FORMA</small><b>{game.form}</b></span></div><div className="raceReminderActions"><button className="resultCta" onClick={()=>{setRaceReminderDismissed(raceReminderKey);setTab("centro")}}>IR A LA SALIDA →</button><button onClick={skipCurrentRace}>RENUNCIAR A LA CONVOCATORIA</button></div><small className="raceReminderNote">Si renuncias, la carrera contará como perdida y avanzará una semana.</small></article></div>}
    {!game.seasonPlanned&&!game.pendingSeasonSummary&&<div className="modal meetingModal" role="dialog" aria-modal="true"><article><p className="eyebrow">SEMANA 1 · REUNIÓN DE EQUIPO</p><h2>Planifica la temporada {game.season}</h2><p>El director propone un calendario acorde a tu perfil. Elige entre 5 y 10 objetivos: tendrás tres semanas de pretemporada y cada entrenamiento o descanso consumirá una semana.</p><div className="meetingSummary"><span><b>{planningSelection.length}</b><small>CARRERAS</small></span><span><b>{planningSelection.reduce((n,i)=>n+calendar[i].days,0)}</b><small>DÍAS DE COMPETICIÓN</small></span><span><b>{planningSelection.filter(i=>calendar[i].level==="Grand Tour").length}</b><small>GRANDES VUELTAS</small></span></div><div className="meetingCalendar">{calendar.map((r,i)=><label className={planningSelection.includes(i)?"selected":""} key={r.name}><input type="checkbox" checked={planningSelection.includes(i)} onChange={()=>setPlanningSelection(list=>list.includes(i)?list.filter(x=>x!==i):[...list,i])}/><span><b>S{raceWeeks[i]}</b><i>{r.name}</i><small>{r.terrain} · {r.days}d</small></span><em>{r.type}</em></label>)}</div><button className="resultCta" onClick={confirmCalendar}>CONFIRMAR CON EL DIRECTOR →</button></article></div>}
    {game.pendingSeasonSummary&&!feedback&&<div className="modal seasonSummaryModal" role="dialog" aria-modal="true"><article><p className="eyebrow">INFORME FINAL · {game.pendingSeasonSummary.season}</p><h2>Temporada completada</h2><p className="seasonVerdict">{game.pendingSeasonSummary.verdict}</p><div className="seasonScore"><div><small>PUNTOS UCI</small><b>{game.pendingSeasonSummary.uci}</b></div><div><small>VALORACIÓN</small><b>{game.pendingSeasonSummary.ratingStart} → {game.pendingSeasonSummary.ratingEnd}</b></div></div><div className="seasonSummaryGrid"><span><b>{game.pendingSeasonSummary.wins}</b><small>VICTORIAS</small></span><span><b>{game.pendingSeasonSummary.top10}</b><small>TOP 10</small></span><span><b>{game.pendingSeasonSummary.raceDays}</b><small>DÍAS DE CARRERA</small></span><span><b>{game.pendingSeasonSummary.dnfs}</b><small>ABANDONOS</small></span><span><b>{game.pendingSeasonSummary.missed}</b><small>CONVOCATORIAS PERDIDAS</small></span><span><b>{game.pendingSeasonSummary.bestPlace===999?"—":`${game.pendingSeasonSummary.bestPlace}.º`}</b><small>MEJOR RESULTADO</small></span></div><div className="directorVerdict"><span>VALORACIÓN DEL DIRECTOR</span><p>{game.pendingSeasonSummary.team} cierra el año con este balance. El informe queda guardado permanentemente en tu palmarés.</p>{game.pendingSeasonSummary.trophies.length>0&&<strong>♛ {game.pendingSeasonSummary.trophies.join(" · ")}</strong>}</div><button className="resultCta" onClick={()=>setGame({...game,pendingSeasonSummary:undefined})}>COMENZAR TEMPORADA {game.season} →</button></article></div>}
    {showHelp&&<div className="modal" onClick={()=>setShowHelp(false)}><article onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setShowHelp(false)}>×</button><p className="eyebrow">TU PIZARRA</p><h2>Decidir, competir, progresar</h2><p>La forma impulsa el resultado; la energía limita tu calendario; la salud determina el riesgo. Cada entrenamiento o descanso consume una semana y puede hacerte perder una carrera.</p><div className="helpgrid"><div><b>Puntos UCI</b><p>Resultado × prestigio de carrera.</p></div><div><b>Calendario</b><p>52 semanas y convocatorias pactadas.</p></div><div><b>Caídas</b><p>Pueden causar lesión o abandono.</p></div><div><b>Guardado</b><p>La carrera se guarda automáticamente en tu cuenta.</p></div></div></article></div>}
    {feedback&&<div className="modal resultModal" role="dialog" aria-modal="true" aria-labelledby="result-title"><article className={feedback.kind}><div className="resultIcon">{feedback.kind==="success"?"✓":feedback.kind==="danger"?"✚":"!"}</div><p className="eyebrow">{feedback.kicker}</p><h2 id="result-title">{feedback.title}</h2><p>{feedback.summary}</p><div className="changeList">{feedback.changes.map((change,i)=><div key={change}><span>{i+1}</span><b>{change}</b></div>)}</div>{feedback.detail&&<small className="resultDetail">{feedback.detail}</small>}<button className="resultCta" onClick={()=>setFeedback(null)}>ENTENDIDO · CONTINUAR →</button></article></div>}
    {shareOpen&&<ShareHub game={game} onClose={()=>setShareOpen(false)}/>}
  </main>
}
