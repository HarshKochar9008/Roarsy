import { Router, Request, Response } from "express";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { ratingSchema } from "../lib/validation.js";

const router = Router();

router.use(authenticate);

function qs(val: unknown): string | undefined {
  return typeof val === "string" ? val : undefined;
}

// Normal user: list all stores (with their own rating + overall avg)
router.get("/", authorize("USER"), async (req: Request, res: Response) => {
  const { name, address, sortBy, order } = req.query;
  const userId = req.user!.userId;

  const where: any = {};
  if (qs(name)) where.name = { contains: qs(name), mode: "insensitive" };
  if (qs(address)) where.address = { contains: qs(address), mode: "insensitive" };

  const sb = qs(sortBy);
  const orderBy: any = {};
  if (sb && sb !== "rating") {
    orderBy[sb] = order === "desc" ? "desc" : "asc";
  } else if (!sb) {
    orderBy.name = "asc";
  }

  const stores = await prisma.store.findMany({
    where,
    orderBy,
    include: {
      ratings: { select: { value: true, userId: true } },
    },
  });

  const result = stores.map((s) => {
    const avg =
      s.ratings.length > 0
        ? Math.round(
            (s.ratings.reduce((a, r) => a + r.value, 0) / s.ratings.length) *
              10
          ) / 10
        : null;
    const myRating =
      s.ratings.find((r) => r.userId === userId)?.value ?? null;
    return {
      id: s.id,
      name: s.name,
      email: s.email,
      address: s.address,
      overallRating: avg,
      myRating,
    };
  });

  if (sb === "rating") {
    result.sort((a, b) => {
      const av = a.overallRating ?? 0;
      const bv = b.overallRating ?? 0;
      return order === "desc" ? bv - av : av - bv;
    });
  }

  res.json(result);
});

// Submit or update rating
router.post(
  "/:storeId/rate",
  authorize("USER"),
  async (req: Request, res: Response) => {
    const parsed = ratingSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
      return;
    }

    const storeId = String(req.params.storeId);
    const userId: string = req.user!.userId;

    const store = await prisma.store.findUnique({ where: { id: storeId } });
    if (!store) {
      res.status(404).json({ error: "Store not found" });
      return;
    }

    const rating = await prisma.rating.upsert({
      where: { userId_storeId: { userId, storeId } },
      update: { value: parsed.data.value },
      create: { userId, storeId, value: parsed.data.value },
    });

    res.json(rating);
  }
);

// Store owner: dashboard
router.get(
  "/owner/dashboard",
  authorize("STORE_OWNER"),
  async (req: Request, res: Response) => {
    const ownerId: string = req.user!.userId;

    const stores = await prisma.store.findMany({
      where: { ownerId },
      include: {
        ratings: {
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
    });

    const result = stores.map((s) => {
      const avg =
        s.ratings.length > 0
          ? Math.round(
              (s.ratings.reduce((a, r) => a + r.value, 0) / s.ratings.length) *
                10
            ) / 10
          : null;
      return {
        id: s.id,
        name: s.name,
        email: s.email,
        address: s.address,
        averageRating: avg,
        ratingCount: s.ratings.length,
        ratings: s.ratings.map((r) => ({
          id: r.id,
          value: r.value,
          user: r.user,
          createdAt: r.createdAt,
        })),
      };
    });

    res.json(result);
  }
);

export default router;
