import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, forumThreadsTable, forumPostsTable, newsTable, donationProductsTable } from "@workspace/db";
import { eq, sql, gte } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();

router.get(
  "/admin/stats",
  requireAuth,
  requireRole("moderator", "admin", "super_admin"),
  async (req, res) => {
    try {
      const [{ totalUsers }] = await db.select({ totalUsers: sql<number>`count(*)` }).from(usersTable);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const [{ newUsersToday }] = await db
        .select({ newUsersToday: sql<number>`count(*)` })
        .from(usersTable)
        .where(gte(usersTable.createdAt, today));
      const [{ totalThreads }] = await db
        .select({ totalThreads: sql<number>`count(*)` })
        .from(forumThreadsTable);
      const [{ totalPosts }] = await db
        .select({ totalPosts: sql<number>`count(*)` })
        .from(forumPostsTable);
      const [{ activeBans }] = await db
        .select({ activeBans: sql<number>`count(*)` })
        .from(usersTable)
        .where(eq(usersTable.isBanned, true));
      const [{ totalNews }] = await db.select({ totalNews: sql<number>`count(*)` }).from(newsTable);
      const [{ totalDonationProducts }] = await db
        .select({ totalDonationProducts: sql<number>`count(*)` })
        .from(donationProductsTable);

      const roleStats = await db
        .select({ role: usersTable.role, count: sql<number>`count(*)` })
        .from(usersTable)
        .groupBy(usersTable.role);

      const usersByRole: Record<string, number> = { user: 0, moderator: 0, admin: 0, super_admin: 0 };
      for (const r of roleStats) {
        usersByRole[r.role] = Number(r.count);
      }

      const activityByDay = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        d.setHours(0, 0, 0, 0);
        const nextD = new Date(d);
        nextD.setDate(nextD.getDate() + 1);

        const [{ posts }] = await db
          .select({ posts: sql<number>`count(*)` })
          .from(forumPostsTable)
          .where(sql`${forumPostsTable.createdAt} >= ${d} AND ${forumPostsTable.createdAt} < ${nextD}`);

        const [{ newUsers }] = await db
          .select({ newUsers: sql<number>`count(*)` })
          .from(usersTable)
          .where(sql`${usersTable.createdAt} >= ${d} AND ${usersTable.createdAt} < ${nextD}`);

        activityByDay.push({
          date: d.toISOString().slice(0, 10),
          posts: Number(posts),
          newUsers: Number(newUsers),
        });
      }

      res.json({
        totalUsers: Number(totalUsers),
        newUsersToday: Number(newUsersToday),
        totalThreads: Number(totalThreads),
        totalPosts: Number(totalPosts),
        activeBans: Number(activeBans),
        totalNews: Number(totalNews),
        totalDonationProducts: Number(totalDonationProducts),
        usersByRole,
        activityByDay,
      });
    } catch (err) {
      req.log.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

export default router;
