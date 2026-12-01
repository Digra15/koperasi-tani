"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition, ReactNode } from "react";
import {
  Home,
  Users,
  Wallet,
  Package,
  Wheat,
  BookOpen,
  Award,
  Settings,
  Sprout,
  LayoutGrid,
  X,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { useCoopRole } from "./RoleContext";
import { logoutAction } from "@/app/actions";

const NAV_ITEMS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/anggota", label: "Anggota Petani", icon: Users },
  { href: "/simpanan", label: "Simpan Pinjam", icon: Wallet },
  { href: "/pupuk", label: "Pupuk & Bibit", icon: Package },
  { href: "/panen", label: "Hasil Panen", icon: Wheat },
  { href: "/kas", label: "Buku Kas", icon: BookOpen },
  { href: "/shu", label: "Pembagian SHU", icon: Award },
  { href: "/pengaturan", label: "Pengaturan", icon: Settings },
];

const MOBILE_PRIMARY_TABS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/anggota", label: "Anggota", icon: Users },
  { href: "/simpanan", label: "Simpanan", icon: Wallet },
  { href: "/pupuk", label: "Pupuk", icon: Package },
];

const MOBILE_MORE_ITEMS = [
  { href: "/panen", label: "Hasil Panen", desc: "Catat setoran panen anggota", icon: Wheat },
  { href: "/kas", label: "Buku Kas", desc: "Uang masuk, keluar & PDF", icon: BookOpen },
  { href: "/shu", label: "Pembagian SHU", desc: "Hitung Sisa Hasil Usaha", icon: Award },
  { href: "/pengaturan", label: "Pengaturan", desc: "Profil koperasi & backup", icon: Settings },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { user, role } = useCoopRole();

  const currentNav = NAV_ITEMS.find((item) =>
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
  );
  const isMoreActive = MOBILE_MORE_ITEMS.some((item) =>
    pathname.startsWith(item.href)
  );

  function handleLogout() {
    startTransition(async () => {
      await logoutAction();
    });
  }

  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E2E8E1] bg-white/95 backdrop-blur-sm lg:block print:hidden">
        <div className="sticky top-0 flex h-screen flex-col justify-between p-4">
          <div>
            <Link
              href="/"
              className="group mb-7 flex items-center gap-3 px-2 py-1"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#14532D] to-[#15803D] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
                <Sprout className="h-5 w-5" />
              </div>
              <div>
                <p className="text-base font-bold tracking-tight text-[#111C15]">
                  Koptan Makmur
                </p>
                <p className="text-xs text-[#5C6B61]">Koperasi Tani Desa</p>
              </div>
            </Link>

            <nav className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                      active
                        ? "bg-gradient-to-r from-[#15803D] to-[#166534] text-white shadow-sm"
                        : "text-[#425247] hover:translate-x-0.5 hover:bg-[#EAF2EC] hover:text-[#111C15]"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                        active ? "scale-105" : "group-hover:scale-110"
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Desktop User Card */}
          <div className="space-y-2.5 rounded-2xl border border-[#E2E8E1] bg-gradient-to-b from-[#FAFBF9] to-[#F3F7F4] p-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#15803D] to-[#166534] text-xs font-bold text-white shadow-xs">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#111C15]">
                  {user.name}
                </p>
                <p className="truncate text-[11px] text-[#5C6B61]">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isPending}
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#DCE4DB] bg-white px-3 py-1.5 text-xs font-semibold text-[#425247] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col pb-24 lg:pb-0">
        {/* Top App Bar (Native Mobile App Header on <lg, Clean Header on Desktop) */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E2E8E1] bg-white/90 px-4 backdrop-blur-md sm:h-16 sm:px-6 print:hidden">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#14532D] to-[#15803D] text-white shadow-xs lg:hidden"
            >
              <Sprout className="h-4 w-4" />
            </Link>
            <div>
              <p className="text-sm font-bold text-[#111C15] lg:hidden">
                {currentNav?.label ?? "Koptan Makmur"}
              </p>
              <div className="hidden items-center gap-2 lg:flex">
                <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                <p className="text-sm font-medium text-[#5C6B61]">
                  Desa Sukamaju &middot; Koperasi Kelompok Tani
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-1 text-xs font-semibold text-[#15803D]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {role === "PENGURUS" ? "Pengurus Koperasi" : "Petugas Gudang"}
            </span>
            <span className="sm:hidden">
              {role === "PENGURUS" ? "Pengurus" : "Petugas"}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* Mobile Native Bottom Sheet ("Menu Lainnya") */}
      {moreSheetOpen && (
        <div className="fixed inset-0 z-50 flex items-end lg:hidden print:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMoreSheetOpen(false)}
          />
          <div className="animate-sheet-up relative z-10 w-full rounded-t-3xl bg-white px-5 pb-8 pt-3 shadow-2xl">
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[#DCE4DB]" />

            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#15803D] to-[#166534] text-sm font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-bold text-[#111C15]">
                    {user.name}
                  </p>
                  <p className="text-xs text-[#5C6B61]">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMoreSheetOpen(false)}
                className="rounded-full bg-[#F6F8F5] p-2 text-[#5C6B61]"
                aria-label="Tutup menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              {MOBILE_MORE_ITEMS.map((item) => {
                const active = pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreSheetOpen(false)}
                    className={`flex items-center gap-3.5 rounded-2xl border p-3.5 transition active:scale-[0.98] ${
                      active
                        ? "border-[#BBF7D0] bg-[#F0FDF4]"
                        : "border-[#E8EDE7] bg-[#FAFBF9]"
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        active
                          ? "bg-[#15803D] text-white"
                          : "bg-white text-[#15803D] shadow-xs"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#111C15]">
                        {item.label}
                      </p>
                      <p className="text-xs text-[#5C6B61]">{item.desc}</p>
                    </div>
                  </Link>
                );
              })}
            </div>

            <button
              type="button"
              disabled={isPending}
              onClick={handleLogout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 py-3 text-sm font-semibold text-red-700 active:scale-[0.98] disabled:opacity-50"
            >
              <LogOut className="h-4 w-4" />
              Keluar dari Akun
            </button>
          </div>
        </div>
      )}

      {/* Native Mobile Bottom Navigation Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E2E8E1] bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_24px_rgba(17,28,21,0.06)] backdrop-blur-md lg:hidden print:hidden">
        <div className="grid grid-cols-5 px-1.5 py-1.5">
          {MOBILE_PRIMARY_TABS.map((tab) => {
            const active =
              tab.href === "/"
                ? pathname === "/"
                : pathname.startsWith(tab.href);
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                onClick={() => setMoreSheetOpen(false)}
                className="flex flex-col items-center justify-center gap-1 py-1 transition-transform active:scale-95"
              >
                <div
                  className={`flex h-8 w-12 items-center justify-center rounded-full transition-colors ${
                    active
                      ? "bg-[#DCFCE7] text-[#15803D]"
                      : "text-[#5C6B61]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span
                  className={`text-[11px] font-semibold ${
                    active ? "text-[#15803D]" : "text-[#5C6B61]"
                  }`}
                >
                  {tab.label}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreSheetOpen((v) => !v)}
            className="flex flex-col items-center justify-center gap-1 py-1 transition-transform active:scale-95"
          >
            <div
              className={`flex h-8 w-12 items-center justify-center rounded-full transition-colors ${
                moreSheetOpen || isMoreActive
                  ? "bg-[#DCFCE7] text-[#15803D]"
                  : "text-[#5C6B61]"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </div>
            <span
              className={`text-[11px] font-semibold ${
                moreSheetOpen || isMoreActive
                  ? "text-[#15803D]"
                  : "text-[#5C6B61]"
              }`}
            >
              Lainnya
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}
