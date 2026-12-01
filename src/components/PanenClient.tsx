"use client";

import { useState, useTransition } from "react";
import { Plus, Wheat, Printer, Trash2, X } from "lucide-react";
import { useCoopRole } from "./RoleContext";
import { PrintHeader, PrintSignature } from "./PrintReport";
import { formatRupiah, formatTanggal, matchesDateRange } from "@/lib/format";
import { createHarvestSale, deleteHarvestSale } from "@/app/actions";

export interface HarvestSaleRow {
  id: string;
  memberName: string;
  cropName: string;
  weightKg: number;
  pricePerKg: number;
  totalPaid: number;
  soldAt: string;
}

export function PanenClient({
  harvests,
  members,
}: {
  harvests: HarvestSaleRow[];
  members: { id: string; label: string }[];
}) {
  const { role } = useCoopRole();
  const [showForm, setShowForm] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [memberId, setMemberId] = useState(members[0]?.id ?? "");
  const [cropName, setCropName] = useState("Gabah Kering Panen");
  const [weightKg, setWeightKg] = useState("");
  const [pricePerKg, setPricePerKg] = useState("6500");

  const filteredHarvests = harvests.filter((h) =>
    matchesDateRange(h.soldAt, fromDate, toDate)
  );
  const totalKg = filteredHarvests.reduce((s, h) => s + h.weightKg, 0);
  const totalPaid = filteredHarvests.reduce((s, h) => s + h.totalPaid, 0);

  function handleDelete(id: string) {
    if (!window.confirm("Hapus catatan setoran panen ini?")) return;
    setError(null);
    startTransition(async () => {
      const res = await deleteHarvestSale(id);
      if (!res.ok && res.error) setError(res.error);
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await createHarvestSale({
        memberId,
        cropName,
        weightKg: Number(weightKg),
        pricePerKg: Number(pricePerKg),
      });
      if (res.ok) {
        setShowForm(false);
        setWeightKg("");
      } else {
        setError(res.error ?? "Gagal mencatat setoran panen.");
      }
    });
  }

  return (
    <div className="animate-enter space-y-6">
      <PrintHeader
        title="LAPORAN SETORAN HASIL PANEN"
        subtitle="Rekapitulasi hasil panen anggota yang disetor dan dibayarkan oleh koperasi."
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111C15]">
            Setoran &amp; Penjualan Hasil Panen
          </h1>
          <p className="mt-1 text-sm text-[#5C6B61]">
            Catat hasil panen yang disetor anggota dan total pembayaran dari koperasi.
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
            Catat Setoran Panen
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
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#DCE4DB] bg-white p-5 shadow-xs"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#111C15]">
              Form Setoran Hasil Panen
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
                Anggota Penyetor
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
                Jenis Hasil Panen
              </label>
              <input
                required
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                Berat Bersih (kg)
              </label>
              <input
                required
                type="number"
                step="0.5"
                min="1"
                placeholder="Misal: 1200"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                Harga Beli / kg (Rp)
              </label>
              <input
                required
                type="number"
                min="500"
                step="100"
                value={pricePerKg}
                onChange={(e) => setPricePerKg(e.target.value)}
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
              Simpan Setoran
            </button>
          </div>
        </form>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E2E8E1] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#5C6B61]">
            <span>Total Berat Panen Terkumpul</span>
            <Wheat className="h-4 w-4 text-[#15803D]" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#111C15]">
            {totalKg.toLocaleString("id-ID")} kg
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8E1] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#5C6B61]">
            <span>Total Pembayaran ke Petani</span>
            <Wheat className="h-4 w-4 text-[#15803D]" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#15803D]">
            {formatRupiah(totalPaid)}
          </p>
        </div>
      </div>

      {/* Mobile Cards + Desktop Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8E1] bg-white shadow-[0_1px_3px_rgba(17,28,21,0.03)]">
        <div className="flex flex-col gap-3 border-b border-[#EEF2ED] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold text-[#111C15]">
            Riwayat Setoran Panen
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
        <div className="divide-y divide-[#EEF2ED] md:hidden print:hidden">
          {filteredHarvests.map((h) => (
            <div key={h.id} className="flex items-center justify-between gap-2 p-4">
              <div>
                <p className="text-sm font-semibold text-[#111C15]">
                  {h.memberName}
                </p>
                <p className="text-xs text-[#5C6B61]">
                  {h.cropName} ({h.weightKg.toLocaleString("id-ID")} kg) &middot;{" "}
                  {formatTanggal(h.soldAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="shrink-0 text-sm font-bold tabular-nums text-[#15803D]">
                  {formatRupiah(h.totalPaid)}
                </span>
                {role === "PENGURUS" && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDelete(h.id)}
                    className="rounded-lg p-1 text-red-600 hover:bg-red-50"
                    title="Hapus"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="hidden overflow-x-auto md:block print:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAFBF9] text-xs font-semibold text-[#5C6B61]">
              <tr>
                <th className="px-5 py-3">Tanggal</th>
                <th className="px-5 py-3">Nama Petani</th>
                <th className="px-5 py-3">Hasil Panen</th>
                <th className="px-5 py-3 text-right">Berat (kg)</th>
                <th className="px-5 py-3 text-right">Harga / kg</th>
                <th className="px-5 py-3 text-right">Total Dibayarkan</th>
                {role === "PENGURUS" && (
                  <th className="px-5 py-3 text-right print:hidden">Aksi</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2ED]">
              {filteredHarvests.map((h) => (
                <tr key={h.id} className="hover:bg-[#FAFBF9]">
                  <td className="px-5 py-3.5 text-[#5C6B61]">
                    {formatTanggal(h.soldAt)}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-[#111C15]">
                    {h.memberName}
                  </td>
                  <td className="px-5 py-3.5 text-[#425247]">{h.cropName}</td>
                  <td className="px-5 py-3.5 text-right tabular-nums">
                    {h.weightKg.toLocaleString("id-ID")} kg
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums text-[#5C6B61]">
                    {formatRupiah(h.pricePerKg)}
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums font-semibold text-[#15803D]">
                    {formatRupiah(h.totalPaid)}
                  </td>
                  {role === "PENGURUS" && (
                    <td className="px-5 py-3.5 text-right print:hidden">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(h.id)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        title="Hapus setoran"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  )}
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
