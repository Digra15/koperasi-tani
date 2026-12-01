"use client";

import { useState, useTransition } from "react";
import { Plus, Search, Pencil, Trash2, Printer, X } from "lucide-react";
import { useCoopRole } from "./RoleContext";
import { PrintHeader, PrintSignature } from "./PrintReport";
import { formatRupiah } from "@/lib/format";
import { createMember, updateMember, deleteMember } from "@/app/actions";

export interface MemberRow {
  id: string;
  memberCode: string;
  name: string;
  village: string;
  phone: string;
  landAreaHa: number;
  mainCrop: string;
  savingsBalance: number;
  status: string;
}

export function AnggotaClient({ members }: { members: MemberRow[] }) {
  const { role } = useCoopRole();
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<MemberRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [memberCode, setMemberCode] = useState("KT-006");
  const [name, setName] = useState("");
  const [village, setVillage] = useState("Dusun Krajan");
  const [phone, setPhone] = useState("");
  const [landAreaHa, setLandAreaHa] = useState("1.0");
  const [mainCrop, setMainCrop] = useState("Padi");
  const [initialSavings, setInitialSavings] = useState("500000");

  const filtered = members.filter(
    (m) =>
      m.name.toLowerCase().includes(query.toLowerCase()) ||
      m.village.toLowerCase().includes(query.toLowerCase()) ||
      m.mainCrop.toLowerCase().includes(query.toLowerCase())
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await createMember({
        memberCode,
        name,
        village,
        phone,
        landAreaHa: Number(landAreaHa),
        mainCrop,
        initialSavings: Number(initialSavings) || 0,
      });
      if (res.ok) {
        setShowForm(false);
        setName("");
        setPhone("");
      } else {
        setError(res.error ?? "Gagal menambah anggota.");
      }
    });
  }

  function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    startTransition(async () => {
      const res = await updateMember(editing.id, {
        name: editing.name,
        village: editing.village,
        phone: editing.phone,
        landAreaHa: editing.landAreaHa,
        mainCrop: editing.mainCrop,
        status: editing.status,
      });
      if (res.ok) {
        setEditing(null);
      } else {
        setError(res.error ?? "Gagal memperbarui anggota.");
      }
    });
  }

  function handleDelete(id: string, memberName: string) {
    if (!window.confirm(`Hapus data anggota "${memberName}" beserta riwayatnya?`)) {
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await deleteMember(id);
      if (!res.ok && res.error) setError(res.error);
    });
  }

  return (
    <div className="animate-enter space-y-6">
      <PrintHeader
        title="DAFTAR ANGGOTA KOPERASI TANI"
        subtitle={`Total ${filtered.length} anggota petani terdaftar pada Koptan Makmur Jaya.`}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111C15]">
            Daftar Anggota Petani
          </h1>
          <p className="mt-1 text-sm text-[#5C6B61]">
            Data petani anggota koperasi beserta luas garapan dan saldo simpanan.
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
              onClick={() => setShowForm((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#166534]"
            >
              <Plus className="h-4 w-4" />
              Tambah Anggota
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
              Daftarkan Anggota Baru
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
                Nomor Anggota
              </label>
              <input
                required
                value={memberCode}
                onChange={(e) => setMemberCode(e.target.value)}
                className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                Nama Lengkap
              </label>
              <input
                required
                placeholder="Misal: Pak Wahyu"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                Dusun / Desa
              </label>
              <input
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                No. HP / WhatsApp
              </label>
              <input
                placeholder="0812-xxxx-xxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                Luas Lahan (Ha)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={landAreaHa}
                onChange={(e) => setLandAreaHa(e.target.value)}
                className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                Tanaman Utama
              </label>
              <input
                value={mainCrop}
                onChange={(e) => setMainCrop(e.target.value)}
                className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#425247]">
                Simpanan Awal (Rp)
              </label>
              <input
                type="number"
                min="0"
                step="50000"
                value={initialSavings}
                onChange={(e) => setInitialSavings(e.target.value)}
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
              Simpan Anggota
            </button>
          </div>
        </form>
      )}

      {/* Search */}
      <div className="relative max-w-sm print:hidden">
        <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-[#5C6B61]" />
        <input
          placeholder="Cari nama petani, dusun, atau tanaman..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-xl border border-[#DCE4DB] bg-white py-2 pl-10 pr-4 text-sm focus:border-[#15803D] focus:outline-none"
        />
      </div>

      {/* Mobile Card View */}
      <div className="space-y-3 md:hidden print:hidden">
        {filtered.map((m) => (
          <div
            key={m.id}
            className="card-interactive rounded-2xl border border-[#E2E8E1] bg-white p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="rounded-md bg-[#EAF2EC] px-2 py-0.5 text-xs font-bold text-[#15803D]">
                  {m.memberCode}
                </span>
                <h3 className="mt-1.5 text-sm font-bold text-[#111C15]">
                  {m.name}
                </h3>
                <p className="text-xs text-[#5C6B61]">
                  {m.village} &middot; {m.phone}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  m.status === "AKTIF"
                    ? "bg-[#DCFCE7] text-[#166534]"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {m.status === "AKTIF" ? "Aktif" : "Nonaktif"}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[#EEF2ED] pt-3 text-xs">
              <span className="text-[#425247]">
                {m.mainCrop} ({m.landAreaHa} Ha)
              </span>
              <span className="font-bold tabular-nums text-[#15803D]">
                {formatRupiah(m.savingsBalance)}
              </span>
            </div>
            {role === "PENGURUS" && (
              <div className="mt-3 flex justify-end gap-2 border-t border-[#EEF2ED] pt-2.5">
                <button
                  type="button"
                  onClick={() => setEditing(m)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#DCE4DB] px-2.5 py-1 text-xs font-semibold text-[#425247]"
                >
                  <Pencil className="h-3 w-3" /> Edit
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(m.id, m.name)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-700"
                >
                  <Trash2 className="h-3 w-3" /> Hapus
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-[#E2E8E1] bg-white shadow-[0_1px_3px_rgba(17,28,21,0.03)] md:block print:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAFBF9] text-xs font-semibold text-[#5C6B61]">
              <tr>
                <th className="px-5 py-3">No. Anggota</th>
                <th className="px-5 py-3">Nama Petani</th>
                <th className="px-5 py-3">Dusun</th>
                <th className="px-5 py-3">Tanaman Utama</th>
                <th className="px-5 py-3 text-right">Luas Lahan</th>
                <th className="px-5 py-3 text-right">Saldo Simpanan</th>
                <th className="px-5 py-3">Status</th>
                {role === "PENGURUS" && (
                  <th className="px-5 py-3 text-right print:hidden">Aksi</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2ED]">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-[#FAFBF9]">
                  <td className="px-5 py-3.5 font-semibold text-[#15803D]">
                    {m.memberCode}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#111C15]">{m.name}</p>
                    <p className="text-xs text-[#5C6B61]">{m.phone}</p>
                  </td>
                  <td className="px-5 py-3.5 text-[#425247]">{m.village}</td>
                  <td className="px-5 py-3.5 text-[#425247]">{m.mainCrop}</td>
                  <td className="px-5 py-3.5 text-right tabular-nums">
                    {m.landAreaHa} Ha
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums font-semibold text-[#111C15]">
                    {formatRupiah(m.savingsBalance)}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        m.status === "AKTIF"
                          ? "bg-[#DCFCE7] text-[#166534]"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {m.status === "AKTIF" ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  {role === "PENGURUS" && (
                    <td className="px-5 py-3.5 text-right print:hidden">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditing(m)}
                          className="rounded-lg p-1.5 text-[#425247] hover:bg-[#EAF2EC]"
                          title="Edit anggota"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleDelete(m.id, m.name)}
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                          title="Hapus anggota"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 print:hidden">
          <form
            onSubmit={handleUpdate}
            className="animate-scale-in w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#111C15]">
                Edit Anggota ({editing.memberCode})
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1 text-[#5C6B61] hover:bg-[#F6F8F5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#425247]">
                  Nama Lengkap
                </label>
                <input
                  required
                  value={editing.name}
                  onChange={(e) =>
                    setEditing({ ...editing, name: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#425247]">
                    Dusun
                  </label>
                  <input
                    value={editing.village}
                    onChange={(e) =>
                      setEditing({ ...editing, village: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#425247]">
                    No. HP
                  </label>
                  <input
                    value={editing.phone}
                    onChange={(e) =>
                      setEditing({ ...editing, phone: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#425247]">
                    Luas (Ha)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={editing.landAreaHa}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        landAreaHa: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#425247]">
                    Tanaman
                  </label>
                  <input
                    value={editing.mainCrop}
                    onChange={(e) =>
                      setEditing({ ...editing, mainCrop: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#425247]">
                    Status
                  </label>
                  <select
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({ ...editing, status: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#DCE4DB] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
                  >
                    <option value="AKTIF">Aktif</option>
                    <option value="NONAKTIF">Nonaktif</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-[#DCE4DB] px-4 py-2 text-sm font-medium text-[#425247]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="rounded-xl bg-[#15803D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#166534] disabled:opacity-50"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}

      <PrintSignature />
    </div>
  );
}
