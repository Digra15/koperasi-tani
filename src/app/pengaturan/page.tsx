import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { PengaturanClient } from "@/components/PengaturanClient";

export const instant = false;

export default async function PengaturanPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const setting = await prisma.coopSetting.findUnique({
    where: { id: "default" },
  });

  return (
    <PengaturanClient
      initial={{
        coopName: setting?.coopName ?? "Koptan Makmur Jaya",
        village: setting?.village ?? "Desa Sukamaju, Kec. Subang",
        chairperson: setting?.chairperson ?? "H. Ahmad Fauzi",
      }}
    />
  );
}
