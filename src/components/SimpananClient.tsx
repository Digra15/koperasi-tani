"use client";

import { useState, useTransition } from "react";
import { Plus, Wallet, HandCoins, Printer, Trash2, X } from "lucide-react";
import { useCoopRole } from "./RoleContext";
import { PrintHeader, PrintSignature } from "./PrintReport";
import {
  formatRupiah,
  formatTanggal,
  computeRemainingLoan,
} from "@/lib/format";
import {
  addMemberSavings,
  createLoan,
  deleteLoan,
  payLoanInstallment,
} from "@/app/actions";

export interface SavingsMember {
  id: string;
  memberCode: string;
  name: string;
  savingsBalance: number;
}

export interface LoanRow {
  id: string;
  memberName: string;
  memberCode: string;
  amount: number;
  paidAmount: number;
  purpose: string;
  dueDate: string;
  status: string;
}

export function SimpananClient({
  members,
  loans,
}: {
  members: SavingsMember[];
  loans: LoanRow[];
}) {
  const { role } = useCoopRole();
  const [showLoanForm, setShowLoanForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [memberId, setMemberId] = useState(members[0]?.id ?? "");
  const [amount, setAmount] = useState("3000000");
  const [purpose, setPurpose] = useState("");
  const [daysDue, setDaysDue] = useState("90");

  function handleDeposit(id: string, depositAmount: number) {
    setError(null);
    startTransition(async () => {
      const res = await addMemberSavings(id, depositAmount);
      if (!res.ok && res.error) setError(res.error);
    });
  }

  function handlePayLoan(loanId: string, payAmount: number) {
    setError(null);
    startTransition(async () => {
      const res = await payLoanInstallment(loanId, payAmount);
      if (!res.ok && res.error) setError(res.error);
    });
  }

  function handleDeleteLoan(loanId: string) {
    if (!window.confirm("Hapus catatan pinjaman ini?")) return;
    setError(null);
    startTransition(async () => {
      const res = await deleteLoan(loanId);
      if (!res.ok && res.error) setError(res.error);
    });
  }

  function handleCreateLoan(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await createLoan({
        memberId,
        amount: Number(amount),
        purpose,
        daysDue: Number(daysDue) || 90,
      });
      if (res.ok) {
        setShowLoanForm(false);
        setPurpose("");
      } else {
        setError(res.error ?? "Gagal mencatat pinjaman.");
      }
    });
  }

  return (
    <div className="animate-enter space-y-6">
      <PrintHeader
        title="LAPORAN SIMPAN PINJAM ANGGOTA"
        subtitle="Daftar saldo simpanan anggota dan status cicilan pinjaman modal tanam."
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111C15]">
            Simpan Pinjam Anggota
          </h1>
          <p className="mt-1 text-sm text-[#5C6B61]">
            Catat setoran simpanan anggota dan pantau cicilan pinjaman modal tanam.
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

          {role === "PENGURUS" && (
            <button
              type="button"
              onClick={() => setShowLoanForm((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#166534]"
            >
              <Plus className="h-4 w-4" />
              Ajukan Pinjaman Modal
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {showLoanForm && (
        <form
          onSubmit={handleCreateLoan}
          className="rounded-2xl border border-[#DCE4DB] bg-white p-5 shadow-xs"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#111C15]">
              Catat Pinjaman Modal Tanam Baru
            </h2>
            <button
              type="button"
              onClick={() => setShowLoanForm(false)}
              className="rounded-lg p-1 text-[#5C6B61] hover:bg-[#F6F8F5]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                Pilih Anggota
              </label>
              <select
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.memberCode} — {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                Nominal Pinjaman (Rp)
              </label>
              <input
                required
                type="number"
                min="100000"
                step="100000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                Keperluan
              </label>
              <input
                required
                placeholder="Misal: Modal bibit & pupuk"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                Jatuh Tempo (Hari)
              </label>
              <input
                type="number"
                min="7"
                value={daysDue}
                onChange={(e) => setDaysDue(e.target.value)}
                className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowLoanForm(false)}
              className="rounded-xl border border-[#DCE4DB] px-4 py-2 text-sm font-medium text-[#425247]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-[#15803D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#166534] disabled:opacity-50"
            >
              Simpan Pinjaman
            </button>
          </div>
        </form>
      )}

      {/* Pinjaman Modal Tanam */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8E1] bg-white shadow-[0_1px_3px_rgba(17,28,21,0.03)]">
        <div className="flex items-center gap-2 border-b border-[#EEF2ED] px-5 py-4">
          <HandCoins className="h-4 w-4 text-amber-600" />
          <h2 className="text-base font-semibold text-[#111C15]">
            Daftar Pinjaman Modal Tanam
          </h2>
        </div>

        {/* Mobile Cards */}
        <div className="divide-y divide-[#EEF2ED] md:hidden print:hidden">
          {loans.map((loan) => {
            const remaining = computeRemainingLoan(
              loan.amount,
              loan.paidAmount
            );
            const isPaid = loan.status === "LUNAS";
            return (
              <div key={loan.id} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#111C15]">
                      {loan.memberName}
                    </p>
                    <p className="text-xs text-[#5C6B61]">{loan.purpose}</p>
                  </div>
                  {isPaid ? (
                    <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-semibold text-[#166534]">
                      Lunas
                    </span>
                  ) : role === "PENGURUS" ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handlePayLoan(loan.id, 500000)}
                      className="shrink-0 rounded-lg border border-[#DCE4DB] bg-white px-2.5 py-1 text-xs font-semibold text-[#15803D] hover:bg-[#EAF2EC]"
                    >
                      + Bayar 500rb
                    </button>
                  ) : (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      Cicil
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between text-xs text-[#5C6B61]">
                  <span>Jatuh tempo: {formatTanggal(loan.dueDate)}</span>
                  <span className="font-semibold tabular-nums text-[#111C15]">
                    Sisa: {formatRupiah(remaining)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="hidden overflow-x-auto md:block print:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAFBF9] text-xs font-semibold text-[#5C6B61]">
              <tr>
                <th className="px-5 py-3">Anggota</th>
                <th className="px-5 py-3">Keperluan</th>
                <th className="px-5 py-3 text-right">Total Pinjaman</th>
                <th className="px-5 py-3 text-right">Sudah Dibayar</th>
                <th className="px-5 py-3 text-right">Sisa Cicilan</th>
                <th className="px-5 py-3">Jatuh Tempo</th>
                <th className="px-5 py-3 text-right">Aksi Cepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2ED]">
              {loans.map((loan) => {
                const remaining = computeRemainingLoan(
                  loan.amount,
                  loan.paidAmount
                );
                const isPaid = loan.status === "LUNAS";
                return (
                  <tr key={loan.id} className="hover:bg-[#FAFBF9]">
                    <td className="px-5 py-3.5 font-medium text-[#111C15]">
                      {loan.memberName}
                    </td>
                    <td className="px-5 py-3.5 text-[#425247]">{loan.purpose}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums">
                      {formatRupiah(loan.amount)}
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-[#5C6B61]">
                      {formatRupiah(loan.paidAmount)}
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums font-semibold text-[#111C15]">
                      {formatRupiah(remaining)}
                    </td>
                    <td className="px-5 py-3.5 text-[#5C6B61]">
                      {formatTanggal(loan.dueDate)}
                    </td>
                    <td className="px-5 py-3.5 text-right print:hidden">
                      <div className="inline-flex items-center gap-1.5">
                        {isPaid ? (
                          <span className="rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-semibold text-[#166534]">
                            Lunas
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handlePayLoan(loan.id, 500000)}
                            className="rounded-lg border border-[#DCE4DB] bg-white px-2.5 py-1 text-xs font-semibold text-[#15803D] hover:bg-[#EAF2EC] disabled:opacity-50"
                          >
                            + Bayar Rp 500rb
                          </button>
                        )}
                        {role === "PENGURUS" && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleDeleteLoan(loan.id)}
                            className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                            title="Hapus pinjaman"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Simpanan Anggota */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8E1] bg-white shadow-[0_1px_3px_rgba(17,28,21,0.03)]">
        <div className="flex items-center gap-2 border-b border-[#EEF2ED] px-5 py-4">
          <Wallet className="h-4 w-4 text-[#15803D]" />
          <h2 className="text-base font-semibold text-[#111C15]">
            Saldo Simpanan Anggota
          </h2>
        </div>

        {/* Mobile Cards */}
        <div className="divide-y divide-[#EEF2ED] md:hidden print:hidden">
          {members.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between gap-2 p-4"
            >
              <div>
                <p className="text-xs font-bold text-[#15803D]">
                  {m.memberCode}
                </p>
                <p className="text-sm font-semibold text-[#111C15]">{m.name}</p>
                <p className="text-xs font-semibold tabular-nums text-[#425247]">
                  {formatRupiah(m.savingsBalance)}
                </p>
              </div>
              {role === "PENGURUS" && (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDeposit(m.id, 100000)}
                  className="shrink-0 rounded-lg border border-[#DCE4DB] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#15803D] hover:bg-[#EAF2EC]"
                >
                  + Setor 100rb
                </button>
              )}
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
                <th className="px-5 py-3 text-right">Setoran Cepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2ED]">
              {members.map((m) => (
                <tr key={m.id} className="hover:bg-[#FAFBF9]">
                  <td className="px-5 py-3.5 font-semibold text-[#15803D]">
                    {m.memberCode}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-[#111C15]">
                    {m.name}
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums font-semibold">
                    {formatRupiah(m.savingsBalance)}
                  </td>
                  <td className="px-5 py-3.5 text-right print:hidden">
                    {role === "PENGURUS" && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDeposit(m.id, 100000)}
                        className="rounded-lg border border-[#DCE4DB] bg-white px-2.5 py-1 text-xs font-semibold text-[#15803D] hover:bg-[#EAF2EC] disabled:opacity-50"
                      >
                        + Setor Rp 100rb
                      </button>
                    )}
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
