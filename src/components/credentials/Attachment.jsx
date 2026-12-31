"use client";
import { useState, useEffect, useRef } from "react";
import {
  UploadCloud,
  FileCheck2,
  Download,
  Printer,
  Trash2,
} from "lucide-react";

const mime = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
const max = 3 * 1024 * 1024;
function bytes(file) {
  const str = atob(file.data);
  return Uint8Array.from(str, (c) => c.charCodeAt(0));
}
function blob(file) {
  return new Blob([bytes(file)], { type: file.type });
}
async function loadImage(file) {
  const img = new Image(),
    url = URL.createObjectURL(blob(file));
  try {
    img.src = url;
    await img.decode();
    if (img.naturalWidth * img.naturalHeight > 24000000)
      throw Error("Use an image under 24 megapixels.");
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}
async function readPDF(file) {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.load(bytes(file), { updateMetadata: false });
  if (!doc.getPageCount()) throw Error("Empty PDF");
  return doc;
}
export function Upload({ file, change, busy, error }) {
  const input = useRef(null);
  async function choose(f) {
    if (!f) return;
    error("");
    if (!mime.includes(f.type) || !f.size || f.size > max)
      return error("Choose a PDF, JPG, PNG or WebP up to 3 MB.");
    busy(true);
    try {
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = () => resolve(reader.result.split(",")[1]);
        reader.readAsDataURL(f);
      });
      const next = { name: f.name.slice(0, 180), type: f.type, data };
      if (f.type === mime[0]) await readPDF(next);
      else await loadImage(next);
      change(next);
    } catch {
      error(
        "Could not open this file. Use an unlocked PDF or a valid image under 24 megapixels.",
      );
    } finally {
      busy(false);
    }
  }
  return (
    <div className="pc-upload">
      <small>PIXELGENIX CERTIFICATE · OPTIONAL</small>
      <input
        hidden
        style={{ display: "none" }}
        ref={input}
        type="file"
        accept={mime.join(",")}
        onChange={(e) => {
          choose(e.target.files[0]);
          e.target.value = "";
        }}
      />
      <div className="pc-drop">
        {file ? <FileCheck2 /> : <UploadCloud />}
        <div>
          <strong>{file ? file.name : "Upload an issued certificate"}</strong>
          <p>
            {file
              ? "The original stays available alongside the QR copy."
              : "PDF, JPG, PNG or WebP · Up to 3 MB"}
          </p>
        </div>
        <button type="button" onClick={() => input.current.click()}>
          {file ? "Replace" : "Choose file"}
        </button>
        {file && (
          <button
            type="button"
            aria-label="Remove certificate"
            onClick={() => change(null)}
          >
            <Trash2 />
            Remove
          </button>
        )}
      </div>
      {file?.data && <Original file={file} />}
      {!file && (
        <p>
          Without an upload, PixelGenix generates a certificate from these
          details.
        </p>
      )}
    </div>
  );
}
function useURL(value) {
  const [url, set] = useState("");
  useEffect(() => {
    if (!value) return;
    const u = URL.createObjectURL(value);
    set(u);
    return () => URL.revokeObjectURL(u);
  }, [value]);
  return url;
}
function Original({ file }) {
  const [value, set] = useState();
  useEffect(() => set(blob(file)), [file]);
  const url = useURL(value);
  if (!url) return null;
  return (
    <div className="pc-original">
      {file.type === mime[0] ? (
        navigator.pdfViewerEnabled ? (
          <iframe title="Original certificate" src={url} />
        ) : (
          <p>{file.name} · Open the downloaded PDF in a PDF reader.</p>
        )
      ) : (
        <img alt="Uploaded certificate" src={url} />
      )}
      <a href={url} download={file.name}>
        <Download /> Download original
      </a>
    </div>
  );
}
async function stamped(file, reg, link) {
  const { PDFDocument, rgb } = await import("pdf-lib");
  const QR = (await import("qrcode")).default;
  const isPDF = file.type === mime[0];
  const doc = isPDF ? await readPDF(file) : await PDFDocument.create();
  if (!isPDF) {
    const img = await loadImage(file);
    const scale = Math.min(
      1,
      3200 / Math.max(img.naturalWidth, img.naturalHeight),
    );
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(img.naturalWidth * scale));
    c.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = c.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const picture = await doc.embedJpg(c.toDataURL("image/jpeg", 0.96));
    const { width, height } = picture.scaleToFit(842, 842);
    doc
      .addPage([width, height])
      .drawImage(picture, { x: 0, y: 0, width, height });
  }
  let page = doc.getPage(0);
  const box = page.getCropBox(),
    media = page.getMediaBox();
  const separate =
    page.getRotation().angle !== 0 ||
    box.width < 340 ||
    box.width > 1550 ||
    box.height > 1600;
  let x = box.x,
    y = box.y - 104,
    w = box.width;
  if (separate) {
    page = doc.addPage([595, 160]);
    x = 0;
    y = 28;
    w = 595;
  } else {
    const bottom = Math.min(y, media.y);
    page.setMediaBox(
      media.x,
      bottom,
      media.width,
      media.height + media.y - bottom,
    );
    page.setCropBox(x, y, w, box.height + 104);
  }
  const code = await doc.embedPng(
    await QR.toDataURL(link, {
      width: 600,
      margin: 4,
      errorCorrectionLevel: "M",
    }),
  );
  const ink = rgb(0.04, 0.18, 0.38);
  page.drawRectangle({
    x,
    y,
    width: w,
    height: 104,
    color: rgb(0.94, 0.97, 1),
  });
  page.drawRectangle({
    x,
    y: y + 101,
    width: w,
    height: 3,
    color: rgb(1, 0.48, 0.2),
  });
  page.drawImage(code, { x: x + 12, y: y + 7, width: 88, height: 88 });
  for (const [text, offset, size] of [
    ["PIXELGenix IT Solutions", 71, 14],
    [
      "Student reg. no.   " + reg,
      45,
      Math.min(12, (w - 125) / (reg.length + 19) / 0.8),
    ],
    ["Scan to verify your internship", 23, 10],
  ]) {
    page.drawText(text, { x: x + 114, y: y + offset, size, color: ink });
  }
  return {
    pdf: new Blob([await doc.save()], { type: "application/pdf" }),
    separate,
  };
}
export function AttachedPaper({ file, reg, link }) {
  const [result, set] = useState(null),
    [failed, fail] = useState(false);
  const url = useURL(result?.pdf);
  const frame = useRef(null);
  useEffect(() => {
    let live = true;
    stamped(file, reg, link)
      .then((r) => live && set(r))
      .catch(() => live && fail(true));
    return () => {
      live = false;
    };
  }, [file, reg, link]);
  return (
    <div className="pc-attached">
      <Original file={file} />
      {failed ? (
        <p role="alert">QR copy unavailable. Download the original above.</p>
      ) : !url ? (
        <p>Preparing QR copy…</p>
      ) : (
        <>
          <p>
            {result.separate
              ? "Verification QR on an additional page."
              : "Verification QR below the first page."}{" "}
            Scan the PixelGenix strip for this record. Existing QR codes are
            unchanged. Use the original for digital signatures.
          </p>
          <div className="pc-actions">
            <a
              href={url}
              download={
                "PixelGenix-" + reg.replace(/[^a-z0-9_-]/gi, "_") + "-QR.pdf"
              }
            >
              <Download />
              PDF with QR
            </a>
            <button
              type="button"
              onClick={() => {
                try {
                  frame.current.contentWindow.print();
                } catch {
                  window.open(url, "_blank", "noopener");
                }
              }}
            >
              <Printer />
              Print QR copy
            </button>
          </div>
          {navigator.pdfViewerEnabled && (
            <iframe
              title="Print verification copy"
              className="pc-printframe"
              ref={frame}
              src={url}
              tabIndex={-1}
              aria-hidden="true"
            />
          )}
          <a href={url} target="_blank" rel="noopener noreferrer">
            Open QR PDF in a new tab ↗
          </a>
        </>
      )}
    </div>
  );
}
