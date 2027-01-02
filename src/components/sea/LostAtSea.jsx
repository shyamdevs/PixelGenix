"use client";
import { useEffect, useRef, useState } from "react";
import {
  Snowflake,
  Waves,
  ArrowUpRight,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { ocean } from "./ocean";
import "./sea.css";

export default function LostAtSea() {
  const canvas = useRef(null),
    engine = useRef(null);
  const [ice, freeze] = useState(false),
    [sound, audio] = useState(false),
    [motion, tilt] = useState(false);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = ocean(canvas.current, reduced, freeze);
    engine.current = scene;
    return () => {
      scene.stop();
      engine.current = null;
    };
  }, []);
  async function shake() {
    if (ice) {
      engine.current?.winter(false);
      return;
    }
    engine.current?.shake();
    const device = window.DeviceMotionEvent;
    if (!device || motion) return;
    try {
      if (
        device.requestPermission &&
        (await device.requestPermission()) !== "granted"
      )
        return;
      engine.current?.listen();
      tilt(true);
    } catch {}
  }
  return (
    <main className="pgsea" data-lenis-prevent="">
      <canvas ref={canvas} aria-hidden="true" />
      <header>
        <a href="/" className="pgsea-brand">
          <img width="40" height="40" src="/pixelgenix-mark.png" alt="" />
          <span>
            PIXELGenix<small>IT SOLUTIONS</small>
          </span>
        </a>
        <div className="pgsea-tools">
          {!ice && (
            <button
              onClick={() => engine.current?.winter(true)}
              aria-label="Freeze the sea"
            >
              <Snowflake />
              <span>Freeze</span>
            </button>
          )}
          <button
            aria-label={sound ? "Mute waves" : "Play wave sounds"}
            aria-pressed={sound}
            onClick={() => audio(engine.current?.sound(!sound) || false)}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
        </div>
      </header>
      <div className="pgsea-copy">
        <div className="pgsea-label">Oops · 404</div>
        <h1>
          Lost at <em>Sea</em>
        </h1>
        <p>The page you’re looking for has drifted away.</p>
        <a className="pgsea-home" href="/">
          Take me home <ArrowUpRight />
        </a>
        <a href="/support" style={{display:"inline-flex",marginLeft:16,color:"var(--mint)",textDecoration:"underline"}}>Contact us</a>
      </div>
      <div className="pgsea-footer">
        <button onClick={shake}>
          <Waves />
          {ice ? "Break all ice" : "Shake the sea"}
        </button>
        <span>
          {ice
            ? "Tap the ice to crack it"
            : "Drag the numbers or stir the water"}
        </span>
        <button aria-label="Reset sea" onClick={() => engine.current?.reset()}>
          <RotateCcw />
        </button>
      </div>
    </main>
  );
}
