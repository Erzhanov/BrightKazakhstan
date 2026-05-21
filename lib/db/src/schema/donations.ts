import { pgTable, text, serial, timestamp, integer, boolean, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const donationProductsTable = pgTable("donation_products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nameRu: text("name_ru").notNull(),
  description: text("description").notNull(),
  descriptionRu: text("description_ru"),
  price: real("price").notNull(),
  currency: text("currency").notNull().default("KZT"),
  isActive: boolean("is_active").notNull().default(true),
  category: text("category").notNull(),
  image: text("image"),
  order: integer("order").notNull().default(0),
  isFeatured: boolean("is_featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertDonationProductSchema = createInsertSchema(donationProductsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDonationProduct = z.infer<typeof insertDonationProductSchema>;
export type DonationProduct = typeof donationProductsTable.$inferSelect;
