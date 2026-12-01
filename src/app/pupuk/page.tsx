import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { PupukClient } from "@/components/PupukClient";

export const instant = false;

export default async function PupukPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [supplies, distributions, members] = await Promise.all([
    prisma.supplyItem.findMany({ orderBy: [{ category: "asc" }, { name: "asc" }] }),
    prisma.supplyDistribution.findMany({
      orderBy: { takenAt: "desc" },
      include: { member: true, supplyItem: true },
    }),
    prisma.member.findMany({ orderBy: { memberCode: "asc" } }),
  ]);

  return (
    <PupukClient
      supplies={supplies}
      distributions={distributions.map((d) => ({
        id: d.id,
        memberName: d.member.name,
        itemName: d.supplyItem.name,
        unit: d.supplyItem.unit,
        quantity: d.quantity,
        totalPaid: d.totalPrice,
        totalPrice: d.totalPrice,
        takenAt: d.takenAt.toISOString(),
      }))}
      members={members.map((m) => ({
        id: m.id,
        label: `${m.memberCode} — ${m.name}`,
      }))}
    />
  );
}
