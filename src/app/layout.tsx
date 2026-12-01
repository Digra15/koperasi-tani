import type { Metadata } from "next";
import { Suspense, ReactNode } from "react";
import { connection } from "next/server";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { RoleProvider } from "@/components/RoleContext";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Koptan Makmur Jaya — Aplikasi Koperasi Tani",
  description:
    "Aplikasi pencatatan anggota petani, simpan pinjam, penyaluran pupuk subsidi, buku kas, dan hasil panen koperasi.",
};

async function AuthShell({ children }: { children: ReactNode }) {
  await connection();
  const user = await getCurrentUser();
  if (!user) {
    return <>{children}</>;
  }
  return (
    <RoleProvider user={user}>
      <AppShell>{children}</AppShell>
    </RoleProvider>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full bg-[#F6F8F5] text-[#111C15]">
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center text-sm text-[#5C6B61]">
              Memuat aplikasi koperasi...
            </div>
          }
        >
          <AuthShell>{children}</AuthShell>
        </Suspense>
      </body>
    </html>
  );
}
