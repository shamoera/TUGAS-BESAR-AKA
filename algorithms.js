/* algorithms.js — Algoritma pencarian + pembangkit data
 * Dipakai oleh app.js (browser) dan bench/benchmark.js (Node.js). */

/** Binary Search ITERATIF. Mengembalikan indeks, atau -1 jika tidak ada. Waktu O(log n), ruang O(1). */
function binarySearchIter(a, target) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (a[mid] === target) return mid;
    if (a[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}

/** Binary Search REKURSIF. Waktu O(log n), ruang O(log n) (stack rekursi). */
function binarySearchRec(a, target, lo, hi) {
  if (lo > hi) return -1;
  const mid = (lo + hi) >>> 1;
  if (a[mid] === target) return mid;
  if (a[mid] < target) return binarySearchRec(a, target, mid + 1, hi);
  return binarySearchRec(a, target, lo, mid - 1);
}
const binarySearchRecWrap = (a, t) => binarySearchRec(a, t, 0, a.length - 1);

/** Linear Search (pembanding saja). Waktu O(n). */
function linearSearch(a, target) {
  for (let i = 0; i < a.length; i++) if (a[i] === target) return i;
  return -1;
}

/** Versi bertrace (untuk visualisasi langkah). Mengembalikan {index, steps:[{lo,hi,mid,val,aksi,depth}]} */
function traceIter(a, target) {
  const steps = []; let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1, v = a[mid];
    const aksi = v === target ? "ditemukan" : v < target ? "lo = mid + 1" : "hi = mid - 1";
    steps.push({ lo, hi, mid, val: v, aksi, depth: 1 });
    if (v === target) return { index: mid, steps };
    if (v < target) lo = mid + 1; else hi = mid - 1;
  }
  return { index: -1, steps };
}
function traceRec(a, target, lo = 0, hi = a.length - 1, depth = 1, steps = []) {
  if (lo > hi) { steps.push({ lo, hi, mid: null, val: null, aksi: "lo > hi: tidak ditemukan", depth }); return { index: -1, steps }; }
  const mid = (lo + hi) >>> 1, v = a[mid];
  const aksi = v === target ? "ditemukan" : v < target ? "panggil (mid+1, hi)" : "panggil (lo, mid-1)";
  steps.push({ lo, hi, mid, val: v, aksi, depth });
  if (v === target) return { index: mid, steps };
  return v < target ? traceRec(a, target, mid + 1, hi, depth + 1, steps) : traceRec(a, target, lo, mid - 1, depth + 1, steps);
}

/** Data jumlah penduduk SIMULASI: n nilai unik, terurut menaik, rentang ±50 ribu s.d. ±12 juta. */
function makeData(n) {
  let s = 12345; const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const a = new Int32Array(n); let v = 50000; const step = Math.max(1, Math.floor(1.2e7 / n) * 2);
  for (let i = 0; i < n; i++) { v += 1 + Math.floor(r() * step); a[i] = v; }
  return a;
}

if (typeof module !== "undefined") module.exports = { binarySearchIter, binarySearchRec, binarySearchRecWrap, linearSearch, traceIter, traceRec, makeData };
