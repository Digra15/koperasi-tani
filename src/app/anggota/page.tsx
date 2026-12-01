import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { AnggotaClient } from "@/components/AnggotaClient";

export const instant = false;

export default async function AnggotaPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const members = await prisma.member.findMany({
    orderBy: { memberCode: "asc" },
  });

  return (
    <AnggotaClient
      members={members.map((m) => ({
        id: m.id,
        memberCode: m.memberCode,
        name: m.name,
        village: m.village,
        phone: m.phone,
        landAreaHa: m.landAreaHa,
        mainCrop: m.mainCrop,
        savingsBalance: m.savingsBalance,
        status: m.status,
      }))}
    />
  );
}
