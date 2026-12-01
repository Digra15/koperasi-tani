"use client";

import { useRef, useState, useTransition } from "react";
import {
  Save,
  RotateCcw,
  Building2,
  Sliders,
  Download,
  Upload,
  Database,
} from "lucide-react";
import { useCoopRole } from "./RoleContext";
import {
  updateCoopSettings,
  resetKoperasiDemo,
  importDatabaseBackup,
} from "@/app/actions";

export interface CoopSettingData {
  coopName: string;
  village: string;
  chairperson: string;
}

export function PengaturanClient({ initial }: { initial: CoopSettingData }) {
  const { role } = useCoopRole();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [coopName, setCoopName] = useState(initial.coopName);
  const [village, setVillage] = useState(initial.village);
  const [chairperson, setChairperson] = useState(initial.chairperson);
  const [message, setMessage] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      const res = await updateCoopSettings({
        coopName,
        village,
        chairperson,
      });
      if (res.ok) {
        setMessage({
          type: "ok",
          text: "Profil koperasi berhasil disimpan.",
        });
      } else {
        setMessage({
          type: "err",
          text: res.error ?? "Gagal menyimpan pengaturan.",
        });
      }
    });
  }

  function handleReset() {
    setMessage(null);
    startTransition(async () => {
      const res = await resetKoperasiDemo();
      if (res.ok) {
        setMessage({
          type: "ok",
          text: "Data demo koperasi berhasil dikembalikan ke kondisi awal.",
        });
      } else {
        setMessage({
          type: "err",
          text: res.error ?? "Gagal mereset data demo.",
        });
      }
    });
  }

  async function handleFileImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMessage(null);

    const text = await file.text();
    startTransition(async () => {
      const res = await importDatabaseBackup(text);
      if (res.ok) {
        setMessage({
          type: "ok",
          text: `Backup berhasil dipulihkan (${res.count ?? 0} data anggota dimuat).`,
        });
      } else {
        setMessage({
          type: "err",
          text: res.error ?? "Gagal mengimpor file backup.",
        });
      }
      if (fileInputRef.current) fileInputRef.current.value = "";
    });
  }

  return (
    <div className="animate-enter space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111C15]">
          Pengaturan &amp; Backup Data
        </h1>
        <p className="mt-1 text-sm text-[#5C6B61]">
          Kelola identitas koperasi, cadangkan (backup) database ke JSON, atau pulihkan data.
        </p>
      </div>

      {message && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            message.type === "ok"
              ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Identitas Koperasi */}
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-[0_1px_3px_rgba(17,28,21,0.03)] lg:col-span-7"
        >
          <div className="flex items-center gap-2 border-b border-[#EEF2ED] pb-3">
            <Building2 className="h-4 w-4 text-[#15803D]" />
            <h2 className="text-base font-semibold text-[#111C15]">
              Identitas Koperasi Tani
            </h2>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#425247]">
              Nama Koperasi / Kelompok Tani
            </label>
            <input
              required
              disabled={role !== "PENGURUS"}
              value={coopName}
              onChange={(e) => setCoopName(e.target.value)}
              className="w-full rounded-xl border border-[#DCE4DB] px-3.5 py-2.5 text-sm disabled:bg-[#F6F8F5] focus:border-[#15803D] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#425247]">
              Desa &amp; Kecamatan
            </label>
            <input
              disabled={role !== "PENGURUS"}
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              className="w-full rounded-xl border border-[#DCE4DB] px-3.5 py-2.5 text-sm disabled:bg-[#F6F8F5] focus:border-[#15803D] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#425247]">
              Nama Ketua Koperasi
            </label>
            <input
              disabled={role !== "PENGURUS"}
              value={chairperson}
              onChange={(e) => setChairperson(e.target.value)}
              className="w-full rounded-xl border border-[#DCE4DB] px-3.5 py-2.5 text-sm disabled:bg-[#F6F8F5] focus:border-[#15803D] focus:outline-none"
            />
          </div>

          {role === "PENGURUS" ? (
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#166534] disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                Simpan Pengaturan
              </button>
            </div>
          ) : (
            <p className="text-xs text-[#5C6B61]">
              Hanya akun <strong>Pengurus Koperasi</strong> yang dapat mengubah identitas koperasi.
            </p>
          )}
        </form>

        {/* Backup & Import Database */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-[0_1px_3px_rgba(17,28,21,0.03)]">
            <div className="flex items-center gap-2 border-b border-[#EEF2ED] pb-3">
              <Database className="h-4 w-4 text-[#15803D]" />
              <h2 className="text-base font-semibold text-[#111C15]">
                Backup &amp; Import Database
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#425247]">
              Unduh seluruh data anggota, simpan pinjam, stok pupuk, setoran panen, dan buku kas ke file <code>.json</code> atau pulihkan kembali kapan saja.
            </p>

            {role === "PENGURUS" ? (
              <div className="mt-5 space-y-3">
                <a
                  href="/api/backup"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#166534]"
                >
                  <Download className="h-4 w-4" />
                  Unduh Backup Database (.json)
                </a>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileImport}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#DCE4DB] bg-[#F8FAF7] px-4 py-2.5 text-sm font-semibold text-[#111C15] hover:bg-[#EAF2EC] disabled:opacity-50"
                >
                  <Upload className="h-4 w-4 text-[#15803D]" />
                  Import / Pulihkan dari File (.json)
                </button>
              </div>
            ) : (
              <p className="mt-4 text-xs text-amber-700">
                Fitur backup &amp; restore khusus untuk akun Pengurus Koperasi.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-[0_1px_3px_rgba(17,28,21,0.03)]">
            <div className="flex items-center gap-2 border-b border-[#EEF2ED] pb-3">
              <Sliders className="h-4 w-4 text-amber-600" />
              <h2 className="text-base font-semibold text-[#111C15]">
                Reset Data Demo
              </h2>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#5C6B61]">
              Kembalikan seluruh data koperasi ke contoh awal untuk keperluan presentasi.
            </p>
            {role === "PENGURUS" && (
              <button
                type="button"
                disabled={isPending}
                onClick={handleReset}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Data Demo ke Awal
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
