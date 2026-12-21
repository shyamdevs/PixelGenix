"use client";
import ManagedPreview from "./ManagedPreview";
import { Fragment, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Sparkles } from "lucide-react";
import SectionView from "../SectionView";
import { TEMPLATES } from "../sectionTemplates";
import { POPUP_WIDTHS } from "../popups/popupModel";
import { StudioCtx } from "./StudioContext";
import { editChrome } from "./EditChrome";
import GalleryShowcase from "../../public/GalleryShowcase";
import BlogBook from "../../public/BlogBook";
import TemplateShowcase from "../../public/TemplateShowcase";
import VideoShowcase from "../../public/VideoShowcase";
import FreelancerShowcase from "../../public/FreelancerShowcase";
import ProjectsShowcase from "../../public/projects/ProjectsShowcase";
import AboutPage from "../../public/AboutPage";
import ContactPage from "../../public/contact/ContactPage";

/** The iframe's CSS viewport—not the admin window—drives responsive breakpoints. */
export const DEVICES = {
  desktop: { width: 1440, label: "Desktop" },
  tablet: { width: 820, label: "Tablet" },
  mobile: { width: 390, label: "Mobile" },
};

function copyPreviewStyles(doc) {
  const styleNodes = Array.from(document.head.querySelectorAll('link[rel="stylesheet"], style'));
  const markup = styleNodes.map(node => node.outerHTML).join("\n");
  const origin = window.location.origin;
  doc.open();
  doc.write(`<!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <base href="${origin}/" />
        ${markup}
        <style>
          html, body { width:100%; min-width:320px; height:auto; min-height:0; margin:0; padding:0; overflow:hidden; }
          body { background:#fff; }
          #studio-device-preview { width:100%; min-height:0; }
        </style>
      </head>
      <body><div id="studio-device-preview"></div></body>
    </html>`);
  doc.close();
}

export default function Canvas({ device }) {
  const ctx = useContext(StudioCtx);
  const frameRef = ctx.previewFrame;
  const hostRef = useRef(null);
  const [frameDocument, setFrameDocument] = useState(null);
  const [frameHeight, setFrameHeight] = useState(760);
  const [hostWidth, setHostWidth] = useState(0);
  const [frameError, setFrameError] = useState(false);
  const replayKey = ctx.replayKey;
  const edit = useMemo(() => ({ ...editChrome, replayKey }), [replayKey]);
  const popup = ctx.popupApi?.popups.find(p => p.id === ctx.popupApi.scope);
  const pageKind = popup ? "" : ctx.pageKind || "";
  const empty = !ctx.design.sections.length && !pageKind;
  const deviceConfig = DEVICES[device] || DEVICES.desktop;
  const scale = hostWidth > 0 ? Math.min(1, Math.max(0.2, (hostWidth - 24) / deviceConfig.width)) : 1;
  const displayWidth = Math.ceil(deviceConfig.width * scale);
  const displayHeight = Math.ceil(frameHeight * scale);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;
    let observer;
    let stylesObserver;
    let resizeFrame = 0;
    try {
      const doc = frame.contentDocument;
      if (!doc) throw new Error("The preview frame is unavailable.");
      copyPreviewStyles(doc);
      // Stylesheets that load AFTER the frame was built (e.g. the lazy-loaded 3D gallery's CSS) are copied in too, otherwise those parts show unstyled / invisible in the preview.
      const known = new Set(Array.from(doc.head.children).map(node => node.outerHTML));
      const syncStyles = () => document.head.querySelectorAll('link[rel="stylesheet"], style').forEach(node => {
        const markup = node.outerHTML;
        if (known.has(markup)) return;
        known.add(markup);
        try { doc.head.appendChild(doc.importNode(node, true)); } catch { /* ignore */ }
      });
      const headObserver = new MutationObserver(syncStyles);
      headObserver.observe(document.head, { childList: true });
      stylesObserver = headObserver;
      setFrameDocument(doc);
      const root = doc.getElementById("studio-device-preview");
      const view = doc.defaultView;
      const updateHeight = () => {
        if (resizeFrame) view.cancelAnimationFrame(resizeFrame);
        resizeFrame = view.requestAnimationFrame(() => {
          // The document height includes the previous iframe height and cannot shrink.
          const next = root?.querySelector(".ch-studio, .hx-desk, [data-managed]")
            ? Math.max(520, root.scrollHeight)
            : Math.max(520, root?.scrollHeight || 0, doc.body?.scrollHeight || 0, doc.documentElement?.scrollHeight || 0);
          setFrameHeight(current => (Math.abs(current - next) > 2 ? next : current));
        });
      };
      updateHeight();
      if (view.ResizeObserver && root) {
        observer = new view.ResizeObserver(updateHeight);
        observer.observe(root);
      }
      view.addEventListener("load", updateHeight);
      return () => {
        observer?.disconnect();
        stylesObserver?.disconnect();
        view.removeEventListener("load", updateHeight);
        if (resizeFrame) view.cancelAnimationFrame(resizeFrame);
      };
    } catch (error) {
      console.error("Design Studio device preview could not initialise:", error);
      setFrameError(true);
      return undefined;
    }
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    const measure = () => setHostWidth(host.clientWidth || 0);
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  const builtIn = <ManagedPreview kind={pageKind} content={ctx.pageContent || {}} />;
  const insertAt = pageKind === "webdev" ? ctx.design.sections.findIndex(s => s.enabled !== false) : -1;
  const inner = <>
    {ctx.design.sections.map((section, index) => <Fragment key={section.id}>
      <SectionView section={section} edit={edit} pageContent={ctx.pageContent || {}} />
      {index === insertAt && builtIn}
    </Fragment>)}
    {insertAt < 0 && builtIn}
    {/* Same order as the public page: designed sections first, then the gallery / blog book. */}
    {pageKind === "gallery" && <GalleryShowcase preview items={ctx.pageContent?.gallery || []} title={ctx.pageContent?.title || "Gallery"} description={ctx.pageContent?.description || ""} showHeader={!ctx.design.sections.length} />}
    {pageKind === "blog" && <BlogBook preview items={ctx.pageContent?.blogs || []} title={ctx.pageContent?.title || "Blogs"} description={ctx.pageContent?.description || ""} showHeader={!ctx.design.sections.length} />}
    {pageKind === "template" && <TemplateShowcase preview menus={ctx.pageContent?.templateMenus || []} templates={ctx.pageContent?.templates || []} plans={ctx.pageContent?.templatePlans || []} settings={ctx.pageContent?.templateSettings || {}} title={ctx.pageContent?.title || "Templates"} description={ctx.pageContent?.description || ""} showHeader={false} />}
    {pageKind === "video" && <VideoShowcase preview menus={ctx.pageContent?.videoMenus || []} videos={ctx.pageContent?.videos || []} settings={ctx.pageContent?.videoSettings || {}} title={ctx.pageContent?.title || "Videos"} showHeader={!ctx.design.sections.length} />}
    {pageKind === "freelancer" && <FreelancerShowcase preview menus={ctx.pageContent?.freelancerMenus || []} freelancers={ctx.pageContent?.freelancers || []} settings={ctx.pageContent?.freelancerSettings || {}} title={ctx.pageContent?.title || "Freelancers"} showHeader={!ctx.design.sections.length} />}
    {pageKind === "projects" && <ProjectsShowcase preview menus={ctx.pageContent?.projectMenus || []} projects={ctx.pageContent?.projectItems || []} settings={ctx.pageContent?.projectSettings || {}} />}
    {pageKind === "about" && !ctx.design.sections.length && <AboutPage preview team={ctx.pageContent?.team || []} story={ctx.pageContent?.story || []} whatWeDo={ctx.pageContent?.whatWeDo || []} reviews={ctx.pageContent?.reviews || []} />}
    {pageKind === "contact" && !ctx.design.sections.length && <ContactPage preview pageContent={ctx.pageContent || {}} />}
    {empty && <div className="grid place-items-center gap-5 px-6 py-20 text-center">
      <Sparkles className="text-pg-secondary" size={28} />
      <div><h3 className="font-display text-2xl font-extrabold text-pg-primary">Design this {popup ? "popup" : "page"}</h3><p className="mt-2 text-xs text-pg-muted">Start with a ready section — you can change everything afterwards.</p></div>
      <div className="flex flex-wrap justify-center gap-2">{TEMPLATES.slice(1, 4).map(t => <button key={t.id} onClick={event => { event.stopPropagation(); ctx.addSection(t.build()); }} className="rounded-xl border border-pg-secondary/40 bg-pg-bg px-4 py-2.5 text-xs font-bold text-pg-secondary-ink transition hover:-translate-y-0.5">{t.label}</button>)}</div>
    </div>}
  </>;
  const body = popup
    ? <div className="px-4 py-8" style={{ background: "rgba(10,23,64,.55)" }}><div className="mx-auto overflow-hidden shadow-2xl" style={{ maxWidth: popup.size === "full" ? "100%" : POPUP_WIDTHS[popup.size], background: popup.bg, borderRadius: popup.size === "full" ? 0 : popup.radius }}>{inner}</div></div>
    : inner;

  return <div
    className="min-h-0 flex-1 overflow-auto bg-pg-bg p-3 sm:p-6"
    onClick={event => { if (event.target === event.currentTarget) ctx.select("", ""); }}
  >
    <div ref={hostRef} className="mx-auto w-full">
      <div className="mx-auto flex justify-center overflow-hidden bg-white shadow-[0_20px_60px_rgba(11,61,145,.12)]" style={{ width: displayWidth, height: displayHeight, borderRadius: device === "desktop" ? 12 : 28, transition: "width .25s ease, height .25s ease" }}>
        {frameError ? (
          <div className="grid h-full min-h-[360px] place-items-center p-8 text-center text-xs text-pg-muted">Device preview could not load. Refresh the Design Studio and try again.</div>
        ) : (
          <iframe
            ref={frameRef}
            title={`${deviceConfig.label} page preview`}
            aria-label={`${deviceConfig.label} responsive preview, ${deviceConfig.width} pixels wide`}
            tabIndex={-1}
            scrolling="no"
            className="block border-0 bg-white"
            style={{
              width: deviceConfig.width,
              height: frameHeight,
              maxWidth: "none",
              transform: `scale(${scale})`,
              transformOrigin: "top center",
              flex: "0 0 auto",
              border: 0,
              borderRadius: device === "desktop" ? 12 : 28,
            }}
          />
        )}
      </div>
      {frameDocument?.getElementById("studio-device-preview") && createPortal(
        <div className="ds-root" onClick={event => { if (event.target === event.currentTarget) ctx.select("", ""); }}>{body}</div>,
        frameDocument.getElementById("studio-device-preview")
      )}
    </div>
    <div className="mx-auto mt-3 flex justify-center">
      <span className="rounded-full border border-pg-primary/10 bg-white/85 px-3 py-1 text-[9px] font-bold tracking-wide text-pg-muted shadow-sm">
        {deviceConfig.label} preview · {deviceConfig.width}px viewport
      </span>
    </div>
  </div>;
}
