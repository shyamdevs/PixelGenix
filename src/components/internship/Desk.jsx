"use client";
import { useRef, useEffect } from "react";
import { grow } from "./canopy";
import "./canopy.css";
export default function Desk() {
  const canvas = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    let dispose = grow(el);
    function restore() {
      dispose();
      dispose = grow(el);
    }
    el.addEventListener("webglcontextrestored", restore);
    return () => {
      el.removeEventListener("webglcontextrestored", restore);
      dispose();
    };
  }, []);
  return (
    <div className="pg-canopy">
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
