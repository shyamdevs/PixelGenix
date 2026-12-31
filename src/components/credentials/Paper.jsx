"use client";
import { useEffect, useState } from "react";
import { Download, Printer } from "lucide-react";
export const pretty = (x) =>
  new Date(x + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
export function address(key) {
  const site = process.env.NEXT_PUBLIC_CERTIFICATE_ORIGIN || location.origin;
  return new URL("/verify-internship#" + key, site).href;
}
async function draw(r, link) {
  const qr = (await import("qrcode")).default;
  const canvas = document.createElement("canvas");
  canvas.width = 3360;
  canvas.height = 2376;
  const c = canvas.getContext("2d");
  c.scale(2, 2);
  const navy = "#0a2b57",
    blue = "#155ea6",
    gold = "#ab6923";
  c.fillStyle = "#fffefa";
  c.fillRect(0, 0, 1680, 1188);
  c.strokeStyle = navy;
  c.lineWidth = 15;
  c.strokeRect(16, 16, 1648, 1156);
  c.strokeStyle = "#c9904f";
  c.lineWidth = 2;
  c.strokeRect(41, 41, 1598, 1106);
  for (let i = 0; i < 65; i++) {
    c.beginPath();
    c.moveTo(43, 50 + i * 4);
    c.bezierCurveTo(290, 30 + i * 2, 240 + i, 210 - i * 2, 550, 43);
    c.strokeStyle = "#215a8929";
    c.stroke();
    c.beginPath();
    c.moveTo(1637, 50 + i * 4);
    c.bezierCurveTo(1390, 30 + i * 2, 1440 - i, 210 - i * 2, 1130, 43);
    c.stroke();
  }
  function text(
    str,
    y,
    size,
    color = navy,
    font = "600 @px Arial",
    x = 840,
    width = 1410,
  ) {
    c.font = font.replace("@", size);
    c.fillStyle = color;
    c.textAlign = "center";
    c.fillText(str, x, y, width);
  }
  text("PIXELGenix", 133, 52, navy, "bold @px Arial");
  text("I T   S O L U T I O N S", 166, 18, blue);
  text("Certificate of Internship", 302, 95, navy, "@px Georgia, serif");
  text("T H I S   I S   T O   C E R T I F Y   T H A T", 383, 20, gold);
  text(r.name, 487, 78, blue, "italic @px Georgia, serif");
  text(r.college, 550, 30);
  text(
    "has successfully completed an internship in",
    621,
    31,
    navy,
    "@px Georgia, serif",
  );
  text(r.domain, 681, 42);
  text(pretty(r.start) + "   —   " + pretty(r.end), 740, 29, blue);
  c.fillStyle = "#ddc5a3";
  c.fillRect(118, 794, 1444, 2);
  const code = await qr.toCanvas(link, {
    width: 530,
    margin: 4,
    errorCorrectionLevel: "M",
  });
  c.drawImage(code, 100, 826, 240, 240);
  text("Scan to verify", 1090, 21, blue, undefined, 220);
  text("STUDENT REG. NO.", 900, 20, gold, undefined, 710);
  text(r.reg, 953, 34, navy, undefined, 710, 630);
  text("Issued " + pretty(r.issued), 1017, 24, blue, undefined, 710);
  text(r.signer, 932, 35, navy, "bold @px Georgia, serif", 1300, 475);
  text(r.designation, 976, 25, blue, undefined, 1300, 470);
  text("AUTHORIZED SIGNATORY", 1030, 18, gold, undefined, 1300);
  return canvas.toDataURL("image/png");
}
import { AttachedPaper } from "./Attachment";
export default function Paper({ record: r, secret }) {
  if (r.attachment?.data)
    return (
      <AttachedPaper file={r.attachment} reg={r.reg} link={address(secret)} />
    );
  return <Generated record={r} secret={secret} />;
}
function Generated({ record: r, secret }) {
  const [src, set] = useState(""),
    [error, err] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    set("");
    err("");
    draw(r, address(secret))
      .then((x) => live && set(x))
      .catch(
        () => live && err("Unable to render certificate. Refresh to retry."),
      );
    return () => {
      live = false;
    };
  }, [r, secret]);
  async function download() {
    try {
      setBusy(true);
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({
        orientation: "landscape",
        format: "a4",
        unit: "mm",
        compress: true,
      });
      pdf.addImage(src, "PNG", 0, 0, 297, 210, undefined, "FAST");
      pdf.save("PixelGenix-" + r.reg.replace(/[^a-z0-9-]/gi, "_") + ".pdf");
    } catch {
      err("Download failed. Use Print and choose Save as PDF.");
    } finally {
      setBusy(false);
    }
  }
  function print() {
    const frame = document.createElement("iframe");
    frame.style.cssText =
      "position:fixed;left:-200vw;width:100vw;height:100vh;border:0";
    document.body.append(frame);
    const doc = frame.contentDocument;
    const style = doc.createElement("style");
    style.textContent =
      "@page{size:A4 landscape;margin:0}body{margin:0}img{width:100%;display:block;max-height:100vh;object-fit:contain}";
    doc.head.append(style);
    const img = doc.createElement("img");
    img.onload = () => {
      frame.contentWindow.onafterprint = () => frame.remove();
      frame.contentWindow.print();
      setTimeout(() => frame.remove(), 120000);
    };
    doc.body.append(img);
    img.src = src;
  }
  return (
    <div className="pc-paper">
      {src ? (
        <img src={src} alt={"Certificate of Internship for " + r.name} />
      ) : (
        !error && "Preparing certificate…"
      )}
      {error && <p role="alert">{error}</p>}
      <div className="pc-actions">
        <button disabled={!src || busy} type="button" onClick={download}>
          <Download />
          {busy ? "Preparing…" : "Download PDF"}
        </button>
        <button type="button" disabled={!src} onClick={print}>
          <Printer />
          Print
        </button>
      </div>
    </div>
  );
}
