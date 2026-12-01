export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatTanggal(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function computeRemainingLoan(amount: number, paidAmount: number): number {
  return Math.max(0, amount - paidAmount);
}

export const SUPPLY_CATEGORY_LABELS: Record<string, string> = {
  PUPUK: "Pupuk",
  BIBIT: "Bibit Unggul",
  OBAT: "Obat Tanaman",
};

export interface MemberShuInput {
  id: string;
  memberCode: string;
  name: string;
  savingsBalance: number;
  transactionVolume: number; // total panen + pengambilan pupuk
}

export interface MemberShuResult extends MemberShuInput {
  jasaModal: number;
  jasaUsaha: number;
  totalShu: number;
}

export function computeMemberSHU(
  members: MemberShuInput[],
  totalShuPool: number,
  modalPercent: number = 50
): MemberShuResult[] {
  const pool = Math.max(0, totalShuPool);
  const modalRatio = Math.min(100, Math.max(0, modalPercent)) / 100;
  const usahaRatio = 1 - modalRatio;

  const totalSavings = members.reduce((s, m) => s + Math.max(0, m.savingsBalance), 0);
  const totalVolume = members.reduce((s, m) => s + Math.max(0, m.transactionVolume), 0);

  return members.map((m) => {
    const jasaModal =
      totalSavings > 0
        ? Math.round((Math.max(0, m.savingsBalance) / totalSavings) * pool * modalRatio)
        : 0;
    const jasaUsaha =
      totalVolume > 0
        ? Math.round((Math.max(0, m.transactionVolume) / totalVolume) * pool * usahaRatio)
        : 0;
    return {
      ...m,
      jasaModal,
      jasaUsaha,
      totalShu: jasaModal + jasaUsaha,
    };
  });
}

export function matchesDateRange(
  isoDate: string,
  fromDate: string,
  toDate: string
): boolean {
  const day = isoDate.slice(0, 10);
  if (fromDate && day < fromDate) return false;
  if (toDate && day > toDate) return false;
  return true;
}
