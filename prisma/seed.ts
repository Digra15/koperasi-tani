import { PrismaClient } from "@prisma/client";
import { seedKoperasiData } from "../src/lib/seed-data";

const prisma = new PrismaClient();

seedKoperasiData(prisma)
  .then(() => {
    console.log("Data awal Koperasi Tani berhasil dibuat!");
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
