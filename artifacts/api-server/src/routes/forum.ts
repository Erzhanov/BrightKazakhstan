import { Router } from "express";
import { db } from "@workspace/db";
import {
  forumCategoriesTable,
  forumThreadsTable,
  forumPostsTable,
  postLikesTable,
  usersTable,
} from "@workspace/db";
import { eq, desc, sql, and, asc } from "drizzle-orm";
import { requireAuth, requireRole, optionalAuth } from "../middlewares/auth";

const router = Router();

function formatPost(
  post: typeof forumPostsTable.$inferSelect,
  author: typeof usersTable.$inferSelect,
  isLikedByMe = false
) {
  return {
    id: post.id,
    threadId: post.threadId,
    authorId: post.authorId,
    authorName: author.username,
    authorAvatar: author.avatar,
    authorRole: author.role,
    authorReputation: author.reputation,
    authorPostCount: author.postCount,
    content: post.content,
    likeCount: post.likeCount,
    isLikedByMe,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}

// Forum Categories
router.get("/forum/categories", async (req, res) => {
  try {
    const categories = await db
      .select()
      .from(forumCategoriesTable)
      .orderBy(asc(forumCategoriesTable.order));

    const result = await Promise.all(
      categories.map(async (cat) => {
        const [lastThread] = await db
          .select()
          .from(forumThreadsTable)
          .where(eq(forumThreadsTable.categoryId, cat.id))
          .orderBy(desc(forumThreadsTable.updatedAt))
          .limit(1);

        let lastThreadFormatted = undefined;
        if (lastThread) {
          const [author] = await db
            .select()
            .from(usersTable)
            .where(eq(usersTable.id, lastThread.authorId))
            .limit(1);
          lastThreadFormatted = {
            id: lastThread.id,
            title: lastThread.title,
            categoryId: lastThread.categoryId,
            authorId: lastThread.authorId,
            authorName: author?.username ?? "Unknown",
            authorAvatar: author?.avatar ?? null,
            postCount: lastThread.postCount,
            viewCount: lastThread.viewCount,
            isPinned: lastThread.isPinned,
            isLocked: lastThread.isLocked,
            lastPostAt: lastThread.lastPostAt,
            lastPostAuthor: null,
            createdAt: lastThread.createdAt,
            updatedAt: lastThread.updatedAt,
          };
        }

        return {
          id: cat.id,
          name: cat.name,
          nameRu: cat.nameRu,
          description: cat.description,
          descriptionRu: cat.descriptionRu,
          slug: cat.slug,
          icon: cat.icon,
          order: cat.order,
          threadCount: cat.threadCount,
          postCount: cat.postCount,
          lastThread: lastThreadFormatted,
        };
      })
    );

    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post(
  "/forum/categories",
  requireAuth,
  requireRole("admin", "super_admin"),
  async (req, res) => {
    try {
      const { name, nameRu, description, descriptionRu, slug, icon, order } = req.body;
      const [cat] = await db
        .insert(forumCategoriesTable)
        .values({ name, nameRu, description: description ?? "", descriptionRu, slug, icon, order: order ?? 0 })
        .returning();
      res.status(201).json({ ...cat });
    } catch (err) {
      req.log.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

// Forum Threads
router.get("/forum/threads", optionalAuth, async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const offset = (page - 1) * limit;
    const categoryId = req.query.categoryId ? Number(req.query.categoryId) : undefined;

    let query = db.select().from(forumThreadsTable).$dynamic();
    if (categoryId) {
      query = query.where(eq(forumThreadsTable.categoryId, categoryId));
    }

    const threads = await query
      .orderBy(desc(forumThreadsTable.isPinned), desc(forumThreadsTable.updatedAt))
      .limit(limit)
      .offset(offset);

    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(forumThreadsTable)
      .where(categoryId ? eq(forumThreadsTable.categoryId, categoryId) : sql`1=1`);

    const enriched = await Promise.all(
      threads.map(async (t) => {
        const [author] = await db
          .select()
          .from(usersTable)
          .where(eq(usersTable.id, t.authorId))
          .limit(1);
        const [cat] = await db
          .select()
          .from(forumCategoriesTable)
          .where(eq(forumCategoriesTable.id, t.categoryId))
          .limit(1);
        let lastPostAuthorName: string | null = null;
        if (t.lastPostAuthorId) {
          const [lpa] = await db
            .select()
            .from(usersTable)
            .where(eq(usersTable.id, t.lastPostAuthorId))
            .limit(1);
          lastPostAuthorName = lpa?.username ?? null;
        }
        return {
          id: t.id,
          title: t.title,
          categoryId: t.categoryId,
          categoryName: cat?.name ?? null,
          authorId: t.authorId,
          authorName: author?.username ?? "Unknown",
          authorAvatar: author?.avatar ?? null,
          postCount: t.postCount,
          viewCount: t.viewCount,
          isPinned: t.isPinned,
          isLocked: t.isLocked,
          lastPostAt: t.lastPostAt,
          lastPostAuthor: lastPostAuthorName,
          createdAt: t.createdAt,
          updatedAt: t.updatedAt,
        };
      })
    );

    res.json({ threads: enriched, total: Number(count), page, limit });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/forum/threads", requireAuth, async (req, res) => {
  try {
    const { title, categoryId, content } = req.body;
    if (!title || !categoryId || !content) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }

    const [thread] = await db
      .insert(forumThreadsTable)
      .values({
        title,
        categoryId: Number(categoryId),
        authorId: req.user!.userId,
        lastPostAt: new Date(),
        lastPostAuthorId: req.user!.userId,
      })
      .returning();

    const [firstPost] = await db
      .insert(forumPostsTable)
      .values({
        threadId: thread.id,
        authorId: req.user!.userId,
        content,
      })
      .returning();

    await db
      .update(forumThreadsTable)
      .set({ postCount: 1 })
      .where(eq(forumThreadsTable.id, thread.id));

    await db
      .update(forumCategoriesTable)
      .set({
        threadCount: sql`${forumCategoriesTable.threadCount} + 1`,
        postCount: sql`${forumCategoriesTable.postCount} + 1`,
      })
      .where(eq(forumCategoriesTable.id, Number(categoryId)));

    await db
      .update(usersTable)
      .set({ postCount: sql`${usersTable.postCount} + 1` })
      .where(eq(usersTable.id, req.user!.userId));

    const [author] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, req.user!.userId))
      .limit(1);

    res.status(201).json({
      id: thread.id,
      title: thread.title,
      categoryId: thread.categoryId,
      categoryName: null,
      authorId: thread.authorId,
      authorName: author?.username ?? "Unknown",
      authorAvatar: author?.avatar ?? null,
      postCount: 1,
      viewCount: 0,
      isPinned: thread.isPinned,
      isLocked: thread.isLocked,
      lastPostAt: thread.lastPostAt,
      lastPostAuthor: author?.username ?? null,
      createdAt: thread.createdAt,
      updatedAt: thread.updatedAt,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/forum/threads/:id", optionalAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);

    await db
      .update(forumThreadsTable)
      .set({ viewCount: sql`${forumThreadsTable.viewCount} + 1` })
      .where(eq(forumThreadsTable.id, id));

    const [thread] = await db
      .select()
      .from(forumThreadsTable)
      .where(eq(forumThreadsTable.id, id))
      .limit(1);

    if (!thread) {
      res.status(404).json({ error: "Thread not found" });
      return;
    }

    const [author] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, thread.authorId))
      .limit(1);

    const posts = await db
      .select()
      .from(forumPostsTable)
      .where(eq(forumPostsTable.threadId, id))
      .orderBy(asc(forumPostsTable.createdAt));

    const enrichedPosts = await Promise.all(
      posts.map(async (post) => {
        const [postAuthor] = await db
          .select()
          .from(usersTable)
          .where(eq(usersTable.id, post.authorId))
          .limit(1);

        let isLikedByMe = false;
        if (req.user) {
          const [like] = await db
            .select()
            .from(postLikesTable)
            .where(
              and(
                eq(postLikesTable.postId, post.id),
                eq(postLikesTable.userId, req.user.userId)
              )
            )
            .limit(1);
          isLikedByMe = !!like;
        }

        return formatPost(post, postAuthor!, isLikedByMe);
      })
    );

    const threadData = {
      id: thread.id,
      title: thread.title,
      categoryId: thread.categoryId,
      categoryName: null,
      authorId: thread.authorId,
      authorName: author?.username ?? "Unknown",
      authorAvatar: author?.avatar ?? null,
      postCount: thread.postCount,
      viewCount: thread.viewCount,
      isPinned: thread.isPinned,
      isLocked: thread.isLocked,
      lastPostAt: thread.lastPostAt,
      lastPostAuthor: null,
      createdAt: thread.createdAt,
      updatedAt: thread.updatedAt,
    };

    res.json({ thread: threadData, posts: enrichedPosts, total: enrichedPosts.length, page: 1 });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.delete(
  "/forum/threads/:id",
  requireAuth,
  requireRole("moderator", "admin", "super_admin"),
  async (req, res) => {
    try {
      const id = Number(req.params.id);
      const [thread] = await db
        .select()
        .from(forumThreadsTable)
        .where(eq(forumThreadsTable.id, id))
        .limit(1);
      if (!thread) {
        res.status(404).json({ error: "Thread not found" });
        return;
      }
      await db.delete(forumPostsTable).where(eq(forumPostsTable.threadId, id));
      await db.delete(forumThreadsTable).where(eq(forumThreadsTable.id, id));
      await db
        .update(forumCategoriesTable)
        .set({
          threadCount: sql`GREATEST(${forumCategoriesTable.threadCount} - 1, 0)`,
        })
        .where(eq(forumCategoriesTable.id, thread.categoryId));
      res.json({ success: true, message: "Thread deleted" });
    } catch (err) {
      req.log.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

router.post(
  "/forum/threads/:id/pin",
  requireAuth,
  requireRole("moderator", "admin", "super_admin"),
  async (req, res) => {
    try {
      const id = Number(req.params.id);
      const [thread] = await db
        .select()
        .from(forumThreadsTable)
        .where(eq(forumThreadsTable.id, id))
        .limit(1);
      if (!thread) {
        res.status(404).json({ error: "Thread not found" });
        return;
      }
      await db
        .update(forumThreadsTable)
        .set({ isPinned: !thread.isPinned })
        .where(eq(forumThreadsTable.id, id));
      res.json({ success: true, message: thread.isPinned ? "Thread unpinned" : "Thread pinned" });
    } catch (err) {
      req.log.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

// Forum Posts
router.post("/forum/posts", requireAuth, async (req, res) => {
  try {
    const { threadId, content } = req.body;
    if (!threadId || !content) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }

    const [thread] = await db
      .select()
      .from(forumThreadsTable)
      .where(eq(forumThreadsTable.id, Number(threadId)))
      .limit(1);
    if (!thread) {
      res.status(404).json({ error: "Thread not found" });
      return;
    }
    if (thread.isLocked) {
      res.status(403).json({ error: "Thread is locked" });
      return;
    }

    const [post] = await db
      .insert(forumPostsTable)
      .values({ threadId: Number(threadId), authorId: req.user!.userId, content })
      .returning();

    await db
      .update(forumThreadsTable)
      .set({
        postCount: sql`${forumThreadsTable.postCount} + 1`,
        lastPostAt: new Date(),
        lastPostAuthorId: req.user!.userId,
        updatedAt: new Date(),
      })
      .where(eq(forumThreadsTable.id, Number(threadId)));

    await db
      .update(forumCategoriesTable)
      .set({ postCount: sql`${forumCategoriesTable.postCount} + 1` })
      .where(eq(forumCategoriesTable.id, thread.categoryId));

    await db
      .update(usersTable)
      .set({ postCount: sql`${usersTable.postCount} + 1` })
      .where(eq(usersTable.id, req.user!.userId));

    const [postAuthor] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, req.user!.userId))
      .limit(1);

    res.status(201).json(formatPost(post, postAuthor!, false));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.patch("/forum/posts/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { content } = req.body;
    if (!content) {
      res.status(400).json({ error: "Content required" });
      return;
    }

    const [post] = await db
      .select()
      .from(forumPostsTable)
      .where(eq(forumPostsTable.id, id))
      .limit(1);
    if (!post) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    const isOwner = post.authorId === req.user!.userId;
    const isMod = ["moderator", "admin", "super_admin"].includes(req.user!.role);
    if (!isOwner && !isMod) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }

    const [updated] = await db
      .update(forumPostsTable)
      .set({ content, updatedAt: new Date() })
      .where(eq(forumPostsTable.id, id))
      .returning();

    const [author] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, updated.authorId))
      .limit(1);

    res.json(formatPost(updated, author!, false));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/forum/posts/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [post] = await db
      .select()
      .from(forumPostsTable)
      .where(eq(forumPostsTable.id, id))
      .limit(1);
    if (!post) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    const isOwner = post.authorId === req.user!.userId;
    const isMod = ["moderator", "admin", "super_admin"].includes(req.user!.role);
    if (!isOwner && !isMod) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }

    await db.delete(postLikesTable).where(eq(postLikesTable.postId, id));
    await db.delete(forumPostsTable).where(eq(forumPostsTable.id, id));

    await db
      .update(forumThreadsTable)
      .set({ postCount: sql`GREATEST(${forumThreadsTable.postCount} - 1, 0)` })
      .where(eq(forumThreadsTable.id, post.threadId));

    res.json({ success: true, message: "Post deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/forum/posts/:id/like", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user!.userId;

    const [existing] = await db
      .select()
      .from(postLikesTable)
      .where(and(eq(postLikesTable.postId, id), eq(postLikesTable.userId, userId)))
      .limit(1);

    if (existing) {
      await db.delete(postLikesTable).where(eq(postLikesTable.id, existing.id));
      const [updated] = await db
        .update(forumPostsTable)
        .set({ likeCount: sql`GREATEST(${forumPostsTable.likeCount} - 1, 0)` })
        .where(eq(forumPostsTable.id, id))
        .returning();
      res.json({ liked: false, likeCount: updated?.likeCount ?? 0 });
    } else {
      await db.insert(postLikesTable).values({ postId: id, userId });
      const [updated] = await db
        .update(forumPostsTable)
        .set({ likeCount: sql`${forumPostsTable.likeCount} + 1` })
        .where(eq(forumPostsTable.id, id))
        .returning();
      res.json({ liked: true, likeCount: updated?.likeCount ?? 1 });
    }
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Forum Stats
router.get("/forum/stats", async (req, res) => {
  try {
    const [{ totalThreads }] = await db
      .select({ totalThreads: sql<number>`count(*)` })
      .from(forumThreadsTable);
    const [{ totalPosts }] = await db
      .select({ totalPosts: sql<number>`count(*)` })
      .from(forumPostsTable);
    const [{ totalUsers }] = await db
      .select({ totalUsers: sql<number>`count(*)` })
      .from(usersTable);

    const topPosters = await db
      .select({
        userId: usersTable.id,
        username: usersTable.username,
        avatar: usersTable.avatar,
        postCount: usersTable.postCount,
        role: usersTable.role,
      })
      .from(usersTable)
      .orderBy(desc(usersTable.postCount))
      .limit(5);

    res.json({
      totalThreads: Number(totalThreads),
      totalPosts: Number(totalPosts),
      totalUsers: Number(totalUsers),
      onlineUsers: Math.floor(Math.random() * 50) + 10,
      topPosters,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/forum/recent", async (req, res) => {
  try {
    const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 10));

    const recentPosts = await db
      .select()
      .from(forumPostsTable)
      .orderBy(desc(forumPostsTable.createdAt))
      .limit(limit);

    const result = await Promise.all(
      recentPosts.map(async (post) => {
        const [author] = await db
          .select()
          .from(usersTable)
          .where(eq(usersTable.id, post.authorId))
          .limit(1);
        const [thread] = await db
          .select()
          .from(forumThreadsTable)
          .where(eq(forumThreadsTable.id, post.threadId))
          .limit(1);
        const [cat] = thread
          ? await db
              .select()
              .from(forumCategoriesTable)
              .where(eq(forumCategoriesTable.id, thread.categoryId))
              .limit(1)
          : [null];

        return {
          id: post.id,
          type: "post",
          title: thread?.title ?? "Unknown thread",
          threadId: post.threadId,
          authorId: post.authorId,
          authorName: author?.username ?? "Unknown",
          authorAvatar: author?.avatar ?? null,
          categoryName: cat?.name ?? "Unknown",
          createdAt: post.createdAt,
        };
      })
    );

    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
