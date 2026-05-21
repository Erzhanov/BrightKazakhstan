import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq, ilike, or, desc, sql } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";
import { forumPostsTable } from "@workspace/db";

const router = Router();

function formatUser(user: typeof usersTable.$inferSelect) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    signature: user.signature,
    reputation: user.reputation,
    isBanned: user.isBanned,
    banReason: user.banReason,
    postCount: user.postCount,
    createdAt: user.createdAt,
  };
}

router.get("/users", requireAuth, requireRole("moderator", "admin", "super_admin"), async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const offset = (page - 1) * limit;
    const search = req.query.search as string | undefined;
    const role = req.query.role as string | undefined;

    let query = db.select().from(usersTable).$dynamic();
    if (search) {
      query = query.where(or(ilike(usersTable.username, `%${search}%`), ilike(usersTable.email, `%${search}%`)));
    }
    if (role) {
      query = query.where(eq(usersTable.role, role as any));
    }

    const users = await query.orderBy(desc(usersTable.createdAt)).limit(limit).offset(offset);
    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(usersTable);

    res.json({
      users: users.map(formatUser),
      total: Number(count),
      page,
      limit,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/users/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const recentPosts = await db.select().from(forumPostsTable)
      .where(eq(forumPostsTable.authorId, id))
      .orderBy(desc(forumPostsTable.createdAt))
      .limit(5);

    res.json({
      ...formatUser(user),
      recentPosts: recentPosts.map(p => ({
        id: p.id,
        threadId: p.threadId,
        authorId: p.authorId,
        authorName: user.username,
        authorAvatar: user.avatar,
        authorRole: user.role,
        authorReputation: user.reputation,
        authorPostCount: user.postCount,
        content: p.content,
        likeCount: p.likeCount,
        isLikedByMe: false,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      })),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.patch("/users/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const isSelf = req.user!.userId === id;
    const isAdmin = ["admin", "super_admin"].includes(req.user!.role);

    if (!isSelf && !isAdmin) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }

    const updates: Record<string, unknown> = {};
    if (req.body.avatar !== undefined) updates.avatar = req.body.avatar;
    if (req.body.signature !== undefined) updates.signature = req.body.signature;
    if (req.body.username !== undefined && (isSelf || isAdmin)) updates.username = req.body.username;
    if (req.body.role !== undefined && isAdmin) updates.role = req.body.role;

    const [updated] = await db.update(usersTable).set(updates).where(eq(usersTable.id, id)).returning();
    if (!updated) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    res.json(formatUser(updated));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/users/:id/ban", requireAuth, requireRole("moderator", "admin", "super_admin"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { reason } = req.body;
    if (!reason) {
      res.status(400).json({ error: "Ban reason required" });
      return;
    }
    await db.update(usersTable).set({ isBanned: true, banReason: reason }).where(eq(usersTable.id, id));
    res.json({ success: true, message: "User banned" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/users/:id/unban", requireAuth, requireRole("moderator", "admin", "super_admin"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.update(usersTable).set({ isBanned: false, banReason: null }).where(eq(usersTable.id, id));
    res.json({ success: true, message: "User unbanned" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
