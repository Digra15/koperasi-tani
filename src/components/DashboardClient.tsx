"use client";

import Link from "next/link";
import {
  Users,
  Wallet,
  HandCoins,
  Wheat,
  AlertTriangle,
  ArrowRight,
  PackageOpen,
  Sprout,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { useCoopRole } from "./RoleContext";
import { formatRupiah, formatTanggal } from "@/lib/format";

export interface DashboardProps {
  coopName: string;
  village: string;
  memberCount: number;
  totalLandHa: number;
  totalSavings: number;
  activeLoanCount: number;
  totalRemainingLoan: number;
  totalHarvestKg: number;
  totalHarvestValue: number;
  savingsChart: { name: string; simpanan: number }[];
  lowStockItems: {
    id: string;
    name: string;
    stock: number;
    minStock: number;
    unit: string;
  }[];
  recentDistributions: {
    id: string;
    memberName: string;
    itemName: string;
    quantity: number;
    unit: string;
    takenAt: string;
  }[];
  recentHarvests: {
    id: string;
    memberName: string;
    cropName: string;
    weightKg: number;
    totalPaid: number;
    soldAt: string;
  }[];
}

export function DashboardClient(props: DashboardProps) {
  const { user, role } = useCoopRole();

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="animate-enter relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#14532D] via-[#15803D] to-[#166534] p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 right-16 h-40 w-40 rounded-full bg-emerald-300/15 blur-2xl" />

        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-emerald-100 backdrop-blur-xs">
              <Sprout className="h-3.5 w-3.5 text-emerald-200" />
              <span>{props.village}</span>
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Halo, {user.name}
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-emerald-100/90">
              {role === "PENGURUS"
                ? `Ringkasan operasional ${props.coopName}: pantau anggota, simpan pinjam, stok pupuk, dan hasil panen hari ini.`
                : `Fokus gudang ${props.coopName}: catat pengambilan pupuk subsidi dan setoran panen anggota.`}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/pupuk"
              className="rounded-xl bg-white/15 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white/25 sm:text-sm"
            >
              + Catat Ambil Pupuk
            </Link>
            <Link
              href="/panen"
              className="rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#14532D] shadow-sm transition hover:bg-emerald-50 sm:text-sm"
            >
              + Catat Setor Panen
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="animate-enter delay-1 card-interactive rounded-2xl border border-[#E2E8E1] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5C6B61]">
              Anggota Petani
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#15803D]">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tabular-nums text-[#111C15]">
            {props.memberCount} Orang
          </p>
          <p className="mt-1 text-xs text-[#5C6B61]">
            Total garapan {props.totalLandHa.toFixed(1)} Hektar
          </p>
        </div>

        <div className="animate-enter delay-1 card-interactive rounded-2xl border border-[#E2E8E1] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5C6B61]">
              Total Simpanan Anggota
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tabular-nums text-[#111C15]">
            {formatRupiah(props.totalSavings)}
          </p>
          <p className="mt-1 text-xs font-medium text-[#15803D]">
            Kas simpanan terkumpul
          </p>
        </div>

        <div className="animate-enter delay-2 card-interactive rounded-2xl border border-[#E2E8E1] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5C6B61]">
              Sisa Pinjaman Modal
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <HandCoins className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tabular-nums text-[#111C15]">
            {formatRupiah(props.totalRemainingLoan)}
          </p>
          <p className="mt-1 text-xs text-[#5C6B61]">
            Dari {props.activeLoanCount} anggota yang sedang mencicil
          </p>
        </div>

        <div className="animate-enter delay-2 card-interactive rounded-2xl border border-[#E2E8E1] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5C6B61]">
              Hasil Panen Disetor
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-[#15803D]">
              <Wheat className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tabular-nums text-[#111C15]">
            {props.totalHarvestKg.toLocaleString("id-ID")} kg
          </p>
          <p className="mt-1 text-xs tabular-nums text-[#5C6B61]">
            Senilai {formatRupiah(props.totalHarvestValue)}
          </p>
        </div>
      </div>

      {/* Chart + Low Stock */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="animate-enter delay-2 rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-[0_1px_3px_rgba(17,28,21,0.03)] lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#111C15]">
                Simpanan Anggota Koperasi
              </h2>
              <p className="text-xs text-[#5C6B61]">
                Perbandingan saldo simpanan per anggota (dalam jutaan Rp)
              </p>
            </div>
            <Link
              href="/simpanan"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#F0FDF4] px-2.5 py-1.5 text-xs font-semibold text-[#15803D] transition hover:bg-[#DCFCE7]"
            >
              Kelola <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={props.savingsChart}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E8EDE7"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: "#5C6B61" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#5C6B61" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}jt`}
                />
                <Tooltip
                  formatter={(value) => [`Rp ${value} jt`, "Simpanan"]}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #E2E8E1",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="simpanan"
                  fill="#15803D"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="animate-enter delay-3 rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-[0_1px_3px_rgba(17,28,21,0.03)] lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#111C15]">
                Stok Pupuk &amp; Bibit Menipis
              </h2>
              <p className="text-xs text-[#5C6B61]">
                Segera ajukan tambah stok sebelum musim tanam
              </p>
            </div>
            <Link
              href="/pupuk"
              className="text-xs font-semibold text-[#15803D] hover:underline"
            >
              Lihat Gudang
            </Link>
          </div>

          {props.lowStockItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#DCE4DB] py-10 text-center">
              <PackageOpen className="h-8 w-8 text-[#15803D]" />
              <p className="mt-2 text-sm font-medium text-[#111C15]">
                Stok gudang aman
              </p>
              <p className="text-xs text-[#5C6B61]">
                Semua pupuk dan bibit masih mencukupi.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {props.lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/75 p-3.5 transition hover:bg-amber-50"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <div>
                      <p className="text-sm font-semibold text-[#111C15]">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs tabular-nums text-amber-800">
                        Sisa {item.stock} {item.unit} (minimal {item.minStock}{" "}
                        {item.unit})
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/pupuk"
                    className="shrink-0 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-amber-800 shadow-xs transition hover:bg-amber-100"
                  >
                    Tambah
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom: Recent Distributions & Harvests */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="animate-enter delay-3 rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-[0_1px_3px_rgba(17,28,21,0.03)]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#111C15]">
              Pengambilan Pupuk &amp; Bibit Terbaru
            </h2>
            <Link
              href="/pupuk"
              className="text-xs font-semibold text-[#15803D] hover:underline"
            >
              Semua Catatan
            </Link>
          </div>
          <div className="divide-y divide-[#EEF2ED]">
            {props.recentDistributions.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#111C15]">
                    {d.memberName}
                  </p>
                  <p className="truncate text-xs text-[#5C6B61]">
                    {d.itemName} &middot; {formatTanggal(d.takenAt)}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[#EAF2EC] px-2.5 py-1 text-xs font-semibold tabular-nums text-[#15803D]">
                  {d.quantity} {d.unit}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="animate-enter delay-3 rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-[0_1px_3px_rgba(17,28,21,0.03)]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#111C15]">
              Setoran Panen Anggota Terbaru
            </h2>
            <Link
              href="/panen"
              className="text-xs font-semibold text-[#15803D] hover:underline"
            >
              Semua Setoran
            </Link>
          </div>
          <div className="divide-y divide-[#EEF2ED]">
            {props.recentHarvests.map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#111C15]">
                    {h.memberName}
                  </p>
                  <p className="truncate text-xs text-[#5C6B61]">
                    {h.cropName} ({h.weightKg.toLocaleString("id-ID")} kg) &middot;{" "}
                    {formatTanggal(h.soldAt)}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-semibold tabular-nums text-[#15803D]">
                  {formatRupiah(h.totalPaid)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
