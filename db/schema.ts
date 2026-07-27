import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  email: text("email").primaryKey(),
  displayName: text("display_name").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  lastSeenAt: integer("last_seen_at", { mode: "timestamp_ms" }).notNull(),
});

export const saves = sqliteTable("saves", {
  id: text("id").primaryKey(),
  userEmail: text("user_email").notNull().references(() => users.email, { onDelete: "cascade" }),
  riderName: text("rider_name").notNull(),
  season: integer("season").notNull(),
  week: integer("week").notNull(),
  uciPoints: integer("uci_points").notNull().default(0),
  gameState: text("game_state").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
}, (table) => [
  index("saves_user_updated_idx").on(table.userEmail, table.updatedAt),
  index("saves_leaderboard_idx").on(table.uciPoints),
]);
