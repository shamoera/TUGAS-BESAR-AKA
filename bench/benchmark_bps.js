/* Benchmark pada DATA BPS 2025 (455 baris). Jalankan: node bench/benchmark_bps.js  (hasil: bench/hasil_bps.json)
 * Untuk ukuran n < 455, data diambil berjarak merata dari data terurut (representatif). */
const { binarySearchIter: I, binarySearchRec: R } = require("../algorithms.js");
const BPS = require("../data/bps_2025.js");
const full = Int32Array.from(BPS.map(r => r[2])).sort();
const sizes = [1, 5, 10, 25, 50, 100, 200, 300, 455];
const now = () => Number(process.hrtime.bigint()) / 1e3;
function bench(fn, a, tg, reps) { let s = 0; for (let w = 0; w < 3; w++) for (const t of tg) s += fn(a, t); const t0 = now(); for (let r = 0; r < reps; r++) for (let i = 0; i < tg.length; i++) s += fn(a, tg[i]); const t1 = now(); if (s === .5) console.log(); return (t1 - t0) / (reps * tg.length) * 1000; }
const ri = (a, t) => R(a, t, 0, a.length - 1), out = [];
for (const n of sizes) {
  const a = n >= full.length ? full : Int32Array.from({ length: n }, (_, i) => full[Math.floor(i * full.length / n)]);
  const worst = [a[n - 1] + 1, a[0] - 1, a[n - 1] + 7, a[0] - 5], best = [a[(n - 1) >>> 1]];
  let s = 99; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const avg = Array.from({ length: 64 }, () => a[Math.floor(rnd() * n)]);
  for (const t of avg) if (I(a, t) < 0 || ri(a, t) < 0 || a[I(a, t)] !== a[ri(a, t)]) throw new Error("hasil berbeda");
  const row = { n }, reps = 60000;
  for (const [k, tg, m] of [["worst", worst, 16], ["avg", avg, 4], ["best", best, 16]]) {
    row[k + "_iter"] = [0, 1, 2].map(() => bench(I, a, tg, reps * m)).sort((x, y) => x - y)[1];
    row[k + "_rec"] = [0, 1, 2].map(() => bench(ri, a, tg, reps * m)).sort((x, y) => x - y)[1];
  }
  out.push(row); console.log(n, row.worst_iter.toFixed(1), row.worst_rec.toFixed(1));
}
require("fs").writeFileSync(__dirname + "/hasil_bps.json", JSON.stringify(out, null, 1));
