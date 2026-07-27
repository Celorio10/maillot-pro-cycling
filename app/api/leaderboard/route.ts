import { desc } from "drizzle-orm";
import { getDb } from "../../../db";
import { saves } from "../../../db/schema";

export async function GET() {
  const rows = await getDb().select({
    riderName: saves.riderName,
    season: saves.season,
    uciPoints: saves.uciPoints,
    updatedAt: saves.updatedAt,
  }).from(saves).orderBy(desc(saves.uciPoints)).limit(50);
  return Response.json({ leaderboard: rows });
}
