"use client";
import { createContext } from "react";
export const StudioCtx = createContext(null);
export const MIME = "application/x-pg-studio";
export const SECTION_MIME = "application/x-pg-section";
export const isStudioDrag = event => Array.from(event.dataTransfer?.types || []).includes(MIME);
export function readDrag(event) {
  try { return JSON.parse(event.dataTransfer.getData(MIME)); } catch { return null; }
}
export const startDrag = (event, data) => { event.dataTransfer.setData(MIME, JSON.stringify(data)); event.dataTransfer.effectAllowed = "copyMove"; };
