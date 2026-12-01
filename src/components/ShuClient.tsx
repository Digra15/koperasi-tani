"use client";

import { useState } from "react";
import { Award, Printer, Percent } from "lucide-react";
import { PrintHeader, PrintSignature } from "./PrintReport";
import {
  computeMemberSHU,
  formatRupiah,
  type MemberShuInput,
} from "@/lib/format";

export function ShuClient({ members }: { members: MemberShuInput[] }) {
  const [totalPool, setTotalPool] = useState("15000000");
  const [modalPercent, setModalPercent] = useState("50");

  const poolNum = Number(totalPool) || 0;
  const modalPctNum = Math.min(100, Math.max(0, Number(modalPercent) || 0));
  const usahaPctNum = 100 - modalPctNum;

  const rows = computeMemberSHU(members, poolNum, modalPctNum);
  const totalDistributed = rows.reduce((s, r) => s + r.totalShu, 0);

  return (
    <div className="animate-enter space-y-6">
      <PrintHeader
        title="LAPORAN PEMBAGIAN SHU ANGGOTA"
        subtitle={`Simulasi & rincian pembagian Sisa Hasil Usaha sebesar ${formatRupiah(
          poolNum
        )} (${modalPctNum}% Jasa Modal, ${usahaPctNum}% Jasa Usaha).`}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111C15]">
            Pembagian SHU Anggota
          </h1>
          <p className="mt-1 text-sm text-[#5C6B61]">
            Hitung otomatis Sisa Hasil Usaha berdasarkan simpanan dan keaktifan transaksi anggota.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl border border-[#DCE4DB] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#425247] hover:bg-[#EAF2EC]"
        >
          <Printer className="h-4 w-4" />
          Export PDF
        </button>
      </div>

      {/* Parameter Control */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-[0_1px_3px_rgba(17,28,21,0.03)] sm:grid-cols-3 print:hidden">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#425247]">
            Total SHU Dibagikan (Rp)
          </label>
          <input
            type="number"
            min="0"
            step="500000"
            value={totalPool}
            onChange={(e) => setTotalPool(e.target.value)}
            className="w-full rounded-xl border border-[#DCE4DB] px-3.5 py-2 text-sm font-semibold tabular-nums focus:border-[#15803D] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#425247]">
            Porsi Jasa Modal / Simpanan (%)
          </label>
          <div className="relative">
            <Percent className="pointer-events-none absolute right-3.5 top-2.5 h-4 w-4 text-[#5C6B61]" />
            <input
              type="number"
              min="0"
              max="100"
              value={modalPercent}
              onChange={(e) => setModalPercent(e.target.value)}
              className="w-full rounded-xl border border-[#DCE4DB] px-3.5 py-2 text-sm font-semibold tabular-nums focus:border-[#15803D] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col justify-center rounded-xl bg-[#F0FDF4] px-4 py-3">
          <span className="text-xs font-medium text-[#166534]">
            Porsi Jasa Usaha (Panen &amp; Pupuk)
          </span>
          <span className="mt-0.5 text-lg font-bold tabular-nums text-[#15803D]">
            {usahaPctNum}% ({formatRupiah(Math.round((poolNum * usahaPctNum) / 100))})
          </span>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E2E8E1] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#5C6B61]">
            <span>Anggota Penerima SHU</span>
            <Award className="h-4 w-4 text-[#15803D]" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#111C15]">
            {rows.length} Anggota
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8E1] bg-gradient-to-br from-[#14532D] to-[#15803D] p-5 text-white">
          <div className="flex items-center justify-between text-xs font-medium text-emerald-100">
            <span>Total SHU Terhitung</span>
            <Award className="h-4 w-4 text-emerald-200" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">
            {formatRupiah(totalDistributed)}
          </p>
        </div>
      </div>

      {/* Mobile Cards + Desktop Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8E1] bg-white shadow-[0_1px_3px_rgba(17,28,21,0.03)]">
        <div className="divide-y divide-[#EEF2ED] md:hidden print:hidden">
          {rows.map((r) => (
            <div key={r.id} className="space-y-2 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-[#15803D]">
                    {r.memberCode}
                  </span>
                  <h3 className="text-sm font-bold text-[#111C15]">{r.name}</h3>
                </div>
                <span className="text-sm font-bold tabular-nums text-[#15803D]">
                  {formatRupiah(r.totalShu)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-[#5C6B61] tabular-nums">
                <span>Jasa Modal: {formatRupiah(r.jasaModal)}</span>
                <span>Jasa Usaha: {formatRupiah(r.jasaUsaha)}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden overflow-x-auto md:block print:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAFBF9] text-xs font-semibold text-[#5C6B61]">
              <tr>
                <th className="px-5 py-3">No. Anggota</th>
                <th className="px-5 py-3">Nama Petani</th>
                <th className="px-5 py-3 text-right">Saldo Simpanan</th>
                <th className="px-5 py-3 text-right">Total Transaksi</th>
                <th className="px-5 py-3 text-right">Jasa Modal</th>
                <th className="px-5 py-3 text-right">Jasa Usaha</th>
                <th className="px-5 py-3 text-right">Total SHU</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2ED]">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-[#FAFBF9]">
                  <td className="px-5 py-3.5 font-semibold text-[#15803D]">
                    {r.memberCode}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-[#111C15]">
                    {r.name}
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums text-[#5C6B61]">
                    {formatRupiah(r.savingsBalance)}
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums text-[#5C6B61]">
                    {formatRupiah(r.transactionVolume)}
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums">
                    {formatRupiah(r.jasaModal)}
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums">
                    {formatRupiah(r.jasaUsaha)}
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums font-bold text-[#15803D]">
                    {formatRupiah(r.totalShu)}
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
