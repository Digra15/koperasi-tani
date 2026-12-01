"use client";

import { useState, useTransition } from "react";
import { Plus, PackagePlus, Printer, X } from "lucide-react";
import { PrintHeader, PrintSignature } from "./PrintReport";
import {
  formatRupiah,
  formatTanggal,
  matchesDateRange,
  SUPPLY_CATEGORY_LABELS,
} from "@/lib/format";
import { distributeSupply, restockSupply } from "@/app/actions";

export interface SupplyRow {
  id: string;
  name: string;
  category: string;
  unit: string;
  stock: number;
  minStock: number;
  pricePerUnit: number;
}

export interface DistributionRow {
  id: string;
  memberName: string;
  itemName: string;
  unit: string;
  quantity: number;
  totalPrice: number;
  takenAt: string;
}

export function PupukClient({
  supplies,
  distributions,
  members,
}: {
  supplies: SupplyRow[];
  distributions: DistributionRow[];
  members: { id: string; label: string }[];
}) {
  const [showForm, setShowForm] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [memberId, setMemberId] = useState(members[0]?.id ?? "");
  const [supplyItemId, setSupplyItemId] = useState(supplies[0]?.id ?? "");
  const [quantity, setQuantity] = useState("2");

  const filteredDistributions = distributions.filter((d) =>
    matchesDateRange(d.takenAt, fromDate, toDate)
  );

  function handleDistribute(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await distributeSupply({
        memberId,
        supplyItemId,
        quantity: Number(quantity),
      });
      if (res.ok) {
        setShowForm(false);
      } else {
        setError(res.error ?? "Gagal mencatat pengambilan.");
      }
    });
  }

  function handleRestock(id: string) {
    setError(null);
    startTransition(async () => {
      const res = await restockSupply(id, 20);
      if (!res.ok && res.error) setError(res.error);
    });
  }

  return (
    <div className="animate-enter space-y-6">
      <PrintHeader
        title="LAPORAN STOK & PENYALURAN PUPUK"
        subtitle="Ringkasan stok gudang koperasi dan riwayat pengambilan pupuk/bibit oleh anggota."
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111C15]">
            Penyaluran Pupuk &amp; Bibit
          </h1>
          <p className="mt-1 text-sm text-[#5C6B61]">
            Pantau stok gudang koperasi dan catat pengambilan pupuk atau bibit oleh anggota.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DCE4DB] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#425247] hover:bg-[#EAF2EC]"
          >
            <Printer className="h-4 w-4" />
            Export PDF
          </button>

          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#166534]"
          >
            <Plus className="h-4 w-4" />
            Catat Pengambilan Anggota
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleDistribute}
          className="rounded-2xl border border-[#DCE4DB] bg-white p-5 shadow-xs"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#111C15]">
              Form Pengambilan Pupuk / Bibit
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1 text-[#5C6B61] hover:bg-[#F6F8F5]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                Anggota yang Mengambil
              </label>
              <select
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                Pilih Barang
              </label>
              <select
                value={supplyItemId}
                onChange={(e) => setSupplyItemId(e.target.value)}
                className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
              >
                {supplies.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (Sisa {s.stock} {s.unit})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                Jumlah Diambil
              </label>
              <input
                required
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-[#DCE4DB] px-4 py-2 text-sm font-medium text-[#425247]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-[#15803D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#166534] disabled:opacity-50"
            >
              Simpan &amp; Potong Stok
            </button>
          </div>
        </form>
      )}

      {/* Stok Gudang */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8E1] bg-white shadow-[0_1px_3px_rgba(17,28,21,0.03)]">
        <div className="border-b border-[#EEF2ED] px-5 py-4">
          <h2 className="text-base font-semibold text-[#111C15]">
            Stok Gudang Koperasi
          </h2>
        </div>

        {/* Mobile Cards */}
        <div className="divide-y divide-[#EEF2ED] md:hidden">
          {supplies.map((item) => {
            const isLow = item.stock <= item.minStock;
            return (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-2 p-4 ${
                  isLow ? "bg-amber-50/40" : ""
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-[#111C15]">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#5C6B61] tabular-nums">
                    Stok:{" "}
                    <strong className={isLow ? "text-amber-700" : "text-[#111C15]"}>
                      {item.stock} {item.unit}
                    </strong>{" "}
                    &middot; {formatRupiah(item.pricePerUnit)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleRestock(item.id)}
                  className="shrink-0 rounded-lg border border-[#DCE4DB] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#15803D] hover:bg-[#EAF2EC]"
                >
                  +20 {item.unit}
                </button>
              </div>
            );
          })}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAFBF9] text-xs font-semibold text-[#5C6B61]">
              <tr>
                <th className="px-5 py-3">Nama Barang</th>
                <th className="px-5 py-3">Jenis</th>
                <th className="px-5 py-3 text-right">Stok Tersedia</th>
                <th className="px-5 py-3 text-right">Harga Anggota</th>
                <th className="px-5 py-3 text-right">Tambah Stok</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2ED]">
              {supplies.map((item) => {
                const isLow = item.stock <= item.minStock;
                return (
                  <tr
                    key={item.id}
                    className={isLow ? "bg-amber-50/40" : "hover:bg-[#FAFBF9]"}
                  >
                    <td className="px-5 py-3.5 font-medium text-[#111C15]">
                      {item.name}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-[#F6F8F5] px-2.5 py-0.5 text-xs font-medium text-[#425247]">
                        {SUPPLY_CATEGORY_LABELS[item.category] ?? item.category}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums">
                      <span
                        className={`font-semibold ${
                          isLow ? "text-amber-700" : "text-[#111C15]"
                        }`}
                      >
                        {item.stock} {item.unit}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-[#5C6B61]">
                      {formatRupiah(item.pricePerUnit)} / {item.unit}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleRestock(item.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DCE4DB] bg-white px-2.5 py-1 text-xs font-semibold text-[#15803D] hover:bg-[#EAF2EC] disabled:opacity-50"
                      >
                        <PackagePlus className="h-3.5 w-3.5" />
                        +20 {item.unit}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Riwayat Pengambilan */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8E1] bg-white shadow-[0_1px_3px_rgba(17,28,21,0.03)]">
        <div className="flex flex-col gap-3 border-b border-[#EEF2ED] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold text-[#111C15]">
            Riwayat Pengambilan Anggota
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs print:hidden">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="rounded-lg border border-[#DCE4DB] px-2.5 py-1.5"
              aria-label="Dari tanggal"
            />
            <span className="text-[#5C6B61]">s/d</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="rounded-lg border border-[#DCE4DB] px-2.5 py-1.5"
              aria-label="Sampai tanggal"
            />
            {(fromDate || toDate) && (
              <button
                type="button"
                onClick={() => {
                  setFromDate("");
                  setToDate("");
                }}
                className="font-semibold text-[#15803D] hover:underline"
              >
                Reset
              </button>
            )}
          </div>
        </div>
        {/* Mobile Cards */}
        <div className="divide-y divide-[#EEF2ED] md:hidden print:hidden">
          {filteredDistributions.map((d) => (
            <div
              key={d.id}
              className="flex items-center justify-between gap-2 p-4"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#111C15]">
                  {d.memberName}
                </p>
                <p className="truncate text-xs text-[#5C6B61]">
                  {d.itemName} ({d.quantity} {d.unit}) &middot;{" "}
                  {formatTanggal(d.takenAt)}
                </p>
              </div>
              <span className="shrink-0 text-sm font-bold tabular-nums text-[#15803D]">
                {formatRupiah(d.totalPrice)}
              </span>
            </div>
          ))}
        </div>

        <div className="hidden overflow-x-auto md:block print:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAFBF9] text-xs font-semibold text-[#5C6B61]">
              <tr>
                <th className="px-5 py-3">Tanggal</th>
                <th className="px-5 py-3">Nama Petani</th>
                <th className="px-5 py-3">Barang Diambil</th>
                <th className="px-5 py-3 text-right">Jumlah</th>
                <th className="px-5 py-3 text-right">Total Harga</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2ED]">
              {filteredDistributions.map((d) => (
                <tr key={d.id} className="hover:bg-[#FAFBF9]">
                  <td className="px-5 py-3.5 text-[#5C6B61]">
                    {formatTanggal(d.takenAt)}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-[#111C15]">
                    {d.memberName}
                  </td>
                  <td className="px-5 py-3.5 text-[#425247]">{d.itemName}</td>
                  <td className="px-5 py-3.5 text-right tabular-nums">
                    {d.quantity} {d.unit}
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums font-semibold">
                    {formatRupiah(d.totalPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <PrintSignature />
    </div>
  );
}
