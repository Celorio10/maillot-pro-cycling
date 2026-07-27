import { and, desc, eq } from "drizzle-orm";
import { getChatGPTUser } from "../../chatgpt-auth";
import { getDb } from "../../../db";
import { saves, users } from "../../../db/schema";

type SavePayload = {
  id?: string;
  riderName?: string;
  season?: number;
  week?: number;
  uciPoints?: number;
  gameState?: unknown;
};

async function identity() {
  const user = await getChatGPTUser();
  if (!user) return null;
  const db = getDb();
  const now = new Date();
  await db.insert(users).values({
    email: user.email,
    displayName: user.displayName,
    createdAt: now,
    lastSeenAt: now,
  }).onConflictDoUpdate({
    target: users.email,
    set: { displayName: user.displayName, lastSeenAt: now },
  });
  return user;
}

export async function GET() {
  const user = await identity();
  if (!user) return Response.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const db = getDb();
  const rows = await db.select({
    id: saves.id,
    riderName: saves.riderName,
    season: saves.season,
    week: saves.week,
    uciPoints: saves.uciPoints,
    gameState: saves.gameState,
    updatedAt: saves.updatedAt,
  }).from(saves).where(eq(saves.userEmail, user.email)).orderBy(desc(saves.updatedAt));
  return Response.json({ saves: rows.map(row => ({ ...row, gameState: JSON.parse(row.gameState) })) });
}

export async function POST(request: Request) {
  const user = await identity();
  if (!user) return Response.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const payload = await request.json() as SavePayload;
  if (!payload.riderName || !payload.gameState) return Response.json({ error: "Partida incompleta." }, { status: 400 });
  const id = crypto.randomUUID();
  const now = new Date();
  await getDb().insert(saves).values({
    id,
    userEmail: user.email,
    riderName: payload.riderName.slice(0, 80),
    season: Number(payload.season) || 2026,
    week: Number(payload.week) || 0,
    uciPoints: Number(payload.uciPoints) || 0,
    gameState: JSON.stringify(payload.gameState),
    createdAt: now,
    updatedAt: now,
  });
  return Response.json({ id }, { status: 201 });
}

export async function PUT(request: Request) {
  const user = await identity();
  if (!user) return Response.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const payload = await request.json() as SavePayload;
  if (!payload.id || !payload.gameState || !payload.riderName) return Response.json({ error: "Partida incompleta." }, { status: 400 });
  const result = await getDb().update(saves).set({
    riderName: payload.riderName.slice(0, 80),
    season: Number(payload.season) || 2026,
    week: Number(payload.week) || 0,
    uciPoints: Number(payload.uciPoints) || 0,
    gameState: JSON.stringify(payload.gameState),
    updatedAt: new Date(),
  }).where(and(eq(saves.id, payload.id), eq(saves.userEmail, user.email))).returning({ id: saves.id });
  if (!result.length) return Response.json({ error: "Partida no encontrada." }, { status: 404 });
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const user = await identity();
  if (!user) return Response.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ error: "Falta el identificador." }, { status: 400 });
  await getDb().delete(saves).where(and(eq(saves.id, id), eq(saves.userEmail, user.email)));
  return Response.json({ ok: true });
}
