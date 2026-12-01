import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { KasClient } from "@/components/KasClient";

export const instant = false;

export default async function KasPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const transactions = await prisma.cashTransaction.findMany({
    orderBy: { recordedAt: "desc" },
  });

  return (
    <KasClient
      transactions={transactions.map((t) => ({
        id: t.id,
        type: t.type,
        category: t.category,
        description: t.description,
        amount: t.amount,
        recordedAt: t.recordedAt.toISOString(),
      }))}
    />
  );
}
