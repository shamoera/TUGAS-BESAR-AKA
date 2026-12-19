/* app.js — logika antarmuka: data, benchmark, tabel, grafik, jejak langkah, ekspor CSV */
"use strict";
const $ = id => document.getElementById(id);
const PROV = ["Aceh","Sumatera Utara","Sumatera Barat","Riau","Jambi","Sumatera Selatan","Bengkulu","Lampung","Kep. Bangka Belitung","Kepulauan Riau","DKI Jakarta","Jawa Barat","Jawa Tengah","DI Yogyakarta","Jawa Timur","Banten","Bali","Nusa Tenggara Barat","Nusa Tenggara Timur","Kalimantan Barat","Kalimantan Tengah","Kalimantan Selatan","Kalimantan Timur","Kalimantan Utara","Sulawesi Utara","Sulawesi Tengah","Sulawesi Selatan","Sulawesi Tenggara","Gorontalo","Sulawesi Barat","Maluku","Maluku Utara","Papua Barat","Papua","Papua Selatan","Papua Tengah","Papua Pegunungan","Papua Barat Daya"];
const NM = { worst: "Terburuk", avg: "Rata-rata", best: "Terbaik" };
const rows = []; let csvData = null; let view = "worst";
const fmt = x => x.toLocaleString("id-ID", { maximumFractionDigits: 1 });
const recWrap = binarySearchRecWrap;

/* ---------- Data ---------- */
function simLabel(i) { return { wilayah: PROV[(i * 7) % PROV.length], tahun: 2010 + (i % 15) }; }
/* sample=true: ambil n nilai berjarak merata dari data asli (representatif, untuk benchmark);
   sample=false: n data pertama (indeks sesuai label wilayah, untuk pencarian satu data). */
function getArray(n, sample) {
  if (!csvData) return makeData(n);
  const v = csvData.vals, len = v.length; n = Math.min(n, len);
  if (!sample || n >= len) return v.subarray(0, n);
  const o = new Int32Array(n); for (let i = 0; i < n; i++) o[i] = v[Math.floor(i * len / n)];
  return o;
}
function labelOf(i) { return csvData ? csvData.recs[i] : simLabel(i); }
function maxN() { return csvData ? csvData.vals.length : 2000000; }
function fromRecs(out) { out.sort((a, b) => a.jumlah - b.jumlah); return { vals: Int32Array.from(out.map(o => o.jumlah)), recs: out }; }
function parseCSV(text) {
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    const p = line.split(/[;,\t]/).map(s => s.trim().replace(/^"|"$/g, ""));
    if (p.length < 3) continue;
    const jml = parseInt(p[p.length - 1].replace(/[.\s]/g, ""), 10);
    if (isNaN(jml)) continue; // lewati header / baris rusak
    out.push({ wilayah: p[0], tahun: p[1], jumlah: jml });
  }
  return fromRecs(out);
}
function renderData() {
  let info, sample, n;
  if (csvData) { n = csvData.vals.length; const asal = $("src").value === "bps" ? "Data BPS 2025 (Jumlah Penduduk Menurut Provinsi, Generasi, dan Jenis Kelamin; 38 provinsi × 6 generasi × 2 jenis kelamin)" : "Data CSV"; sample = csvData.recs.slice(0, 15).map((r, i) => [i, r.wilayah, r.tahun, r.jumlah]); info = `${asal} dimuat: ${n.toLocaleString("id-ID")} baris, sudah diurutkan menaik berdasarkan jumlah penduduk. Ukuran input maksimum = ${n.toLocaleString("id-ID")}.`; }
  else { const a = makeData(570); sample = Array.from(a.slice(0, 15), (v, i) => [i, simLabel(i).wilayah, simLabel(i).tahun, v]); info = "Data simulasi: jumlah penduduk unik, terurut menaik, rentang ±50 ribu – ±12 juta jiwa. Label wilayah/tahun hanya ilustrasi. Ukuran input bebas (1 – 2.000.000)."; }
  $("dinfo").textContent = info;
  $("dtb").innerHTML = sample.map(r => `<tr><td>${r[0]}</td><td class="l">${r[1]}</td><td>${r[2]}</td><td>${Number(r[3]).toLocaleString("id-ID")}</td></tr>`).join("");
}
function useData(d) { csvData = d; renderData(); const m = d.vals.length; $("n1").value = Math.min(1000, m); $("sz").value = [1, 5, 10, 25, 50, 100, 200, 300, 455, 1000, 5000, 10000].filter(x => x < m).concat(m).join(","); }
$("src").onchange = () => {
  const v = $("src").value; $("csvBox").style.display = v === "csv" ? "" : "none";
  if (v === "sim") { csvData = null; renderData(); $("sz").value = "1,10,100,500,1000,2500,5000,7500,10000"; }
  else if (v === "bps") useData(fromRecs(BPS_2025.map(r => ({ wilayah: r[0], tahun: r[1], jumlah: r[2] }))));
};
$("file").onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  const d = parseCSV(await f.text());
  if (!d.vals.length) { $("dinfo").textContent = "CSV tidak valid. Format: wilayah,tahun,jumlah (kolom terakhir berupa angka)."; return; }
  useData(d);
};

/* ---------- Benchmark ---------- */
function targets(a, k) {
  const n = a.length;
  if (k === "worst") return [a[n - 1] + 1, a[0] - 1, a[n - 1] + 7, a[0] - 5];
  if (k === "best") return [a[(n - 1) >>> 1]];
  let s = 99; const t = [];
  for (let i = 0; i < 64; i++) { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; t.push(a[Math.floor(s / 0x7fffffff * n)]); }
  return t;
}
function bench(fn, a, tg, reps) {
  let k = 0;
  for (let w = 0; w < 2; w++) for (const t of tg) k += fn(a, t);
  const t0 = performance.now();
  for (let r = 0; r < reps; r++) for (let i = 0; i < tg.length; i++) k += fn(a, tg[i]);
  const t1 = performance.now(); if (k === .5) console.log(k);
  return (t1 - t0) * 1e6 / (reps * tg.length);
}
const median = f => [f(), f(), f()].sort((x, y) => x - y)[1];

function render() {
  const tb = $("tb");
  tb.innerHTML = rows.length ? rows.slice().sort((a, b) => a.k === b.k ? a.n - b.n : a.k < b.k ? -1 : 1).map(r =>
    `<tr><td>${r.n.toLocaleString("id-ID")}</td><td class="l">${NM[r.k]}</td><td>${r.i == null ? "–" : fmt(r.i)}</td><td>${r.r == null ? "–" : fmt(r.r)}</td><td>${r.l == null ? "–" : fmt(r.l)}</td><td>${r.i && r.r ? (r.r / r.i).toFixed(2) + "×" : "–"}</td><td>${Math.log2(r.n).toFixed(2)}</td></tr>`).join("")
    : '<tr><td colspan="7" class="l mu">Belum ada hasil. Klik "Jalankan perbandingan".</td></tr>';
  draw();
}
function draw() {
  const c = $("cv"), dpr = window.devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight;
  c.width = W * dpr; c.height = H * dpr; const x = c.getContext("2d"); x.scale(dpr, dpr); x.clearRect(0, 0, W, H);
  const st = getComputedStyle(document.documentElement), tx = st.getPropertyValue("--mu"), bd = st.getPropertyValue("--bd");
  const L = 56, R = 14, T = 12, B = 34, pw = W - L - R, ph = H - T - B;
  const pts = rows.filter(r => r.k === view).sort((a, b) => a.n - b.n);
  if (!pts.length) { x.fillStyle = tx; x.font = "14px system-ui"; x.textAlign = "center"; x.fillText("Belum ada data untuk skenario " + NM[view].toLowerCase() + ". Jalankan perbandingan dulu.", W / 2, H / 2); return; }
  const ns = pts.map(p => p.n), mx = Math.max(...ns), mn = Math.min(...ns); let ym = 0;
  pts.forEach(p => { ym = Math.max(ym, p.i || 0, p.r || 0, p.l || 0); }); ym *= 1.1;
  const lg = mx / Math.max(mn, 1) > 200, l0 = Math.log10(Math.max(mn, 1)), l1 = Math.log10(mx);
  const X = n => L + (lg ? (Math.log10(n) - l0) / ((l1 - l0) || 1) : (n - mn) / ((mx - mn) || 1)) * pw, Y = v => T + ph - (v / ym) * ph;
  x.strokeStyle = bd; x.fillStyle = tx; x.font = "11px system-ui"; x.lineWidth = 1; x.textAlign = "right";
  for (let i = 0; i <= 4; i++) { const v = ym * i / 4, y = Y(v); x.beginPath(); x.moveTo(L, y); x.lineTo(W - R, y); x.stroke(); x.fillText(Math.round(v), L - 6, y + 4); }
  x.textAlign = "center"; const seen = [...new Set(ns)], step = Math.ceil(seen.length / 8);
  seen.forEach((n, i) => { if (i % step === 0 || i === seen.length - 1) x.fillText(n >= 1e6 ? n / 1e6 + "M" : n >= 1000 ? n / 1000 + "k" : n, X(n), H - 14); });
  if (lg) x.fillText("(skala log pada sumbu X)", W / 2, H - 2);
  for (const [key, v] of [["i", "--c1"], ["r", "--c2"], ["l", "--c3"]]) {
    const q = pts.filter(p => p[key] != null); if (!q.length) continue; const col = st.getPropertyValue(v);
    x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 2; x.beginPath();
    q.forEach((p, i) => i ? x.lineTo(X(p.n), Y(p[key])) : x.moveTo(X(p.n), Y(p[key]))); x.stroke();
    q.forEach(p => { x.beginPath(); x.arc(X(p.n), Y(p[key]), 3.5, 0, 7); x.fill(); });
  }
}
$("run").onclick = async () => {
  const doI = $("cI").checked, doR = $("cR").checked, doL = $("cL").checked;
  if (!doI && !doR && !doL) { $("st").textContent = "Pilih minimal satu algoritma."; return; }
  const sizes = [...new Set($("sz").value.split(",").map(s => parseInt(s.trim(), 10)).filter(n => n >= 1 && n <= maxN()))].sort((a, b) => a - b);
  if (!sizes.length) { $("st").textContent = `Masukkan ukuran input valid (1 – ${maxN().toLocaleString("id-ID")}).`; return; }
  const k = $("sc").value, reps = Math.max(100, Math.min(2e6, parseInt($("rp").value, 10) || 20000));
  $("run").disabled = true;
  for (const n of sizes) {
    $("st").textContent = "Mengukur n = " + n.toLocaleString("id-ID") + " …"; await new Promise(r => setTimeout(r, 20));
    const a = getArray(n, true), tg = targets(a, k), len = a.length;
    const i = doI ? median(() => bench(binarySearchIter, a, tg, reps)) : null;
    const r = doR ? median(() => bench(recWrap, a, tg, reps)) : null;
    const l = doL ? median(() => bench(linearSearch, a, tg, Math.max(3, Math.min(reps, Math.floor(2e6 / len))))) : null;
    const row = { n: len, k, i, r, l }, j = rows.findIndex(x => x.n === len && x.k === k);
    if (j >= 0) rows[j] = row; else rows.push(row);
    view = k; document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.k === k)); render();
  }
  $("st").textContent = "Selesai."; $("run").disabled = false;
};
$("clr").onclick = () => { rows.length = 0; render(); $("st").textContent = ""; };
$("tabs").onclick = e => { if (!e.target.dataset.k) return; view = e.target.dataset.k; document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b === e.target)); draw(); };
$("exp").onclick = () => {
  if (!rows.length) { $("st").textContent = "Belum ada hasil untuk diekspor."; return; }
  const csv = "n,skenario,iteratif_ns,rekursif_ns,linear_ns\n" + rows.map(r => [r.n, NM[r.k], r.i ?? "", r.r ?? "", r.l ?? ""].join(",")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "hasil_running_time.csv"; a.click();
};

/* ---------- Cari satu data + jejak ---------- */
const nOf = () => Math.max(1, Math.min(maxN(), parseInt($("n1").value, 10) || 1));
$("pick").onclick = () => { const a = getArray(nOf(), false); $("q").value = a[Math.floor(Math.random() * a.length)]; };
$("pickN").onclick = () => { const a = getArray(nOf(), false); $("q").value = a[a.length - 1] + 1; };
const stepRows = s => s.map(t => `<tr><td>${t.depth}</td><td>${t.lo}</td><td>${t.hi}</td><td>${t.mid ?? "–"}</td><td>${t.val == null ? "–" : t.val.toLocaleString("id-ID")}</td><td class="l ${t.aksi === "ditemukan" ? "hit" : ""}">${t.aksi}</td></tr>`).join("");
$("go").onclick = () => {
  const a = getArray(nOf(), false), n = a.length, t = parseInt($("q").value, 10), rs = $("rs");
  rs.style.display = "block";
  if (isNaN(t)) { rs.textContent = "Masukkan jumlah penduduk yang dicari."; $("tr").style.display = "none"; return; }
  const ti = traceIter(a, t), tr = traceRec(a, t);
  const t0 = performance.now(); for (let i = 0; i < 1000; i++) binarySearchIter(a, t); const ni = (performance.now() - t0) * 1e3;
  const t1 = performance.now(); for (let i = 0; i < 1000; i++) recWrap(a, t); const nr = (performance.now() - t1) * 1e3;
  const head = ti.index < 0 ? `Data <b>${t.toLocaleString("id-ID")}</b> tidak ditemukan di antara ${n.toLocaleString("id-ID")} data.`
    : `Ditemukan pada indeks <b>${ti.index}</b>: ${labelOf(ti.index).wilayah}, tahun ${labelOf(ti.index).tahun}, ${a[ti.index].toLocaleString("id-ID")} jiwa.`;
  rs.innerHTML = head + `<div class="kpi"><div><b>${ti.steps.length}</b>langkah iteratif</div><div><b>${tr.steps.length}</b>kedalaman rekursi</div><div><b>${Math.floor(Math.log2(n)) + 1}</b>batas ⌊log₂ n⌋+1</div><div><b>${fmt(ni)} / ${fmt(nr)} ns</b>iteratif / rekursif</div></div>` + (ti.index === tr.index ? "" : "<br>PERINGATAN: hasil berbeda.");
  $("tr").style.display = ""; $("ti").innerHTML = stepRows(ti.steps); $("trc").innerHTML = stepRows(tr.steps);
};
$("theme").onclick = () => { const d = document.documentElement, dark = getComputedStyle(d).getPropertyValue("--bg").trim() === "#12151f"; d.dataset.theme = dark ? "light" : "dark"; draw(); };
addEventListener("resize", draw); $("src").value = "bps"; $("src").onchange(); render();
