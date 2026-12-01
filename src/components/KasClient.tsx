"use client";

import { useState, useTransition } from "react";
import {
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  Printer,
  Trash2,
  X,
} from "lucide-react";
import { useCoopRole } from "./RoleContext";
import { PrintHeader, PrintSignature } from "./PrintReport";
import { formatRupiah, formatTanggal, matchesDateRange } from "@/lib/format";
import { createCashTransaction, deleteCashTransaction } from "@/app/actions";

export interface CashRow {
  id: string;
  type: string;
  category: string;
  description: string;
  amount: number;
  recordedAt: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  PENJUALAN: "Penjualan Kolektif",
  OPERASIONAL: "Operasional Gudang",
  BANTUAN: "Modal / Bantuan",
  LAINNYA: "Lainnya",
};

export function KasClient({ transactions }: { transactions: CashRow[] }) {
  const { role } = useCoopRole();
  const [showForm, setShowForm] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [type, setType] = useState<"MASUK" | "KELUAR">("MASUK");
  const [category, setCategory] = useState("PENJUALAN");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");

  const filteredTransactions = transactions.filter((t) =>
    matchesDateRange(t.recordedAt, fromDate, toDate)
  );
  const totalMasuk = filteredTransactions
    .filter((t) => t.type === "MASUK")
    .reduce((s, t) => s + t.amount, 0);
  const totalKeluar = filteredTransactions
    .filter((t) => t.type === "KELUAR")
    .reduce((s, t) => s + t.amount, 0);
  const saldoKas = totalMasuk - totalKeluar;

  function handleDelete(id: string) {
    if (!window.confirm("Hapus catatan transaksi kas ini?")) return;
    setError(null);
    startTransition(async () => {
      const res = await deleteCashTransaction(id);
      if (!res.ok && res.error) setError(res.error);
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await createCashTransaction({
        type,
        category,
        description,
        amount: Number(amount),
      });
      if (res.ok) {
        setShowForm(false);
        setDescription("");
        setAmount("");
      } else {
        setError(res.error ?? "Gagal mencatat transaksi kas.");
      }
    });
  }

  return (
    <div className="animate-enter space-y-6">
      <PrintHeader
        title="LAPORAN BUKU KAS KOPERASI"
        subtitle="Rekapitulasi seluruh transaksi pemasukan dan pengeluaran kas koperasi."
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111C15]">
            Buku Kas Koperasi
          </h1>
          <p className="mt-1 text-sm text-[#5C6B61]">
            Catat uang masuk dan pengeluaran operasional koperasi secara transparan.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DCE4DB] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#425247] hover:bg-[#EAF2EC]"
          >
            <Printer className="h-4 w-4" />
            Export PDF / Cetak
          </button>

          {role === "PENGURUS" && (
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#166534]"
            >
              <Plus className="h-4 w-4" />
              Catat Kas
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#DCE4DB] bg-white p-5 shadow-xs print:hidden"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#111C15]">
              Catat Transaksi Kas Baru
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1 text-[#5C6B61] hover:bg-[#F6F8F5]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                Jenis Transaksi
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as "MASUK" | "KELUAR")}
                className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
              >
                <option value="MASUK">Uang Masuk</option>
                <option value="KELUAR">Uang Keluar</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
              >
                {Object.entries(CATEGORY_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                Keterangan
              </label>
              <input
                required
                placeholder="Misal: Biaya sewa gudang"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                Nominal (Rp)
              </label>
              <input
                required
                type="number"
                min="1000"
                step="1000"
                placeholder="Misal: 500000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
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
              Simpan Transaksi
            </button>
          </div>
        </form>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-[0_1px_3px_rgba(17,28,21,0.03)]">
          <div className="flex items-center justify-between text-xs font-medium text-[#5C6B61]">
            <span>Total Uang Masuk</span>
            <ArrowDownLeft className="h-4 w-4 text-[#15803D]" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#15803D]">
            {formatRupiah(totalMasuk)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-[0_1px_3px_rgba(17,28,21,0.03)]">
          <div className="flex items-center justify-between text-xs font-medium text-[#5C6B61]">
            <span>Total Uang Keluar</span>
            <ArrowUpRight className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-amber-700">
            {formatRupiah(totalKeluar)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8E1] bg-gradient-to-br from-[#14532D] to-[#15803D] p-5 text-white shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-emerald-100">
            <span>Saldo Kas Bersih</span>
            <Wallet className="h-4 w-4 text-emerald-200" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">
            {formatRupiah(saldoKas)}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8E1] bg-white shadow-[0_1px_3px_rgba(17,28,21,0.03)]">
        <div className="flex flex-col gap-3 border-b border-[#EEF2ED] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold text-[#111C15]">
            Riwayat Transaksi Kas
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
          {filteredTransactions.map((t) => {
            const isIn = t.type === "MASUK";
            return (
              <div
                key={t.id}
                className="flex items-center justify-between gap-2 p-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#111C15]">
                    {t.description}
                  </p>
                  <p className="text-xs text-[#5C6B61]">
                    {CATEGORY_LABELS[t.category] ?? t.category} &middot;{" "}
                    {formatTanggal(t.recordedAt)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={`text-sm font-bold tabular-nums ${
                      isIn ? "text-[#15803D]" : "text-amber-700"
                    }`}
                  >
                    {isIn ? "+" : "-"} {formatRupiah(t.amount)}
                  </span>
                  {role === "PENGURUS" && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDelete(t.id)}
                      className="rounded-lg p-1 text-red-600 hover:bg-red-50"
                      title="Hapus"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="hidden overflow-x-auto md:block print:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAFBF9] text-xs font-semibold text-[#5C6B61]">
              <tr>
                <th className="px-5 py-3">Tanggal</th>
                <th className="px-5 py-3">Kategori</th>
                <th className="px-5 py-3">Keterangan</th>
                <th className="px-5 py-3 text-right">Nominal</th>
                {role === "PENGURUS" && (
                  <th className="px-5 py-3 text-right print:hidden">Aksi</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2ED]">
              {filteredTransactions.map((t) => {
                const isIn = t.type === "MASUK";
                return (
                  <tr key={t.id} className="hover:bg-[#FAFBF9]">
                    <td className="px-5 py-3.5 text-[#5C6B61]">
                      {formatTanggal(t.recordedAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-[#F6F8F5] px-2.5 py-0.5 text-xs font-medium text-[#425247]">
                        {CATEGORY_LABELS[t.category] ?? t.category}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-[#111C15]">
                      {t.description}
                    </td>
                    <td
                      className={`px-5 py-3.5 text-right tabular-nums font-semibold ${
                        isIn ? "text-[#15803D]" : "text-amber-700"
                      }`}
                    >
                      {isIn ? "+" : "-"} {formatRupiah(t.amount)}
                    </td>
                    {role === "PENGURUS" && (
                      <td className="px-5 py-3.5 text-right print:hidden">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleDelete(t.id)}
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                          title="Hapus transaksi"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <PrintSignature />
    </div>
  );
}
