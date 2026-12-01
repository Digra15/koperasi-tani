import assert from "node:assert/strict";
import {
  computeMemberSHU,
  computeRemainingLoan,
  formatRupiah,
  matchesDateRange,
} from "./format";

assert.equal(computeRemainingLoan(5000000, 2000000), 3000000);
assert.equal(computeRemainingLoan(4000000, 4500000), 0);
assert.ok(formatRupiah(150000).includes("150.000"));

// SHU calculation distributes proportionally
const shu = computeMemberSHU(
  [
    { id: "1", memberCode: "KT-001", name: "A", savingsBalance: 1000, transactionVolume: 3000 },
    { id: "2", memberCode: "KT-002", name: "B", savingsBalance: 3000, transactionVolume: 1000 },
  ],
  1000000,
  50
);
assert.equal(shu[0].jasaModal, 125000);
assert.equal(shu[0].jasaUsaha, 375000);
assert.equal(shu[0].totalShu, 500000);
assert.equal(shu[1].totalShu, 500000);

// Date range filter
assert.equal(matchesDateRange("2026-12-01T10:00:00Z", "2026-12-01", "2026-12-31"), true);
assert.equal(matchesDateRange("2026-11-30T10:00:00Z", "2026-12-01", ""), false);

console.log("Semua self-check koperasi lolos!");
