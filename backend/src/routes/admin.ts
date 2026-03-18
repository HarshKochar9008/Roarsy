import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { createUserSchema, createStoreSchema } from "../lib/validation.js";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

function qs(val: unknown): string | undefined {
  return typeof val === "string" ? val : undefined;
}

// Dashboard stats
router.get("/dashboard", async (_req: Request, res: Response) => {
  const [totalUsers, totalStores, totalRatings] = await Promise.all([
    prisma.user.count(),
    prisma.store.count(),
    prisma.rating.count(),
  ]);
  res.json({ totalUsers, totalStores, totalRatings });
});

// List users with filter & sort
router.get("/users", async (req: Request, res: Response) => {
  const { name, email, address, role, sortBy, order } = req.query;

  const where: any = {};
  if (qs(name)) where.name = { contains: qs(name), mode: "insensitive" };
  if (qs(email)) where.email = { contains: qs(email), mode: "insensitive" };
  if (qs(address)) where.address = { contains: qs(address), mode: "insensitive" };
  if (qs(role)) where.role = qs(role);

  const orderBy: any = {};
  const sb = qs(sortBy);
  if (sb) {
    orderBy[sb] = order === "desc" ? "desc" : "asc";
  } else {
    orderBy.createdAt = "desc";
  }

  const users = await prisma.user.findMany({
    where,
    orderBy,
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      role: true,
    },
  });

  res.json(users);
});

// Get single user details
router.get("/users/:id", async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      storesOwned: {
        include: {
          ratings: { select: { value: true } },
        },
      },
    },
  });

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  let rating: number | null = null;
  if (user.role === "STORE_OWNER" && (user as any).storesOwned?.length > 0) {
    const allRatings: number[] = (user as any).storesOwned.flatMap((s: any) =>
      s.ratings.map((r: any) => r.value)
    );
    rating =
      allRatings.length > 0
        ? Math.round(
            (allRatings.reduce((a: number, b: number) => a + b, 0) / allRatings.length) * 10
          ) / 10
        : null;
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    address: user.address,
    role: user.role,
    rating,
  });
});

// Create user (admin or normal or store owner)
router.post("/users", async (req: Request, res: Response) => {
  const parsed = createUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const { name, email, address, password, role } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    res.status(409).json({ error: "Email already registered" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, address, passwordHash, role: role ?? "USER" },
    select: { id: true, name: true, email: true, address: true, role: true },
  });

  res.status(201).json(user);
});

// List stores with filters
router.get("/stores", async (req: Request, res: Response) => {
  const { name, email, address, sortBy, order } = req.query;

  const where: any = {};
  if (qs(name)) where.name = { contains: qs(name), mode: "insensitive" };
  if (qs(email)) where.email = { contains: qs(email), mode: "insensitive" };
  if (qs(address)) where.address = { contains: qs(address), mode: "insensitive" };

  const sb = qs(sortBy);
  const orderBy: any = {};
  if (sb && sb !== "rating") {
    orderBy[sb] = order === "desc" ? "desc" : "asc";
  } else if (!sb) {
    orderBy.createdAt = "desc";
  }

  const stores = await prisma.store.findMany({
    where,
    orderBy,
    include: { ratings: { select: { value: true } } },
  });

  const result = stores.map((s) => {
    const avg =
      s.ratings.length > 0
        ? Math.round(
            (s.ratings.reduce((a, r) => a + r.value, 0) / s.ratings.length) *
              10
          ) / 10
        : null;
    return { id: s.id, name: s.name, email: s.email, address: s.address, rating: avg };
  });

  if (sb === "rating") {
    result.sort((a, b) => {
      const av = a.rating ?? 0;
      const bv = b.rating ?? 0;
      return order === "desc" ? bv - av : av - bv;
    });
  }

  res.json(result);
});

// Create store
router.post("/stores", async (req: Request, res: Response) => {
  const parsed = createStoreSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const { name, email, address, ownerId } = parsed.data;

  const existing = await prisma.store.findUnique({ where: { email } });
  if (existing) {
    res.status(409).json({ error: "Store email already in use" });
    return;
  }

  const store = await prisma.store.create({
    data: { name, email, address, ownerId },
  });

  res.status(201).json(store);
});

export default router;
