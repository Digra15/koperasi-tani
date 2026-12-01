import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ShuClient } from "@/components/ShuClient";

export const instant = false;

export default async function ShuPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const members = await prisma.member.findMany({
    where: { status: "AKTIF" },
    orderBy: { memberCode: "asc" },
    include: {
      harvestSales: true,
      distributions: true,
    },
  });

  const data = members.map((m) => {
    const harvestTotal = m.harvestSales.reduce((s, h) => s + h.totalPaid, 0);
    const supplyTotal = m.distributions.reduce((s, d) => s + d.totalPrice, 0);
    return {
      id: m.id,
      memberCode: m.memberCode,
      name: m.name,
      savingsBalance: m.savingsBalance,
      transactionVolume: harvestTotal + supplyTotal,
    };
  });

  return <ShuClient members={data} />;
}
