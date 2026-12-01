import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { computeRemainingLoan } from "@/lib/format";
import { DashboardClient } from "@/components/DashboardClient";

export const instant = false;

export default async function DashboardPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [setting, members, loans, supplies, distributions, harvests] =
    await Promise.all([
      prisma.coopSetting.findUnique({ where: { id: "default" } }),
      prisma.member.findMany({ orderBy: { savingsBalance: "desc" } }),
      prisma.loan.findMany({ where: { status: "CICIL" } }),
      prisma.supplyItem.findMany({ orderBy: { stock: "asc" } }),
      prisma.supplyDistribution.findMany({
        orderBy: { takenAt: "desc" },
        take: 4,
        include: { member: true, supplyItem: true },
      }),
      prisma.harvestSale.findMany({
        orderBy: { soldAt: "desc" },
        take: 4,
        include: { member: true },
      }),
    ]);

  const allHarvests = await prisma.harvestSale.findMany();

  const totalLandHa = members.reduce((s, m) => s + m.landAreaHa, 0);
  const totalSavings = members.reduce((s, m) => s + m.savingsBalance, 0);
  const totalRemainingLoan = loans.reduce(
    (s, l) => s + computeRemainingLoan(l.amount, l.paidAmount),
    0
  );
  const totalHarvestKg = allHarvests.reduce((s, h) => s + h.weightKg, 0);
  const totalHarvestValue = allHarvests.reduce((s, h) => s + h.totalPaid, 0);

  return (
    <DashboardClient
      coopName={setting?.coopName ?? "Koptan Makmur Jaya"}
      village={setting?.village ?? "Desa Sukamaju, Kec. Subang"}
      memberCount={members.length}
      totalLandHa={totalLandHa}
      totalSavings={totalSavings}
      activeLoanCount={loans.length}
      totalRemainingLoan={totalRemainingLoan}
      totalHarvestKg={totalHarvestKg}
      totalHarvestValue={totalHarvestValue}
      savingsChart={members.slice(0, 6).map((m) => ({
        name: m.name.replace(/^(Pak|Ibu)\s+/i, "").split(" ")[0],
        simpanan: Number((m.savingsBalance / 1_000_000).toFixed(2)),
      }))}
      lowStockItems={supplies
        .filter((s) => s.stock <= s.minStock)
        .map((s) => ({
          id: s.id,
          name: s.name,
          stock: s.stock,
          minStock: s.minStock,
          unit: s.unit,
        }))}
      recentDistributions={distributions.map((d) => ({
        id: d.id,
        memberName: d.member.name,
        itemName: d.supplyItem.name,
        quantity: d.quantity,
        unit: d.supplyItem.unit,
        takenAt: d.takenAt.toISOString(),
      }))}
      recentHarvests={harvests.map((h) => ({
        id: h.id,
        memberName: h.member.name,
        cropName: h.cropName,
        weightKg: h.weightKg,
        totalPaid: h.totalPaid,
        soldAt: h.soldAt.toISOString(),
      }))}
    />
  );
}
