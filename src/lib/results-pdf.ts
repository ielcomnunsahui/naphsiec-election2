import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { candidatePhotoUrl } from "@/lib/candidate-photo";

interface ResultRow {
  candidate_id: string;
  candidate_name: string;
  photo_url: string | null;
  vote_count: number;
}

interface PositionGroup {
  id: string;
  name: string;
  total: number;
  rows: ResultRow[];
}

export interface ElectionMeta {
  title: string;
  startAt?: string | null;
  endAt?: string | null;
}

function formatDateRange(startAt?: string | null, endAt?: string | null): string {
  const fmt = (iso: string) =>
    new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  if (startAt && endAt) {
    const s = fmt(startAt);
    const e = fmt(endAt);
    return s === e ? s : `${s} – ${e}`;
  }
  if (startAt) return fmt(startAt);
  if (endAt) return fmt(endAt);
  return "Date not set";
}

// Return every candidate tied for the top vote count (when > 0).
function getWinners(rows: ResultRow[]): ResultRow[] {
  if (rows.length === 0) return [];
  const sorted = [...rows].sort((a, b) => Number(b.vote_count) - Number(a.vote_count));
  const top = Number(sorted[0].vote_count);
  if (top <= 0) return [];
  return sorted.filter((r) => Number(r.vote_count) === top);
}

async function loadImageAsDataUrl(
  url: string,
): Promise<{ dataUrl: string; format: "JPEG" | "PNG" } | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    const format: "JPEG" | "PNG" = blob.type.includes("png") ? "PNG" : "JPEG";
    const dataUrl: string = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("read error"));
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(blob);
    });
    return { dataUrl, format };
  } catch {
    return null;
  }
}

async function preloadWinnerPhotos(groups: PositionGroup[]) {
  const map = new Map<string, { dataUrl: string; format: "JPEG" | "PNG" } | null>();
  const jobs: Promise<void>[] = [];
  for (const g of groups) {
    for (const winner of getWinners(g.rows)) {
      if (!winner.photo_url) continue;
      const url = candidatePhotoUrl(winner.photo_url);
      if (!url) continue;
      const abs =
        typeof window !== "undefined" ? new URL(url, window.location.origin).toString() : url;
      jobs.push(
        loadImageAsDataUrl(abs).then((img) => {
          map.set(winner.candidate_id, img);
        }),
      );
    }
  }
  await Promise.all(jobs);
  return map;
}

export async function exportResultsPdf(
  electionOrTitle: string | ElectionMeta,
  groups: PositionGroup[],
) {
  const meta: ElectionMeta =
    typeof electionOrTitle === "string" ? { title: electionOrTitle } : electionOrTitle;
  const electionTitle = meta.title;
  const dateRange = formatDateRange(meta.startAt, meta.endAt);
  const generatedAt = new Date().toLocaleString();

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 48;

  const winnerPhotoMap = await preloadWinnerPhotos(groups);

  const drawHeader = () => {
    doc.setFillColor(15, 37, 69);
    doc.rect(0, 0, pageWidth, 90, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("NAPHSIEC", marginX, 40);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Independent Electoral Committee · Al-Hikmah University Chapter", marginX, 58);
    doc.setFontSize(9);
    doc.setTextColor(167, 196, 160);
    doc.text("OFFICIAL PUBLISHED RESULTS", marginX, 76);
  };

  const drawFooter = () => {
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      "NAPHSIEC · Official election record · naphsiec.al-hikmah",
      pageWidth / 2,
      pageHeight - 24,
      { align: "center" },
    );
  };

  drawHeader();

  // Title block on first page (election name, date, generation timestamp)
  doc.setTextColor(15, 37, 69);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(electionTitle, marginX, 130);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  doc.text(`Election date: ${dateRange}`, marginX, 150);

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated: ${generatedAt}`, marginX, 166);

  let cursorY = 195;

  const ensureSpace = (needed: number) => {
    if (cursorY + needed > pageHeight - 50) {
      drawFooter();
      doc.addPage();
      drawHeader();
      cursorY = 120;
    }
  };

  for (const g of groups) {
    const sorted = [...g.rows].sort((a, b) => Number(b.vote_count) - Number(a.vote_count));
    const winners = getWinners(g.rows);
    const winnerIds = new Set(winners.map((w) => w.candidate_id));
    const tie = winners.length > 1;

    // Section needs enough space for winner cards + table header
    const winnerBlockHeight = winners.length > 0 ? winners.length * 100 + 20 : 60;
    ensureSpace(winnerBlockHeight + 60);

    // Position title
    doc.setTextColor(15, 37, 69);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(g.name, marginX, cursorY);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(`${g.total} total votes`, pageWidth - marginX, cursorY, { align: "right" });
    cursorY += 10;

    if (tie) {
      doc.setFillColor(254, 243, 199);
      doc.setDrawColor(217, 119, 6);
      doc.setLineWidth(0.8);
      doc.roundedRect(marginX, cursorY, pageWidth - marginX * 2, 22, 4, 4, "FD");
      doc.setTextColor(146, 64, 14);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text(
        `TIE — ${winners.length} candidates tied with ${winners[0].vote_count} votes each`,
        marginX + 10,
        cursorY + 15,
      );
      cursorY += 30;
    }

    // Winner card(s) — one per tied winner
    for (const winner of winners) {
      ensureSpace(100);
      const cardY = cursorY;
      const cardH = 90;
      const cardW = pageWidth - marginX * 2;
      doc.setFillColor(245, 250, 244);
      doc.setDrawColor(16, 122, 80);
      doc.setLineWidth(1);
      doc.roundedRect(marginX, cardY, cardW, cardH, 8, 8, "FD");

      const photoSize = 70;
      const photoX = marginX + 10;
      const photoY = cardY + 10;
      const photoData = winnerPhotoMap.get(winner.candidate_id);
      if (photoData) {
        try {
          doc.addImage(photoData.dataUrl, photoData.format, photoX, photoY, photoSize, photoSize);
        } catch {
          doc.setFillColor(226, 232, 240);
          doc.rect(photoX, photoY, photoSize, photoSize, "F");
        }
      } else {
        doc.setFillColor(226, 232, 240);
        doc.rect(photoX, photoY, photoSize, photoSize, "F");
        doc.setTextColor(148, 163, 184);
        doc.setFontSize(8);
        doc.text("No photo", photoX + photoSize / 2, photoY + photoSize / 2, { align: "center" });
      }

      const textX = photoX + photoSize + 14;
      doc.setTextColor(16, 122, 80);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text(tie ? "JOINT WINNER" : "DECLARED WINNER", textX, cardY + 22);

      doc.setTextColor(15, 37, 69);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      const nameLines = doc.splitTextToSize(winner.candidate_name, cardW - photoSize - 40);
      doc.text(nameLines, textX, cardY + 42);

      const pct = g.total > 0 ? (Number(winner.vote_count) / g.total) * 100 : 0;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(51, 65, 85);
      doc.text(`${winner.vote_count} votes  ·  ${pct.toFixed(2)}%`, textX, cardY + 76);

      cursorY = cardY + cardH + 10;
    }

    // Full table of candidates
    autoTable(doc, {
      startY: cursorY,
      margin: { left: marginX, right: marginX },
      head: [["#", "Candidate", "Votes", "Percentage", "Outcome"]],
      body: sorted.map((r, i) => {
        const pct = g.total > 0 ? (Number(r.vote_count) / g.total) * 100 : 0;
        const isWinner = winnerIds.has(r.candidate_id);
        return [
          String(i + 1),
          r.candidate_name,
          String(r.vote_count),
          `${pct.toFixed(2)}%`,
          isWinner ? (tie ? "JOINT WINNER" : "WINNER") : "",
        ];
      }),
      headStyles: { fillColor: [15, 37, 69], textColor: 255, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      styles: { fontSize: 10, cellPadding: 6 },
      columnStyles: {
        0: { cellWidth: 30 },
        2: { halign: "right", cellWidth: 60 },
        3: { halign: "right", cellWidth: 80 },
        4: { cellWidth: 80, fontStyle: "bold", textColor: [16, 122, 80] },
      },
      didDrawPage: () => {
        drawFooter();
      },
    });

    cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 20;
  }

  drawFooter();

  const safeTitle = electionTitle.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  doc.save(`naphsiec-results-${safeTitle}-${Date.now()}.pdf`);
}

// -------- JPEG export (single-image poster) --------

export async function exportResultsJpeg(
  electionOrTitle: string | ElectionMeta,
  groups: PositionGroup[],
) {
  const meta: ElectionMeta =
    typeof electionOrTitle === "string" ? { title: electionOrTitle } : electionOrTitle;
  const electionTitle = meta.title;
  const dateRange = formatDateRange(meta.startAt, meta.endAt);
  const generatedAt = new Date().toLocaleString();

  const winnerPhotoMap = await preloadWinnerPhotos(groups);

  // Layout constants
  const W = 1240;
  const marginX = 60;
  const headerH = 140;
  const titleBlockH = 140;
  const sectionSpacing = 30;
  const positionTitleH = 40;
  const tieBannerH = 46;
  const winnerCardH = 130;
  const rowH = 34;
  const rowGap = 4;
  const sectionPadding = 24;
  const footerH = 60;

  // Compute total height
  let H = headerH + titleBlockH;
  for (const g of groups) {
    const winners = getWinners(g.rows);
    const tie = winners.length > 1;
    let sectionH = sectionPadding * 2 + positionTitleH;
    if (tie) sectionH += tieBannerH;
    sectionH += winners.length * (winnerCardH + 10);
    sectionH += g.rows.length * (rowH + rowGap) + 20;
    H += sectionH + sectionSpacing;
  }
  H += footerH;

  const dpr = 2;
  const canvas = document.createElement("canvas");
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  ctx.scale(dpr, dpr);

  // Background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  // Header band
  ctx.fillStyle = "#0f2545";
  ctx.fillRect(0, 0, W, headerH);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 34px Helvetica, Arial, sans-serif";
  ctx.textBaseline = "top";
  ctx.fillText("NAPHSIEC", marginX, 32);
  ctx.font = "16px Helvetica, Arial, sans-serif";
  ctx.fillText(
    "Independent Electoral Committee · Al-Hikmah University Chapter",
    marginX,
    76,
  );
  ctx.fillStyle = "#a7c4a0";
  ctx.font = "13px Helvetica, Arial, sans-serif";
  ctx.fillText("OFFICIAL PUBLISHED RESULTS", marginX, 104);

  // Title block
  let y = headerH + 24;
  ctx.fillStyle = "#0f2545";
  ctx.font = "bold 28px Helvetica, Arial, sans-serif";
  ctx.fillText(electionTitle, marginX, y);
  y += 42;
  ctx.fillStyle = "#334155";
  ctx.font = "16px Helvetica, Arial, sans-serif";
  ctx.fillText(`Election date: ${dateRange}`, marginX, y);
  y += 24;
  ctx.fillStyle = "#64748b";
  ctx.font = "14px Helvetica, Arial, sans-serif";
  ctx.fillText(`Generated: ${generatedAt}`, marginX, y);
  y = headerH + titleBlockH;

  const roundRect = (x: number, ry: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, ry);
    ctx.arcTo(x + w, ry, x + w, ry + h, r);
    ctx.arcTo(x + w, ry + h, x, ry + h, r);
    ctx.arcTo(x, ry + h, x, ry, r);
    ctx.arcTo(x, ry, x + w, ry, r);
    ctx.closePath();
  };

  // Preload winner HTMLImageElements once (from dataURL)
  const imgEls = new Map<string, HTMLImageElement>();
  await Promise.all(
    [...winnerPhotoMap.entries()].map(async ([id, data]) => {
      if (!data) return;
      const img = new Image();
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = data.dataUrl;
      });
      imgEls.set(id, img);
    }),
  );

  for (const g of groups) {
    const sorted = [...g.rows].sort((a, b) => Number(b.vote_count) - Number(a.vote_count));
    const winners = getWinners(g.rows);
    const winnerIds = new Set(winners.map((w) => w.candidate_id));
    const tie = winners.length > 1;

    let sectionH = sectionPadding * 2 + positionTitleH;
    if (tie) sectionH += tieBannerH;
    sectionH += winners.length * (winnerCardH + 10);
    sectionH += sorted.length * (rowH + rowGap) + 20;

    // Section card
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    roundRect(marginX, y, W - marginX * 2, sectionH, 16);
    ctx.fill();
    ctx.stroke();

    let sy = y + sectionPadding;

    // Position title
    ctx.fillStyle = "#0f2545";
    ctx.font = "bold 22px Helvetica, Arial, sans-serif";
    ctx.fillText(g.name, marginX + sectionPadding, sy);
    ctx.fillStyle = "#64748b";
    ctx.font = "14px Helvetica, Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(`${g.total} total votes`, W - marginX - sectionPadding, sy + 4);
    ctx.textAlign = "left";
    sy += positionTitleH;

    if (tie) {
      ctx.fillStyle = "#fef3c7";
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 1.5;
      roundRect(
        marginX + sectionPadding,
        sy,
        W - marginX * 2 - sectionPadding * 2,
        tieBannerH - 10,
        6,
      );
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#92400e";
      ctx.font = "bold 15px Helvetica, Arial, sans-serif";
      ctx.fillText(
        `TIE — ${winners.length} candidates tied with ${winners[0].vote_count} votes each`,
        marginX + sectionPadding + 14,
        sy + 11,
      );
      sy += tieBannerH;
    }

    // Winner cards
    for (const winner of winners) {
      const cardX = marginX + sectionPadding;
      const cardW = W - marginX * 2 - sectionPadding * 2;
      ctx.fillStyle = "#f5faf4";
      ctx.strokeStyle = "#107a50";
      ctx.lineWidth = 1.5;
      roundRect(cardX, sy, cardW, winnerCardH, 10);
      ctx.fill();
      ctx.stroke();

      // Photo
      const photoSize = 100;
      const px = cardX + 15;
      const py = sy + 15;
      ctx.save();
      ctx.beginPath();
      ctx.rect(px, py, photoSize, photoSize);
      ctx.clip();
      const el = imgEls.get(winner.candidate_id);
      if (el && el.complete && el.naturalWidth > 0) {
        // cover
        const s = Math.max(photoSize / el.naturalWidth, photoSize / el.naturalHeight);
        const sw = el.naturalWidth * s;
        const sh = el.naturalHeight * s;
        ctx.drawImage(el, px + (photoSize - sw) / 2, py + (photoSize - sh) / 2, sw, sh);
      } else {
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(px, py, photoSize, photoSize);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "12px Helvetica, Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("No photo", px + photoSize / 2, py + photoSize / 2 - 6);
        ctx.textAlign = "left";
      }
      ctx.restore();

      const tx = px + photoSize + 20;
      ctx.fillStyle = "#107a50";
      ctx.font = "bold 13px Helvetica, Arial, sans-serif";
      ctx.fillText(tie ? "JOINT WINNER" : "DECLARED WINNER", tx, py + 6);
      ctx.fillStyle = "#0f2545";
      ctx.font = "bold 22px Helvetica, Arial, sans-serif";
      ctx.fillText(winner.candidate_name, tx, py + 32);
      const pct = g.total > 0 ? (Number(winner.vote_count) / g.total) * 100 : 0;
      ctx.fillStyle = "#334155";
      ctx.font = "16px Helvetica, Arial, sans-serif";
      ctx.fillText(`${winner.vote_count} votes  ·  ${pct.toFixed(2)}%`, tx, py + 70);

      sy += winnerCardH + 10;
    }

    // Rows
    sy += 8;
    for (const r of sorted) {
      const pct = g.total > 0 ? (Number(r.vote_count) / g.total) * 100 : 0;
      const isWinner = winnerIds.has(r.candidate_id);
      const rowX = marginX + sectionPadding;
      const rowW = W - marginX * 2 - sectionPadding * 2;

      ctx.fillStyle = "#0f172a";
      ctx.font = isWinner
        ? "bold 15px Helvetica, Arial, sans-serif"
        : "15px Helvetica, Arial, sans-serif";
      const label = isWinner ? `★ ${r.candidate_name}` : r.candidate_name;
      ctx.fillText(label, rowX, sy);
      ctx.textAlign = "right";
      ctx.fillStyle = "#334155";
      ctx.fillText(`${r.vote_count} · ${pct.toFixed(1)}%`, rowX + rowW, sy);
      ctx.textAlign = "left";

      // Bar
      const barY = sy + 20;
      const barH = 8;
      ctx.fillStyle = "#e2e8f0";
      roundRect(rowX, barY, rowW, barH, 4);
      ctx.fill();
      ctx.fillStyle = isWinner ? "#107a50" : "#0f2545";
      const fillW = Math.max(0, Math.min(rowW, (pct / 100) * rowW));
      roundRect(rowX, barY, fillW, barH, 4);
      ctx.fill();

      sy += rowH + rowGap;
    }

    y += sectionH + sectionSpacing;
  }

  // Footer
  ctx.fillStyle = "#94a3b8";
  ctx.font = "12px Helvetica, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    "NAPHSIEC · Official election record · naphsiec.al-hikmah",
    W / 2,
    H - 30,
  );
  ctx.textAlign = "left";

  const blob: Blob = await new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Failed to encode JPEG"))),
      "image/jpeg",
      0.92,
    ),
  );
  const url = URL.createObjectURL(blob);
  const safeTitle = electionTitle.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  const a = document.createElement("a");
  a.href = url;
  a.download = `naphsiec-results-${safeTitle}-${Date.now()}.jpg`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
