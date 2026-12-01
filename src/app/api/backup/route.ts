import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }
  if (user.role !== "PENGURUS") {
    return NextResponse.json(
      { error: "Hanya Pengurus Koperasi yang dapat mengunduh backup." },
      { status: 403 }
    );
  }

  const [
    coopSetting,
    members,
    loans,
    supplyItems,
    supplyDistributions,
    harvestSales,
    cashTransactions,
  ] = await Promise.all([
    prisma.coopSetting.findUnique({ where: { id: "default" } }),
    prisma.member.findMany(),
    prisma.loan.findMany(),
    prisma.supplyItem.findMany(),
    prisma.supplyDistribution.findMany(),
    prisma.harvestSale.findMany(),
    prisma.cashTransaction.findMany(),
  ]);

  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    exportedBy: user.email,
    data: {
      coopSetting,
      members,
      loans,
      supplyItems,
      supplyDistributions,
      harvestSales,
      cashTransactions,
    },
  };

  const dateTag = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="koptan-backup-${dateTag}.json"`,
    },
  });
}
