import type { PrismaClient } from "@prisma/client";
import { hashPassword } from "./auth";

function daysFromNow(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

export async function seedKoperasiData(prisma: PrismaClient) {
  await prisma.cashTransaction.deleteMany();
  await prisma.harvestSale.deleteMany();
  await prisma.supplyDistribution.deleteMany();
  await prisma.loan.deleteMany();
  await prisma.supplyItem.deleteMany();
  await prisma.member.deleteMany();

  // Pastikan 2 akun demo tersedia
  await prisma.user.upsert({
    where: { email: "pengurus@koptan.id" },
    update: {},
    create: {
      email: "pengurus@koptan.id",
      name: "H. Ahmad Fauzi",
      passwordHash: hashPassword("koptan123"),
      role: "PENGURUS",
    },
  });

  await prisma.user.upsert({
    where: { email: "gudang@koptan.id" },
    update: {},
    create: {
      email: "gudang@koptan.id",
      name: "Kang Dedi (Gudang)",
      passwordHash: hashPassword("koptan123"),
      role: "PETUGAS",
    },
  });

  await prisma.coopSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      coopName: "Koptan Makmur Jaya",
      village: "Desa Sukamaju, Kec. Subang",
      chairperson: "H. Ahmad Fauzi",
    },
  });

  // 1. Anggota Petani
  const m1 = await prisma.member.create({
    data: {
      memberCode: "KT-001",
      name: "Pak Budi Santoso",
      village: "Dusun Krajan",
      phone: "0812-3456-7801",
      landAreaHa: 1.5,
      mainCrop: "Padi",
      savingsBalance: 3500000,
      status: "AKTIF",
    },
  });

  const m2 = await prisma.member.create({
    data: {
      memberCode: "KT-002",
      name: "Ibu Siti Aminah",
      village: "Dusun Mekar",
      phone: "0813-9876-5402",
      landAreaHa: 1.2,
      mainCrop: "Cabai Merah",
      savingsBalance: 4250000,
      status: "AKTIF",
    },
  });

  const m3 = await prisma.member.create({
    data: {
      memberCode: "KT-003",
      name: "Pak Hendra Wijaya",
      village: "Dusun Sawah Baru",
      phone: "0852-1122-3303",
      landAreaHa: 2.0,
      mainCrop: "Jagung",
      savingsBalance: 2800000,
      status: "AKTIF",
    },
  });

  const m4 = await prisma.member.create({
    data: {
      memberCode: "KT-004",
      name: "Pak Slamet Riyadi",
      village: "Dusun Krajan",
      phone: "0815-4455-6604",
      landAreaHa: 0.8,
      mainCrop: "Padi",
      savingsBalance: 1950000,
      status: "AKTIF",
    },
  });

  const m5 = await prisma.member.create({
    data: {
      memberCode: "KT-005",
      name: "Ibu Ratna Dewi",
      village: "Dusun Harapan",
      phone: "0878-7788-9905",
      landAreaHa: 1.0,
      mainCrop: "Bawang Merah",
      savingsBalance: 5100000,
      status: "AKTIF",
    },
  });

  // 2. Pinjaman Modal Tanam
  await prisma.loan.createMany({
    data: [
      {
        memberId: m1.id,
        amount: 5000000,
        paidAmount: 2000000,
        purpose: "Modal Tanam Padi Musim Hujan",
        dueDate: daysFromNow(45),
        status: "CICIL",
      },
      {
        memberId: m2.id,
        amount: 4000000,
        paidAmount: 4000000,
        purpose: "Pembelian Mulsa & Bibit Cabai",
        dueDate: daysFromNow(-10),
        status: "LUNAS",
      },
      {
        memberId: m3.id,
        amount: 6000000,
        paidAmount: 1500000,
        purpose: "Sewa Traktor & Pupuk Jagung",
        dueDate: daysFromNow(30),
        status: "CICIL",
      },
    ],
  });

  // 3. Stok Pupuk & Bibit Koperasi
  const urea = await prisma.supplyItem.create({
    data: {
      name: "Pupuk Urea Subsidi (50 kg)",
      category: "PUPUK",
      unit: "sak",
      stock: 42,
      minStock: 20,
      pricePerUnit: 112500,
    },
  });

  const npk = await prisma.supplyItem.create({
    data: {
      name: "Pupuk NPK Phonska (50 kg)",
      category: "PUPUK",
      unit: "sak",
      stock: 12,
      minStock: 15, // Stok menipis untuk alert
      pricePerUnit: 115000,
    },
  });

  const bibitPadi = await prisma.supplyItem.create({
    data: {
      name: "Bibit Padi Inpari 32",
      category: "BIBIT",
      unit: "kg",
      stock: 180,
      minStock: 50,
      pricePerUnit: 14000,
    },
  });

  await prisma.supplyItem.create({
    data: {
      name: "Bibit Jagung Hibrida Bisi-18",
      category: "BIBIT",
      unit: "kg",
      stock: 18,
      minStock: 25, // Stok menipis
      pricePerUnit: 85000,
    },
  });

  const obatHama = await prisma.supplyItem.create({
    data: {
      name: "Obat Pembasmi Wereng (500ml)",
      category: "OBAT",
      unit: "botol",
      stock: 28,
      minStock: 10,
      pricePerUnit: 65000,
    },
  });

  // 4. Riwayat Penyaluran Pupuk/Bibit ke Anggota
  await prisma.supplyDistribution.createMany({
    data: [
      {
        memberId: m1.id,
        supplyItemId: urea.id,
        quantity: 6,
        totalPrice: 675000,
        takenAt: daysFromNow(-6),
      },
      {
        memberId: m4.id,
        supplyItemId: bibitPadi.id,
        quantity: 25,
        totalPrice: 350000,
        takenAt: daysFromNow(-4),
      },
      {
        memberId: m3.id,
        supplyItemId: npk.id,
        quantity: 5,
        totalPrice: 575000,
        takenAt: daysFromNow(-2),
      },
      {
        memberId: m2.id,
        supplyItemId: obatHama.id,
        quantity: 3,
        totalPrice: 195000,
        takenAt: daysFromNow(-1),
      },
    ],
  });

  // 5. Penjualan Hasil Panen Anggota ke Koperasi
  await prisma.harvestSale.createMany({
    data: [
      {
        memberId: m1.id,
        cropName: "Gabah Kering Panen",
        weightKg: 3200,
        pricePerKg: 6200,
        totalPaid: 19840000,
        soldAt: daysFromNow(-8),
      },
      {
        memberId: m2.id,
        cropName: "Cabai Merah Keriting",
        weightKg: 640,
        pricePerKg: 32000,
        totalPaid: 20480000,
        soldAt: daysFromNow(-5),
      },
      {
        memberId: m3.id,
        cropName: "Jagung Pipil Kering",
        weightKg: 2800,
        pricePerKg: 5100,
        totalPaid: 14280000,
        soldAt: daysFromNow(-3),
      },
      {
        memberId: m5.id,
        cropName: "Bawang Merah",
        weightKg: 950,
        pricePerKg: 26000,
        totalPaid: 24700000,
        soldAt: daysFromNow(-1),
      },
    ],
  });

  // 6. Buku Kas Koperasi
  await prisma.cashTransaction.createMany({
    data: [
      {
        type: "MASUK",
        category: "BANTUAN",
        description: "Modal Awal & Bantuan Dana Desa",
        amount: 25000000,
        recordedAt: daysFromNow(-20),
      },
      {
        type: "MASUK",
        category: "PENJUALAN",
        description: "Penjualan Gabah Kolektif ke Mitra Beras",
        amount: 22400000,
        recordedAt: daysFromNow(-6),
      },
      {
        type: "KELUAR",
        category: "OPERASIONAL",
        description: "Biaya Listrik, Timbangan & Kebersihan Gudang",
        amount: 850000,
        recordedAt: daysFromNow(-4),
      },
      {
        type: "KELUAR",
        category: "OPERASIONAL",
        description: "Sewa Truk Angkut Hasil Panen Anggota",
        amount: 1400000,
        recordedAt: daysFromNow(-2),
      },
    ],
  });
}
