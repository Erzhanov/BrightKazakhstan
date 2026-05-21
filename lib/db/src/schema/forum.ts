import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const forumCategoriesTable = pgTable("forum_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nameRu: text("name_ru").notNull(),
  description: text("description").notNull().default(""),
  descriptionRu: text("description_ru"),
  slug: text("slug").notNull().unique(),
  icon: text("icon"),
  order: integer("order").notNull().default(0),
  threadCount: integer("thread_count").notNull().default(0),
  postCount: integer("post_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const forumThreadsTable = pgTable("forum_threads", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  categoryId: integer("category_id").notNull().references(() => forumCategoriesTable.id),
  authorId: integer("author_id").notNull().references(() => usersTable.id),
  postCount: integer("post_count").notNull().default(0),
  viewCount: integer("view_count").notNull().default(0),
  isPinned: boolean("is_pinned").notNull().default(false),
  isLocked: boolean("is_locked").notNull().default(false),
  lastPostAt: timestamp("last_post_at", { withTimezone: true }),
  lastPostAuthorId: integer("last_post_author_id").references(() => usersTable.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const forumPostsTable = pgTable("forum_posts", {
  id: serial("id").primaryKey(),
  threadId: integer("thread_id").notNull().references(() => forumThreadsTable.id),
  authorId: integer("author_id").notNull().references(() => usersTable.id),
  content: text("content").notNull(),
  likeCount: integer("like_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const postLikesTable = pgTable("post_likes", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull().references(() => forumPostsTable.id),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertForumCategorySchema = createInsertSchema(forumCategoriesTable).omit({
  id: true,
  createdAt: true,
  threadCount: true,
  postCount: true,
});
export type InsertForumCategory = z.infer<typeof insertForumCategorySchema>;
export type ForumCategory = typeof forumCategoriesTable.$inferSelect;

export const insertForumThreadSchema = createInsertSchema(forumThreadsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  postCount: true,
  viewCount: true,
  isPinned: true,
  isLocked: true,
});
export type InsertForumThread = z.infer<typeof insertForumThreadSchema>;
export type ForumThread = typeof forumThreadsTable.$inferSelect;

export const insertForumPostSchema = createInsertSchema(forumPostsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  likeCount: true,
});
export type InsertForumPost = z.infer<typeof insertForumPostSchema>;
export type ForumPost = typeof forumPostsTable.$inferSelect;
