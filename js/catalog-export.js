// Product list PDF (Price List tab): code, photo, description, USPs and price, laid out like the Kerovit proposal.
import { inr, round2, fmtDate, todayISO, productLabel, sizeOf, loadImageScaled } from "./common.js";
import { imageURL, COLLECTIONS } from "./store.js";
import { fontData } from "./pdf-export.js";
import { uspFor } from "./usps.js";

const W = 595.28, H = 841.89, M = 24, PAD = 4, PHOTO = 62;
const NAVY = [31, 72, 124], LIGHT = [221, 232, 245], INK = [20, 28, 38], LINE = [120, 140, 165], WHITE = [255, 255, 255];

/** products: list in price-list order; disc: discount % on MRP (0 = MRP only) */
export async function buildCatalog(products, disc, onProgress = () => {}) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
  const f = await fontData();
  doc.addFileToVFS("Carlito-Regular.ttf", f.reg); doc.addFont("Carlito-Regular.ttf", "Carlito", "normal");
  doc.addFileToVFS("Carlito-Bold.ttf", f.bold); doc.addFont("Carlito-Bold.ttf", "Carlito", "bold");
  doc.setProperties({ title: "Kerovit Product List", creator: "Kerovit Quotation Maker" });
  doc.setLineWidth(0.5);

  const font = (style, size, color = INK) => { doc.setFont("Carlito", style); doc.setFontSize(size); doc.setTextColor(...color); };
  const bar = (x, y, w, h, rgb) => { doc.setFillColor(...rgb); doc.rect(x, y, w, h, "F"); };

  const cols = [["PRODUCT CODE", 80], ["PRODUCT IMAGE", 74], ["PRODUCT DESCRIPTION", 112], ["Core Technical & Performance USPs", 190], ["MRP", 52],
    ...(disc ? [["DISC. %", 34], ["RATE AFTER DISC.", 54]] : [])];
  const k = (W - 2 * M) / cols.reduce((a, c) => a + c[1], 0), xs = [M];
  for (const c of cols) { c[1] *= k; xs.push(xs[xs.length - 1] + c[1]); }
  const mid = (i) => xs[i] + cols[i][1] / 2;
  // lines: [text, style, size], centred as one block in the cell
  const wrap = (text, style, size, i) => { font(style, size); return doc.splitTextToSize(String(text), cols[i][1] - 2 * PAD).map((t) => [t, style, size]); };
  const height = (ls) => ls.reduce((a, l) => a + l[2] * 1.18, 0);
  const put = (ls, i, y, h, color) => {
    let ty = y + (h - height(ls)) / 2;
    for (const [t, style, size] of ls) { font(style, size, color); doc.text(t, mid(i), ty + size * 0.9, { align: "center" }); ty += size * 1.18; }
  };
  /** codes and amounts stay on one line: they shrink until they fit */
  const oneLine = (t, i, y, h) => {
    font("bold", 8.5);
    const size = Math.min(8.5, 8.5 * (cols[i][1] - 4) / doc.getTextWidth(t));
    put([[t, "bold", size]], i, y, h);
  };

  let y = M;
  const grid = (h) => { doc.setDrawColor(...LINE); cols.forEach((c, i) => doc.rect(xs[i], y, c[1], h, "S")); };
  const header = () => { bar(M, y, W - 2 * M, 24, NAVY); cols.forEach((c, i) => put(wrap(c[0], "bold", 7.6, i), i, y, 24, WHITE)); grid(24); y += 24; };
  const section = (t) => { bar(M, y, W - 2 * M, 16, LIGHT); font("bold", 9, NAVY); doc.text(t, W / 2, y + 11.2, { align: "center" }); doc.setDrawColor(...LINE); doc.rect(M, y, W - 2 * M, 16, "S"); y += 16; };

  // first page: logos and title bar
  const kaj = await loadImageScaled("assets/logo-kajaria.png", 900, "image/png");
  const ker = await loadImageScaled("assets/logo-kerovit.png", 900, "image/png", 1, { l: 0.07529, t: 0.23058, r: 0.06354, b: 0.24236 });
  if (kaj) doc.addImage(kaj.dataURL, "PNG", M, y + 5, 24 * kaj.w / kaj.h, 24, "kaj", "FAST");
  if (ker) doc.addImage(ker.dataURL, "PNG", W - M - 36 * ker.w / ker.h, y, 36 * ker.w / ker.h, 36, "ker", "FAST");
  y += 44;
  bar(M, y, W - 2 * M, 30, NAVY);
  font("bold", 14, WHITE); doc.text("KEROVIT PRODUCT LIST", W / 2, y + 14, { align: "center" });
  font("normal", 8.5, WHITE);
  doc.text(`${products.length} product${products.length === 1 ? "" : "s"}  |  ${fmtDate(todayISO())}  |  ${disc ? "MRP and rates" : "MRP"} in ₹, GST extra`, W / 2, y + 24.5, { align: "center" });
  y += 30;
  header();

  const photos = new Map();   // the same photo is loaded and stored once
  const photo = (p) => {
    if (p?.image && !photos.has(p.image)) photos.set(p.image, imageURL(p).then((u) => loadImageScaled(u, 260, "image/jpeg", 0.8)));
    return photos.get(p?.image);
  };
  let group = "";
  for (let n = 0; n < products.length; n++) {
    for (let i = n; i < n + 12; i++) photo(products[i]);   // the next photos load while this page is drawn
    const p = products[n], u = uspFor(p), size = sizeOf(p);
    const name = [...wrap(productLabel(p), "bold", 8, 2), ...(size ? wrap(size, "normal", 7.4, 2) : [])];
    const usp = [...wrap(u.head + ".", "bold", 7.8, 3), ...wrap(u.text, "normal", 7.4, 3)];
    const h = Math.max(PHOTO + 6, height(name) + 8, height(usp) + 8);
    const g = [COLLECTIONS[p.collection] || p.collection, p.category].filter(Boolean).join("  |  ");
    if (y + h + (g !== group ? 16 : 0) > H - M - 8) { doc.addPage(); y = M; header(); if (g === group) section(g); }
    if (g !== group) { section(g); group = g; }

    oneLine(p.code, 0, y, h); put(name, 2, y, h); put(usp, 3, y, h);
    oneLine("₹" + inr(p.mrp), 4, y, h);
    if (disc) { oneLine(String(disc), 5, y, h); oneLine("₹" + inr(round2(p.mrp * (1 - disc / 100))), 6, y, h); }
    const img = await photo(p);
    if (img) {
      const s = Math.min((cols[1][1] - 6) / img.w, PHOTO / img.h), w = img.w * s, ih = img.h * s;
      doc.addImage(img.dataURL, "JPEG", mid(1) - w / 2, y + (h - ih) / 2, w, ih, "p" + p.image, "FAST");
    }
    grid(h);
    y += h;
    if (n % 10 === 0) { onProgress(n, products.length); await new Promise((r) => setTimeout(r)); }   // keeps the page responsive
  }
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i); font("normal", 7.5, [110, 120, 132]);
    doc.text(`Page ${i} of ${pages}`, W - M, H - 12, { align: "right" });
  }
  return doc.output("blob");
}
