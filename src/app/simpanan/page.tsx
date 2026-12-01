import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { SimpananClient } from "@/components/SimpananClient";

export const instant = false;

export default async function SimpananPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [members, loans] = await Promise.all([
    prisma.member.findMany({ orderBy: { memberCode: "asc" } }),
    prisma.loan.findMany({
      orderBy: [{ status: "asc" }, { dueDate: "asc" }],
      include: { member: true },
    }),
  ]);

  return (
    <SimpananClient
      members={members.map((m) => ({
        id: m.id,
        memberCode: m.memberCode,
        name: m.name,
        savingsBalance: m.savingsBalance,
      }))}
      loans={loans.map((l) => ({
        id: l.id,
        memberName: l.member.name,
        memberCode: l.member.memberCode,
        amount: l.amount,
        paidAmount: l.paidAmount,
        purpose: l.purpose,
        dueDate: l.dueDate.toISOString(),
        status: l.status,
      }))}
    />
  );
}
