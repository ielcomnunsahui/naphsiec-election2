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

async function loadImageAsDataUrl(url: string): Promise<{ dataUrl: string; format: "JPEG" | "PNG" } | null> {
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

export async function exportResultsPdf(electionTitle: string, groups: PositionGroup[]) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 48;

  // Preload winner photos (parallel)
  const winnerPhotoMap = new Map<string, { dataUrl: string; format: "JPEG" | "PNG" } | null>();
  await Promise.all(
    groups.map(async (g) => {
      const sorted = [...g.rows].sort((a, b) => Number(b.vote_count) - Number(a.vote_count));
      const winner = sorted[0];
      if (winner && Number(winner.vote_count) > 0 && winner.photo_url) {
        const url = candidatePhotoUrl(winner.photo_url);
        if (url) {
          // Build absolute URL for fetch when running in browser
          const abs = typeof window !== "undefined" ? new URL(url, window.location.origin).toString() : url;
          const img = await loadImageAsDataUrl(abs);
          winnerPhotoMap.set(winner.candidate_id, img);
        }
      }
    }),
  );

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

  doc.setTextColor(15, 37, 69);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(electionTitle, marginX, 130);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated ${new Date().toLocaleString()}`, marginX, 148);

  let cursorY = 175;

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
    const winner = sorted[0];
    const hasWinner = winner && Number(winner.vote_count) > 0;

    // Section needs at least ~180pt for the winner card + table header
    ensureSpace(hasWinner ? 200 : 80);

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

    // Winner card with photo
    if (hasWinner) {
      const cardY = cursorY;
      const cardH = 90;
      const cardW = pageWidth - marginX * 2;
      doc.setFillColor(245, 250, 244);
      doc.setDrawColor(16, 122, 80);
      doc.setLineWidth(1);
      doc.roundedRect(marginX, cardY, cardW, cardH, 8, 8, "FD");

      // Photo box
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

      // Winner text
      const textX = photoX + photoSize + 14;
      doc.setTextColor(16, 122, 80);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text("DECLARED WINNER", textX, cardY + 22);

      doc.setTextColor(15, 37, 69);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      const nameLines = doc.splitTextToSize(winner.candidate_name, cardW - photoSize - 40);
      doc.text(nameLines, textX, cardY + 42);

      const pct = g.total > 0 ? (Number(winner.vote_count) / g.total) * 100 : 0;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(51, 65, 85);
      doc.text(
        `${winner.vote_count} votes  ·  ${pct.toFixed(2)}%`,
        textX,
        cardY + 76,
      );

      cursorY = cardY + cardH + 10;
    }

    // Full table of candidates
    autoTable(doc, {
      startY: cursorY,
      margin: { left: marginX, right: marginX },
      head: [["#", "Candidate", "Votes", "Percentage", "Outcome"]],
      body: sorted.map((r, i) => {
        const pct = g.total > 0 ? (Number(r.vote_count) / g.total) * 100 : 0;
        return [
          String(i + 1),
          r.candidate_name,
          String(r.vote_count),
          `${pct.toFixed(2)}%`,
          i === 0 && Number(r.vote_count) > 0 ? "WINNER" : "",
        ];
      }),
      headStyles: { fillColor: [15, 37, 69], textColor: 255, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      styles: { fontSize: 10, cellPadding: 6 },
      columnStyles: {
        0: { cellWidth: 30 },
        2: { halign: "right", cellWidth: 60 },
        3: { halign: "right", cellWidth: 80 },
        4: { cellWidth: 70, fontStyle: "bold", textColor: [16, 122, 80] },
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
