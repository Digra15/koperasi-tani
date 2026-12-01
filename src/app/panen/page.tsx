import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { PanenClient } from "@/components/PanenClient";

export const instant = false;

export default async function PanenPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [harvests, members] = await Promise.all([
    prisma.harvestSale.findMany({
      orderBy: { soldAt: "desc" },
      include: { member: true },
    }),
    prisma.member.findMany({ orderBy: { memberCode: "asc" } }),
  ]);

  return (
    <PanenClient
      harvests={harvests.map((h) => ({
        id: h.id,
        memberName: h.member.name,
        cropName: h.cropName,
        weightKg: h.weightKg,
        pricePerKg: h.pricePerKg,
        totalPaid: h.totalPaid,
        soldAt: h.soldAt.toISOString(),
      }))}
      members={members.map((m) => ({
        id: m.id,
        label: `${m.memberCode} — ${m.name}`,
      }))}
    />
  );
}
