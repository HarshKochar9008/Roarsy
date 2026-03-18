import bcrypt from "bcryptjs";
import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = "admin@roarsy.local";
  const ownerEmail = "owner@roarsy.local";
  const userEmail = "user@roarsy.local";

  const passwordHash = await bcrypt.hash("Admin@123!", 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "System Administrator Account",
      email: adminEmail,
      address: "HQ Address",
      passwordHash,
      role: "ADMIN",
    },
  });

  const owner = await prisma.user.upsert({
    where: { email: ownerEmail },
    update: {},
    create: {
      name: "Default Store Owner Account",
      email: ownerEmail,
      address: "Owner Address",
      passwordHash,
      role: "STORE_OWNER",
    },
  });

  await prisma.user.upsert({
    where: { email: userEmail },
    update: {},
    create: {
      name: "Default Normal User Account",
      email: userEmail,
      address: "User Address",
      passwordHash,
      role: "USER",
    },
  });

  await prisma.store.upsert({
    where: { email: "store1@roarsy.local" },
    update: {},
    create: {
      name: "Roarsy Demo Store One",
      email: "store1@roarsy.local",
      address: "123 Demo Street",
      ownerId: owner.id,
    },
  });

  await prisma.store.upsert({
    where: { email: "store2@roarsy.local" },
    update: {},
    create: {
      name: "Roarsy Demo Store Two",
      email: "store2@roarsy.local",
      address: "456 Example Ave",
      ownerId: owner.id,
    },
  });

  console.log("Seeded:", { admin: admin.email, owner: owner.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

