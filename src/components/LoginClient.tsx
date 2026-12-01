"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Sprout, Lock, Mail, User, ShieldCheck, ArrowRight } from "lucide-react";
import { loginAction, registerAction } from "@/app/actions";

export function LoginClient() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function fillDemo(demoEmail: string) {
    setMode("login");
    setEmail(demoEmail);
    setPassword("koptan123");
    setError(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res =
        mode === "login"
          ? await loginAction({ email, password })
          : await registerAction({ name, email, password, role: "PETUGAS" });

      if (res.ok) {
        router.push("/");
        router.refresh();
      } else {
        setError(res.error ?? "Gagal memproses autentikasi.");
      }
    });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F3F6F2] p-4 sm:p-6">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-[#E0E7DF] bg-white shadow-xl lg:grid-cols-12">
        {/* Left Brand Panel */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-[#14532D] via-[#15803D] to-[#166534] p-8 text-white lg:col-span-5">
          <div>
            <div className="inline-flex items-center gap-2.5 rounded-2xl bg-white/10 px-3.5 py-2 backdrop-blur-xs">
              <Sprout className="h-5 w-5 text-emerald-200" />
              <span className="text-sm font-bold tracking-tight">
                Koptan Makmur Jaya
              </span>
            </div>

            <h1 className="mt-8 text-2xl font-bold leading-snug tracking-tight sm:text-3xl">
              Sistem Digital Koperasi Tani Desa
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-emerald-100/90">
              Catat simpan pinjam anggota, penyaluran pupuk subsidi, setoran
              hasil panen, hingga buku kas koperasi dalam satu tempat.
            </p>
          </div>

          <div className="mt-8 space-y-3 rounded-2xl bg-black/15 p-4 text-xs text-emerald-50">
            <div className="flex items-center gap-2 font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              <span>Akun Demo Siap Pakai</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              <button
                type="button"
                onClick={() => fillDemo("pengurus@koptan.id")}
                className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2 text-left transition hover:bg-white/20"
              >
                <div>
                  <p className="font-semibold text-white">Pengurus Koperasi</p>
                  <p className="text-[11px] text-emerald-100">
                    pengurus@koptan.id
                  </p>
                </div>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => fillDemo("gudang@koptan.id")}
                className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2 text-left transition hover:bg-white/20"
              >
                <div>
                  <p className="font-semibold text-white">Petugas Gudang</p>
                  <p className="text-[11px] text-emerald-100">
                    gudang@koptan.id
                  </p>
                </div>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 sm:p-10 lg:col-span-7">
          <div className="mb-6 inline-flex rounded-xl border border-[#DCE4DB] bg-[#F6F8F5] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors ${
                mode === "login"
                  ? "bg-white text-[#15803D] shadow-xs"
                  : "text-[#5C6B61] hover:text-[#111C15]"
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors ${
                mode === "register"
                  ? "bg-white text-[#15803D] shadow-xs"
                  : "text-[#5C6B61] hover:text-[#111C15]"
              }`}
            >
              Daftar Akun
            </button>
          </div>

          <h2 className="text-xl font-bold text-[#111C15]">
            {mode === "login"
              ? "Masuk ke Dashboard Koperasi"
              : "Buat Akun Pengurus / Petugas"}
          </h2>
          <p className="mt-1 text-sm text-[#5C6B61]">
            {mode === "login"
              ? "Masukkan email dan kata sandi akun Anda."
              : "Lengkapi data di bawah untuk mulai mengelola koperasi."}
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "register" && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#425247]">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#5C6B61]" />
                  <input
                    required
                    placeholder="Misal: Ibu Yuni Astuti"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE4DB] py-2.5 pl-10 pr-3.5 text-sm focus:border-[#15803D] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#425247]">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#5C6B61]" />
                <input
                  required
                  type="email"
                  placeholder="nama@koptan.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE4DB] py-2.5 pl-10 pr-3.5 text-sm focus:border-[#15803D] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#425247]">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#5C6B61]" />
                <input
                  required
                  type="password"
                  minLength={6}
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE4DB] py-2.5 pl-10 pr-3.5 text-sm focus:border-[#15803D] focus:outline-none"
                />
              </div>
            </div>

            {mode === "register" && (
              <p className="rounded-xl border border-[#DCE4DB] bg-[#F8FAF7] px-3.5 py-2.5 text-xs text-[#425247]">
                Akun baru otomatis terdaftar sebagai{" "}
                <strong>Petugas Gudang</strong>. Untuk akses penuh demo, gunakan tombol{" "}
                <em>Pengurus Koperasi</em> di panel kiri.
              </p>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#166534] disabled:opacity-50"
            >
              {isPending
                ? "Memproses..."
                : mode === "login"
                ? "Masuk Sekarang"
                : "Daftar & Masuk"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
