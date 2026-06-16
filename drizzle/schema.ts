import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const parkingStatus = mysqlTable("parking_status", {
  id: int("id").autoincrement().primaryKey(),
  freeSlots: int("freeSlots").default(3).notNull(),
  slot1Occupied: int("slot1Occupied").default(0).notNull(),
  slot2Occupied: int("slot2Occupied").default(0).notNull(),
  slot3Occupied: int("slot3Occupied").default(0).notNull(),
  curtainClosed: int("curtainClosed").default(1).notNull(),
  gateOpen: int("gateOpen").default(0).notNull(),
  barrier1Open: int("barrier1Open").default(0).notNull(),
  barrier2Open: int("barrier2Open").default(0).notNull(),
  barrier3Open: int("barrier3Open").default(0).notNull(),
  esp32Connected: int("esp32Connected").default(0).notNull(),
  lastUpdateAt: timestamp("lastUpdateAt").defaultNow().onUpdateNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ParkingStatus = typeof parkingStatus.$inferSelect;
export type InsertParkingStatus = typeof parkingStatus.$inferInsert;

export const parkingEvents = mysqlTable("parking_events", {
  id: int("id").autoincrement().primaryKey(),
  eventType: varchar("eventType", { length: 50 }).notNull(),
  slotNumber: int("slotNumber"),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ParkingEvent = typeof parkingEvents.$inferSelect;
export type InsertParkingEvent = typeof parkingEvents.$inferInsert;