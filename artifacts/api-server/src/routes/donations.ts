import { Router } from "express";
import { db } from "@workspace/db";
import { donationProductsTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();

router.get("/donations/products", async (req, res) => {
  try {
    const products = await db
      .select()
      .from(donationProductsTable)
      .where(eq(donationProductsTable.isActive, true))
      .orderBy(asc(donationProductsTable.order));
    res.json(products);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post(
  "/donations/products",
  requireAuth,
  requireRole("admin", "super_admin"),
  async (req, res) => {
    try {
      const { name, nameRu, description, descriptionRu, price, currency, category, image, order, isFeatured } = req.body;
      if (!name || !nameRu || !description || price === undefined || !category) {
        res.status(400).json({ error: "Missing required fields" });
        return;
      }
      const [product] = await db
        .insert(donationProductsTable)
        .values({
          name, nameRu, description, descriptionRu,
          price: Number(price),
          currency: currency ?? "KZT",
          isActive: true,
          category,
          image,
          order: order ?? 0,
          isFeatured: isFeatured ?? false,
        })
        .returning();
      res.status(201).json(product);
    } catch (err) {
      req.log.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

router.patch(
  "/donations/products/:id",
  requireAuth,
  requireRole("admin", "super_admin"),
  async (req, res) => {
    try {
      const id = Number(req.params.id);
      const updates: Record<string, unknown> = {};
      const fields = ["name", "nameRu", "description", "price", "isActive", "isFeatured", "order", "image"];
      for (const f of fields) {
        if (req.body[f] !== undefined) updates[f] = req.body[f];
      }
      const [updated] = await db
        .update(donationProductsTable)
        .set(updates)
        .where(eq(donationProductsTable.id, id))
        .returning();
      if (!updated) {
        res.status(404).json({ error: "Product not found" });
        return;
      }
      res.json(updated);
    } catch (err) {
      req.log.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

router.delete(
  "/donations/products/:id",
  requireAuth,
  requireRole("admin", "super_admin"),
  async (req, res) => {
    try {
      const id = Number(req.params.id);
      await db.delete(donationProductsTable).where(eq(donationProductsTable.id, id));
      res.json({ success: true, message: "Product deleted" });
    } catch (err) {
      req.log.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

export default router;
