import { Router } from "express";
import { db } from "@workspace/db";
import { newsTable, usersTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();

function formatNews(news: typeof newsTable.$inferSelect, authorName: string) {
  return {
    id: news.id,
    title: news.title,
    titleRu: news.titleRu,
    content: news.content,
    contentRu: news.contentRu,
    excerpt: news.excerpt,
    coverImage: news.coverImage,
    authorId: news.authorId,
    authorName,
    tags: news.tags ?? [],
    publishedAt: news.publishedAt,
    createdAt: news.createdAt,
  };
}

router.get("/news", async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const offset = (page - 1) * limit;

    const newsList = await db
      .select()
      .from(newsTable)
      .orderBy(desc(newsTable.publishedAt))
      .limit(limit)
      .offset(offset);

    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(newsTable);

    const enriched = await Promise.all(
      newsList.map(async (n) => {
        const [author] = await db
          .select()
          .from(usersTable)
          .where(eq(usersTable.id, n.authorId))
          .limit(1);
        return formatNews(n, author?.username ?? "Unknown");
      })
    );

    res.json({ news: enriched, total: Number(count), page, limit });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post(
  "/news",
  requireAuth,
  requireRole("admin", "super_admin"),
  async (req, res) => {
    try {
      const { title, titleRu, content, contentRu, excerpt, coverImage, tags } = req.body;
      if (!title || !content) {
        res.status(400).json({ error: "Title and content required" });
        return;
      }

      const [news] = await db
        .insert(newsTable)
        .values({
          title,
          titleRu,
          content,
          contentRu,
          excerpt,
          coverImage,
          authorId: req.user!.userId,
          tags: tags ?? [],
        })
        .returning();

      const [author] = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.id, req.user!.userId))
        .limit(1);

      res.status(201).json(formatNews(news, author?.username ?? "Unknown"));
    } catch (err) {
      req.log.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

router.get("/news/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [news] = await db.select().from(newsTable).where(eq(newsTable.id, id)).limit(1);
    if (!news) {
      res.status(404).json({ error: "News not found" });
      return;
    }
    const [author] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, news.authorId))
      .limit(1);
    res.json(formatNews(news, author?.username ?? "Unknown"));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.patch(
  "/news/:id",
  requireAuth,
  requireRole("admin", "super_admin"),
  async (req, res) => {
    try {
      const id = Number(req.params.id);
      const updates: Record<string, unknown> = {};
      const fields = ["title", "titleRu", "content", "contentRu", "excerpt", "coverImage", "tags"];
      for (const f of fields) {
        if (req.body[f] !== undefined) updates[f] = req.body[f];
      }

      const [updated] = await db
        .update(newsTable)
        .set(updates)
        .where(eq(newsTable.id, id))
        .returning();

      if (!updated) {
        res.status(404).json({ error: "News not found" });
        return;
      }

      const [author] = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.id, updated.authorId))
        .limit(1);
      res.json(formatNews(updated, author?.username ?? "Unknown"));
    } catch (err) {
      req.log.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

router.delete(
  "/news/:id",
  requireAuth,
  requireRole("admin", "super_admin"),
  async (req, res) => {
    try {
      const id = Number(req.params.id);
      await db.delete(newsTable).where(eq(newsTable.id, id));
      res.json({ success: true, message: "News deleted" });
    } catch (err) {
      req.log.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

export default router;
