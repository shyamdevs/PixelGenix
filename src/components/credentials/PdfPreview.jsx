"use client";
import { useState, useEffect, useRef } from "react";
import {
  RotateCw,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

const base = "/pg-certificate-pdf-5.4.624/";
export default function PdfPreview({ file }) {
  const [doc, setDoc] = useState(null),
    [num, page] = useState(1),
    [rotation, rotate] = useState(0);
  const [state, status] = useState("loading"),
    [expanded, expand] = useState(false);
  const small = useRef(null),
    big = useRef(null),
    dialog = useRef(null);
  useEffect(() => {
    let live = true,
      task;
    setDoc(null);
    status("loading");
    page(1);
    rotate(0);
    async function open() {
      const moduleURL = base + "pdf.mjs";
      const pdf = await import(
        /* webpackIgnore: true */ /* turbopackIgnore: true */ moduleURL
      );
      if (!live) return;
      pdf.GlobalWorkerOptions.workerSrc = base + "worker.mjs";
      const data = Uint8Array.from(atob(file.data), (c) => c.charCodeAt(0));
      task = pdf.getDocument({
        data,
        isEvalSupported: false,
        standardFontDataUrl: base + "standard_fonts/",
        wasmUrl: base + "wasm/",
        cMapUrl: base + "cmaps/",
        cMapPacked: true,
      });
      const result = await task.promise;
      if (live) setDoc(result);
    }
    open().catch(() => {
      if (live) status("failed");
    });
    return () => {
      live = false;
      task?.destroy().catch(() => {});
    };
  }, [file.data]);
  useEffect(() => {
    if (!doc) return;
    let live = true,
      job;
    status("loading");
    async function paint() {
      const item = await doc.getPage(num);
      if (!live) return;
      const angle = (item.rotate + rotation) % 360;
      const v = item.getViewport({ scale: 1, rotation: angle });
      const scale = Math.min(
        (expanded ? 2400 : 1500) / Math.max(v.width, v.height),
        3,
      );
      const viewport = item.getViewport({ scale, rotation: angle });
      const canvas = expanded ? big.current : small.current;
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      job = item.render({ canvasContext: canvas.getContext("2d"), viewport });
      await job.promise;
      if (live) status("ready");
    }
    paint().catch(() => {
      if (live) status("failed");
    });
    return () => {
      live = false;
      job?.cancel();
    };
  }, [doc, num, rotation, expanded]);
  function controls(full) {
    return (
      <div className="pgpdf-controls">
        {doc?.numPages > 1 && (
          <button
            type="button"
            disabled={num === 1}
            aria-label="Previous page"
            onClick={() => page(num - 1)}
          >
            <ChevronLeft />
          </button>
        )}
        <span>{doc ? num + " / " + doc.numPages : "PDF"}</span>
        {doc?.numPages > 1 && (
          <button
            type="button"
            disabled={num === doc.numPages}
            aria-label="Next page"
            onClick={() => page(num + 1)}
          >
            <ChevronRight />
          </button>
        )}
        <button
          type="button"
          aria-label="Rotate clockwise"
          title="Rotate clockwise"
          onClick={() => rotate((rotation + 90) % 360)}
        >
          <RotateCw />
        </button>
        {full ? (
          <button
            type="button"
            aria-label="Close preview"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
        ) : (
          <button
            type="button"
            aria-label="Expand certificate"
            onClick={() => {
              dialog.current.showModal();
              expand(true);
            }}
          >
            <Maximize2 />
          </button>
        )}
      </div>
    );
  }
  const note =
    state === "ready" ? null : (
      <div role="status">
        {state === "loading"
          ? "Loading certificate…"
          : "Preview unavailable. Download the original PDF below."}
      </div>
    );
  return (
    <div className="pgpdf">
      {controls(false)}
      {!expanded && note}
      <canvas ref={small} role="img" aria-label={"Certificate page " + num} />
      <dialog
        data-lenis-prevent=""
        ref={dialog}
        aria-label="Certificate preview"
        onClose={() => expand(false)}
      >
        {controls(true)}
        {expanded && note}
        <canvas
          ref={big}
          role="img"
          aria-label={"Full certificate page " + num}
        />
      </dialog>
    </div>
  );
}
