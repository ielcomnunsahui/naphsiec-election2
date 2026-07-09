import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface ResultRow {
  candidate_name: string;
  vote_count: number;
}

interface PositionGroup {
  id: string;
  name: string;
  total: number;
  rows: ResultRow[];
}

export function exportResultsPdf(electionTitle: string, groups: PositionGroup[]) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 48;

  // Header band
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

  doc.setTextColor(15, 37, 69);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(electionTitle, marginX, 130);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated ${new Date().toLocaleString()}`, marginX, 148);

  let cursorY = 175;

  for (const g of groups) {
    if (cursorY > 720) {
      doc.addPage();
      cursorY = 60;
    }

    doc.setTextColor(15, 37, 69);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(g.name, marginX, cursorY);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(`${g.total} total votes`, pageWidth - marginX, cursorY, { align: "right" });

    const sorted = [...g.rows].sort((a, b) => Number(b.vote_count) - Number(a.vote_count));
    const winner = sorted[0];

    autoTable(doc, {
      startY: cursorY + 10,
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
        // page footer
        const h = doc.internal.pageSize.getHeight();
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(
          "NAPHSIEC · Official election record · naphsiec.al-hikmah",
          pageWidth / 2,
          h - 24,
          { align: "center" },
        );
      },
    });

    cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;

    if (winner && Number(winner.vote_count) > 0) {
      doc.setTextColor(15, 37, 69);
      doc.setFont("helvetica", "italic");
      doc.setFontSize(9);
      doc.text(
        `Declared winner: ${winner.candidate_name} — ${winner.vote_count} votes (${((Number(winner.vote_count) / g.total) * 100).toFixed(2)}%)`,
        marginX,
        cursorY,
      );
      cursorY += 24;
    } else {
      cursorY += 12;
    }
  }

  const safeTitle = electionTitle.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  doc.save(`naphsiec-results-${safeTitle}-${Date.now()}.pdf`);
}
