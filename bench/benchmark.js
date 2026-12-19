/* Benchmark Node.js — dipakai untuk data tabel & grafik di laporan.
 * Jalankan: node bench/benchmark.js   (hasil: bench/hasil.json) */
const { binarySearchIter: I, binarySearchRec: R, makeData } = require("../algorithms.js");
const sizes = [1, 10, 20, 50, 100, 250, 500, 1000, 2500, 5000, 7500, 10000, 50000, 100000, 500000, 1000000];
const now = () => Number(process.hrtime.bigint()) / 1e3;
function bench(fn, a, tg, reps) { let s = 0; for (let w = 0; w < 3; w++) for (const t of tg) s += fn(a, t); const t0 = now(); for (let r = 0; r < reps; r++) for (let i = 0; i < tg.length; i++) s += fn(a, tg[i]); const t1 = now(); if (s === .5) console.log(); return (t1 - t0) / (reps * tg.length) * 1000; }
const out = [];
for (const n of sizes) {
  const a = makeData(n), reps = Math.max(20, Math.floor(4e6 / (Math.log2(n + 1) + 1) / 64));
  const worst = [a[n - 1] + 1, a[0] - 1, a[n - 1] + 7, a[0] - 5]; let s = 99; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const avg = Array.from({ length: 64 }, () => a[Math.floor(rnd() * n)]), best = [a[(n - 1) >>> 1]], ri = (a, t) => R(a, t, 0, a.length - 1);
  for (const t of avg) if (I(a, t) !== ri(a, t) || a[I(a, t)] !== t) throw new Error("hasil berbeda");
  const row = { n };
  for (const [k, tg, m] of [["worst", worst, 16], ["avg", avg, 4], ["best", best, 8]]) {
    row[k + "_iter"] = [0, 1, 2].map(() => bench(I, a, tg, reps * m)).sort((x, y) => x - y)[1];
    row[k + "_rec"] = [0, 1, 2].map(() => bench(ri, a, tg, reps * m)).sort((x, y) => x - y)[1];
  }
  out.push(row); console.log(n, row.worst_iter.toFixed(1), row.worst_rec.toFixed(1));
}
require("fs").writeFileSync(__dirname + "/hasil.json", JSON.stringify(out, null, 1));
