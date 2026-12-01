"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { seedKoperasiData } from "@/lib/seed-data";
import {
  clearSessionCookie,
  getCurrentUser,
  hashPassword,
  setSessionCookie,
  verifyPassword,
  type SessionUser,
} from "@/lib/auth";

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/anggota");
  revalidatePath("/simpanan");
  revalidatePath("/pupuk");
  revalidatePath("/panen");
  revalidatePath("/kas");
  revalidatePath("/shu");
  revalidatePath("/pengaturan");
}

async function requireUser(
  allowedRoles?: ("PENGURUS" | "PETUGAS")[]
): Promise<{ user?: SessionUser; error?: string }> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Sesi berakhir. Silakan masuk kembali." };
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return { error: "Akses ditolak: hanya Pengurus Koperasi yang diizinkan." };
  }
  return { user };
}

export async function loginAction(data: { email: string; password: string }) {
  try {
    const email = data.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !verifyPassword(data.password, user.passwordHash)) {
      return { ok: false, error: "Email atau kata sandi salah." };
    }

    await setSessionCookie({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role === "PENGURUS" ? "PENGURUS" : "PETUGAS",
    });

    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal masuk ke sistem." };
  }
}

export async function registerAction(data: {
  name: string;
  email: string;
  password: string;
  role: "PENGURUS" | "PETUGAS";
}) {
  try {
    const email = data.email.trim().toLowerCase();
    const name = data.name.trim();
    if (!name || !email || data.password.length < 6) {
      return {
        ok: false,
        error: "Nama, email valid, dan kata sandi minimal 6 karakter wajib diisi.",
      };
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return { ok: false, error: "Email tersebut sudah terdaftar." };
    }

    // Pendaftaran publik selalu dibatasi ke peran PETUGAS untuk mencegah privilege escalation
    const role = "PETUGAS" as const;
    const created = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: hashPassword(data.password),
        role,
      },
    });

    await setSessionCookie({
      id: created.id,
      email: created.email,
      name: created.name,
      role,
    });

    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal mendaftarkan akun baru." };
  }
}

export async function logoutAction() {
  await clearSessionCookie();
  redirect("/login");
}

export async function createMember(data: {
  memberCode: string;
  name: string;
  village: string;
  phone: string;
  landAreaHa: number;
  mainCrop: string;
  initialSavings: number;
}) {
  const auth = await requireUser(["PENGURUS"]);
  if (auth.error) return { ok: false, error: auth.error };

  try {
    if (!data.memberCode.trim() || !data.name.trim()) {
      return { ok: false, error: "Nomor anggota dan nama petani wajib diisi." };
    }

    await prisma.member.create({
      data: {
        memberCode: data.memberCode.trim().toUpperCase(),
        name: data.name.trim(),
        village: data.village.trim() || "Dusun Krajan",
        phone: data.phone.trim() || "-",
        landAreaHa: Math.max(0.1, data.landAreaHa || 0.5),
        mainCrop: data.mainCrop.trim() || "Padi",
        savingsBalance: Math.max(0, Math.round(data.initialSavings || 0)),
        status: "AKTIF",
      },
    });

    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Nomor anggota sudah terdaftar." };
  }
}

export async function addMemberSavings(memberId: string, amount: number) {
  const auth = await requireUser(["PENGURUS"]);
  if (auth.error) return { ok: false, error: auth.error };

  try {
    if (amount <= 0) {
      return { ok: false, error: "Nominal setoran harus lebih dari 0." };
    }
    await prisma.member.update({
      where: { id: memberId },
      data: { savingsBalance: { increment: Math.round(amount) } },
    });
    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal mencatat setoran simpanan." };
  }
}

export async function createLoan(data: {
  memberId: string;
  amount: number;
  purpose: string;
  daysDue: number;
}) {
  const auth = await requireUser(["PENGURUS"]);
  if (auth.error) return { ok: false, error: auth.error };

  try {
    if (!data.memberId || data.amount <= 0 || !data.purpose.trim()) {
      return { ok: false, error: "Anggota, nominal, dan keperluan pinjaman wajib diisi." };
    }
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + (data.daysDue || 60));

    await prisma.loan.create({
      data: {
        memberId: data.memberId,
        amount: Math.round(data.amount),
        paidAmount: 0,
        purpose: data.purpose.trim(),
        dueDate,
        status: "CICIL",
      },
    });

    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal mencatat pinjaman baru." };
  }
}

export async function payLoanInstallment(loanId: string, payAmount: number) {
  const auth = await requireUser(["PENGURUS"]);
  if (auth.error) return { ok: false, error: auth.error };

  try {
    if (payAmount <= 0) {
      return { ok: false, error: "Nominal cicilan harus lebih dari 0." };
    }
    const loan = await prisma.loan.findUnique({ where: { id: loanId } });
    if (!loan) return { ok: false, error: "Data pinjaman tidak ditemukan." };

    const nextPaid = Math.min(loan.amount, loan.paidAmount + Math.round(payAmount));
    const status = nextPaid >= loan.amount ? "LUNAS" : "CICIL";

    await prisma.loan.update({
      where: { id: loanId },
      data: { paidAmount: nextPaid, status },
    });

    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal mencatat pembayaran cicilan." };
  }
}

export async function distributeSupply(data: {
  memberId: string;
  supplyItemId: string;
  quantity: number;
}) {
  const auth = await requireUser();
  if (auth.error) return { ok: false, error: auth.error };

  try {
    if (!data.memberId || !data.supplyItemId || data.quantity <= 0) {
      return { ok: false, error: "Pilih anggota, barang, dan jumlah yang valid." };
    }

    const item = await prisma.supplyItem.findUnique({
      where: { id: data.supplyItemId },
    });
    if (!item) return { ok: false, error: "Barang tidak ditemukan." };
    if (item.stock < data.quantity) {
      return {
        ok: false,
        error: `Stok ${item.name} tidak cukup (sisa ${item.stock} ${item.unit}).`,
      };
    }

    const totalPrice = item.pricePerUnit * data.quantity;

    await prisma.$transaction([
      prisma.supplyItem.update({
        where: { id: item.id },
        data: { stock: { decrement: data.quantity } },
      }),
      prisma.supplyDistribution.create({
        data: {
          memberId: data.memberId,
          supplyItemId: item.id,
          quantity: data.quantity,
          totalPrice,
        },
      }),
    ]);

    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal mencatat pengambilan pupuk/bibit." };
  }
}

export async function restockSupply(itemId: string, addQty: number) {
  const auth = await requireUser();
  if (auth.error) return { ok: false, error: auth.error };

  try {
    if (addQty <= 0) return { ok: false, error: "Jumlah tambah stok harus > 0." };
    await prisma.supplyItem.update({
      where: { id: itemId },
      data: { stock: { increment: Math.round(addQty) } },
    });
    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal menambah stok gudang." };
  }
}

export async function createHarvestSale(data: {
  memberId: string;
  cropName: string;
  weightKg: number;
  pricePerKg: number;
}) {
  const auth = await requireUser();
  if (auth.error) return { ok: false, error: auth.error };

  try {
    if (!data.memberId || !data.cropName.trim() || data.weightKg <= 0 || data.pricePerKg <= 0) {
      return { ok: false, error: "Semua kolom setoran panen wajib diisi dengan benar." };
    }

    const totalPaid = Math.round(data.weightKg * data.pricePerKg);

    await prisma.harvestSale.create({
      data: {
        memberId: data.memberId,
        cropName: data.cropName.trim(),
        weightKg: data.weightKg,
        pricePerKg: Math.round(data.pricePerKg),
        totalPaid,
      },
    });

    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal mencatat setoran hasil panen." };
  }
}

export async function createCashTransaction(data: {
  type: "MASUK" | "KELUAR";
  category: string;
  description: string;
  amount: number;
}) {
  const auth = await requireUser(["PENGURUS"]);
  if (auth.error) return { ok: false, error: auth.error };

  try {
    if (!data.description.trim() || data.amount <= 0) {
      return { ok: false, error: "Keterangan dan nominal transaksi wajib valid." };
    }

    await prisma.cashTransaction.create({
      data: {
        type: data.type === "KELUAR" ? "KELUAR" : "MASUK",
        category: data.category || "LAINNYA",
        description: data.description.trim(),
        amount: Math.round(data.amount),
      },
    });

    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal mencatat transaksi kas." };
  }
}

export async function updateCoopSettings(data: {
  coopName: string;
  village: string;
  chairperson: string;
}) {
  const auth = await requireUser(["PENGURUS"]);
  if (auth.error) return { ok: false, error: auth.error };

  try {
    if (!data.coopName.trim()) {
      return { ok: false, error: "Nama koperasi wajib diisi." };
    }

    await prisma.coopSetting.upsert({
      where: { id: "default" },
      update: {
        coopName: data.coopName.trim(),
        village: data.village.trim() || "Desa Sukamaju",
        chairperson: data.chairperson.trim() || "Ketua Koperasi",
      },
      create: {
        id: "default",
        coopName: data.coopName.trim(),
        village: data.village.trim() || "Desa Sukamaju",
        chairperson: data.chairperson.trim() || "Ketua Koperasi",
      },
    });

    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal menyimpan pengaturan koperasi." };
  }
}

export async function resetKoperasiDemo() {
  const auth = await requireUser(["PENGURUS"]);
  if (auth.error) return { ok: false, error: auth.error };

  try {
    await seedKoperasiData(prisma);
    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal mereset data demo." };
  }
}

interface BackupPayload {
  version?: number;
  data?: {
    coopSetting?: {
      id: string;
      coopName: string;
      village: string;
      chairperson: string;
    } | null;
    members?: Array<{
      id: string;
      memberCode: string;
      name: string;
      village: string;
      phone: string;
      landAreaHa: number;
      mainCrop: string;
      savingsBalance: number;
      status: string;
      createdAt: string;
    }>;
    loans?: Array<{
      id: string;
      memberId: string;
      amount: number;
      paidAmount: number;
      purpose: string;
      dueDate: string;
      status: string;
      createdAt: string;
    }>;
    supplyItems?: Array<{
      id: string;
      name: string;
      category: string;
      unit: string;
      stock: number;
      minStock: number;
      pricePerUnit: number;
    }>;
    supplyDistributions?: Array<{
      id: string;
      memberId: string;
      supplyItemId: string;
      quantity: number;
      totalPrice: number;
      takenAt: string;
    }>;
    harvestSales?: Array<{
      id: string;
      memberId: string;
      cropName: string;
      weightKg: number;
      pricePerKg: number;
      totalPaid: number;
      soldAt: string;
    }>;
    cashTransactions?: Array<{
      id: string;
      type: string;
      category: string;
      description: string;
      amount: number;
      recordedAt: string;
    }>;
  };
}

export async function importDatabaseBackup(rawJson: string) {
  const auth = await requireUser(["PENGURUS"]);
  if (auth.error) return { ok: false, error: auth.error };

  try {
    if (rawJson.length > 5_000_000) {
      return {
        ok: false,
        error: "Ukuran file backup melebihi batas maksimal 5 MB.",
      };
    }

    const parsed = JSON.parse(rawJson) as BackupPayload;
    if (!parsed?.data || !Array.isArray(parsed.data.members)) {
      return {
        ok: false,
        error: "Format file backup tidak valid. Pastikan file berasal dari fitur Unduh Backup Koptan.",
      };
    }

    const d = parsed.data;

    await prisma.$transaction(async (tx) => {
      await tx.cashTransaction.deleteMany();
      await tx.harvestSale.deleteMany();
      await tx.supplyDistribution.deleteMany();
      await tx.loan.deleteMany();
      await tx.supplyItem.deleteMany();
      await tx.member.deleteMany();

      if (d.coopSetting) {
        await tx.coopSetting.upsert({
          where: { id: "default" },
          update: {
            coopName: d.coopSetting.coopName,
            village: d.coopSetting.village,
            chairperson: d.coopSetting.chairperson,
          },
          create: {
            id: "default",
            coopName: d.coopSetting.coopName,
            village: d.coopSetting.village,
            chairperson: d.coopSetting.chairperson,
          },
        });
      }

      if (d.members?.length) {
        await tx.member.createMany({
          data: d.members.map((m) => ({
            id: m.id,
            memberCode: m.memberCode,
            name: m.name,
            village: m.village,
            phone: m.phone,
            landAreaHa: m.landAreaHa,
            mainCrop: m.mainCrop,
            savingsBalance: m.savingsBalance,
            status: m.status,
            createdAt: new Date(m.createdAt),
          })),
        });
      }

      if (d.loans?.length) {
        await tx.loan.createMany({
          data: d.loans.map((l) => ({
            id: l.id,
            memberId: l.memberId,
            amount: l.amount,
            paidAmount: l.paidAmount,
            purpose: l.purpose,
            dueDate: new Date(l.dueDate),
            status: l.status,
            createdAt: new Date(l.createdAt),
          })),
        });
      }

      if (d.supplyItems?.length) {
        await tx.supplyItem.createMany({
          data: d.supplyItems.map((s) => ({
            id: s.id,
            name: s.name,
            category: s.category,
            unit: s.unit,
            stock: s.stock,
            minStock: s.minStock,
            pricePerUnit: s.pricePerUnit,
          })),
        });
      }

      if (d.supplyDistributions?.length) {
        await tx.supplyDistribution.createMany({
          data: d.supplyDistributions.map((sd) => ({
            id: sd.id,
            memberId: sd.memberId,
            supplyItemId: sd.supplyItemId,
            quantity: sd.quantity,
            totalPrice: sd.totalPrice,
            takenAt: new Date(sd.takenAt),
          })),
        });
      }

      if (d.harvestSales?.length) {
        await tx.harvestSale.createMany({
          data: d.harvestSales.map((h) => ({
            id: h.id,
            memberId: h.memberId,
            cropName: h.cropName,
            weightKg: h.weightKg,
            pricePerKg: h.pricePerKg,
            totalPaid: h.totalPaid,
            soldAt: new Date(h.soldAt),
          })),
        });
      }

      if (d.cashTransactions?.length) {
        await tx.cashTransaction.createMany({
          data: d.cashTransactions.map((c) => ({
            id: c.id,
            type: c.type,
            category: c.category,
            description: c.description,
            amount: c.amount,
            recordedAt: new Date(c.recordedAt),
          })),
        });
      }
    });

    revalidateAll();
    return {
      ok: true,
      count: d.members?.length ?? 0,
    };
  } catch {
    return {
      ok: false,
      error: "Gagal membaca atau mengimpor file backup JSON.",
    };
  }
}

export async function updateMember(
  id: string,
  data: {
    name: string;
    village: string;
    phone: string;
    landAreaHa: number;
    mainCrop: string;
    status: string;
  }
) {
  const auth = await requireUser(["PENGURUS"]);
  if (auth.error) return { ok: false, error: auth.error };

  try {
    if (!data.name.trim()) {
      return { ok: false, error: "Nama petani wajib diisi." };
    }
    await prisma.member.update({
      where: { id },
      data: {
        name: data.name.trim(),
        village: data.village.trim() || "Dusun Krajan",
        phone: data.phone.trim() || "-",
        landAreaHa: Math.max(0.1, data.landAreaHa || 0.5),
        mainCrop: data.mainCrop.trim() || "Padi",
        status: data.status === "NONAKTIF" ? "NONAKTIF" : "AKTIF",
      },
    });
    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal memperbarui data anggota." };
  }
}

export async function deleteMember(id: string) {
  const auth = await requireUser(["PENGURUS"]);
  if (auth.error) return { ok: false, error: auth.error };

  try {
    await prisma.member.delete({ where: { id } });
    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal menghapus anggota." };
  }
}

export async function deleteLoan(id: string) {
  const auth = await requireUser(["PENGURUS"]);
  if (auth.error) return { ok: false, error: auth.error };

  try {
    await prisma.loan.delete({ where: { id } });
    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal menghapus data pinjaman." };
  }
}

export async function deleteHarvestSale(id: string) {
  const auth = await requireUser(["PENGURUS"]);
  if (auth.error) return { ok: false, error: auth.error };

  try {
    await prisma.harvestSale.delete({ where: { id } });
    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal menghapus catatan panen." };
  }
}

export async function deleteCashTransaction(id: string) {
  const auth = await requireUser(["PENGURUS"]);
  if (auth.error) return { ok: false, error: auth.error };

  try {
    await prisma.cashTransaction.delete({ where: { id } });
    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal menghapus transaksi kas." };
  }
}
