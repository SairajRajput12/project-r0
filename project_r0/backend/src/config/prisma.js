import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

await prisma.$queryRawUnsafe('PRAGMA journal_mode = WAL;');
await prisma.$queryRawUnsafe('PRAGMA busy_timeout = 15000;');
export default prisma;