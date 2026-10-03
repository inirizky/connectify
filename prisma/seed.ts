import { randomUUID } from "crypto";
import { hashPassword } from "better-auth/crypto";
import { PrismaClient } from "@prisma/client";

type Role = "mahasiswa" | "dosen" | "tamu" | "admin";

const prisma = new PrismaClient();

const PASSWORD = process.env.SEED_PASSWORD ?? "Password123!";

type SeedUser = { name: string; username: string; role: Role };

const USERS: SeedUser[] = [
  { name: "Administrator", username: "admin", role: "admin" },
  { name: "Budi Santoso", username: "2210512001", role: "mahasiswa" },
  { name: "Siti Aminah", username: "2210512002", role: "mahasiswa" },
  { name: "Dr. Rina Wijaya", username: "198701012015041001", role: "dosen" },
  { name: "Tamu Satu", username: "TAMU-001", role: "tamu" },
  { name: "Tamu Dua", username: "TAMU-002", role: "tamu" },
];

async function ensureUser({ name, username, role }: SeedUser) {
  const email = `${username}@connectify.local`;
  let user = await prisma.user.findFirst({ where: { OR: [{ username }, { email }] } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        id: randomUUID(),
        name,
        username,
        email,
        emailVerified: false,
        role,
      },
    });
  }

  const password = await hashPassword(PASSWORD);
  const existingAccount = await prisma.account.findFirst({
    where: { userId: user.id, providerId: "credential" },
  });
  if (existingAccount) {
    await prisma.account.update({
      where: { id: existingAccount.id },
      data: { password },
    });
  } else {
    await prisma.account.create({
      data: {
        id: randomUUID(),
        accountId: user.id,
        providerId: "credential",
        userId: user.id,
        password,
      },
    });
  }
  return user;
}

async function main() {
  console.log("Seeding Connectify…");
  for (const u of USERS) {
    await ensureUser(u);
    console.log(`  ✓ ${u.role.padEnd(9)} ${u.username}`);
  }

  await prisma.setting.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, sessionDurationHours: 168, guestMaxSessions: 3 },
  });
  console.log("  ✓ setting singleton (168 jam, maks 3 session tamu)");

  console.log(`\nSemua user memakai password: ${PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
