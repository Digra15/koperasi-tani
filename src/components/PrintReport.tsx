"use client";

import { Sprout } from "lucide-react";
import { useCoopRole } from "./RoleContext";

export function PrintHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  const { user } = useCoopRole();
  const today = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="hidden print:block mb-6">
      <div className="flex items-center justify-between border-b-2 border-[#14532D] pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#15803D] text-white">
            <Sprout className="h-6 w-6" />
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight text-[#111C15]">
              KOPERASI TANI MAKMUR JAYA
            </p>
            <p className="text-xs text-[#425247]">
              Desa Sukamaju, Kec. Subang &middot; Jawa Barat
            </p>
          </div>
        </div>
        <div className="text-right text-xs text-[#425247]">
          <p className="font-semibold text-[#111C15]">{title}</p>
          <p>Dicetak: {today}</p>
          <p>Oleh: {user.name}</p>
        </div>
      </div>

      <div className="mt-3 rounded-lg bg-[#F0FDF4] px-3.5 py-2 text-xs font-medium text-[#166534]">
        {subtitle}
      </div>
    </div>
  );
}

export function PrintSignature() {
  return (
    <div className="hidden print:grid grid-cols-2 gap-12 pt-10 text-center text-xs text-[#425247] print-avoid-break">
      <div>
        <p>Dibuat oleh,</p>
        <p className="mt-1 font-semibold text-[#111C15]">
          Bendahara / Petugas Koperasi
        </p>
        <div className="mx-auto mt-14 w-44 border-b border-[#5C6B61]" />
      </div>
      <div>
        <p>Mengetahui,</p>
        <p className="mt-1 font-semibold text-[#111C15]">
          Ketua Koptan Makmur Jaya
        </p>
        <p className="mt-14 font-bold text-[#111C15]">H. Ahmad Fauzi</p>
      </div>
    </div>
  );
}
