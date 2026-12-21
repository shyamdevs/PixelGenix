"use client";
import { useEffect, useRef, useState } from "react";
import { Play, Pause, ChevronsLeftRight, VolumeX, Volume2, RotateCcw } from "lucide-react";
import "./comparison.css";
const clamp = (x) => Math.min(1, Math.max(0, x));
const clock = (t) =>
  [Math.floor(t / 60), Math.floor(t) % 60, Math.floor(t * 24) % 24]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
export default function Comparison({ pair, preview }) {
  const a = pair?.before?.url,
    b = pair?.after?.url;
  return <Stage key={JSON.stringify([a, b])} files={a && b && a !== b ? [a, b] : null} preview={preview} />;
}
function Stage({ files, preview }) {
  const stage = useRef(null),
    panel = useRef(null),
    source = useRef(null),
    master = useRef(null),
    manual = useRef(false),
    paused = useRef(false),
    stamp = useRef(null),
    auto = useRef(50);
  const [split, setSplit] = useState(50),
    [playing, setPlaying] = useState(false),
    [track, listen] = useState(0),
    [error, fail] = useState(false);
  function stop() {
    source.current?.pause();
    master.current?.pause();
    setPlaying(false);
  }
  function run() {
    const a = source.current,
      b = master.current;
    if (!a || !b) return;
    if (Math.abs(a.currentTime - b.currentTime) > 0.06 && b.readyState) b.currentTime = a.currentTime;
    Promise.all([a.play(), b.play()]).catch((e) => {
      if (e.name !== "AbortError") {
        stop();
        if (e.name !== "NotAllowedError") fail(true);
      }
    });
  }
  function sync() {
    const a = source.current,
      b = master.current;
    if (!a || !b) return;
    const duration = Math.min(a.duration, b.duration);
    if (duration && isFinite(duration)) {
      if (a.currentTime >= duration - 0.035 || a.ended || b.ended) {
        a.currentTime = 0;
        b.currentTime = 0;
        if (!paused.current && visible.current) run();
      }
      if (b.readyState >= 2 && !b.seeking && Math.abs(a.currentTime - b.currentTime) > 0.075)
        b.currentTime = a.currentTime;
      stamp.current.textContent = clock(a.currentTime);
      stage.current.style.setProperty("--elapsed", clamp(a.currentTime / duration));
    }
  }
  const visible = useRef(false);
  useEffect(() => {
    if (preview) return;
    const section = stage.current,
      box = panel.current,
      reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const a = source.current,
      b = master.current;
    let raf = 0;
    function draw() {
      raf = 0;
      const pinned = section.classList.contains("ox-pin");
      const rect = section.getBoundingClientRect();
      const p = pinned ? clamp(-rect.top / Math.max(1, rect.height - Math.max(box.offsetHeight, innerHeight))) : 0;
      const sweep = clamp((p - 0.08) / 0.8);
      const next = pinned ? Math.round(84 * (1 - sweep * sweep * (3 - 2 * sweep))) : 50;
      auto.current = next;
      if (!manual.current) setSplit(next);
      section.style.setProperty("--progress", p.toFixed(4));
    }
    function tick() {
      if (!raf) raf = requestAnimationFrame(draw);
    }
    function size() {
      section.classList.toggle("ox-pin", !reduce.matches && innerHeight >= 520);
      if (box.offsetHeight > innerHeight + 2) section.classList.remove("ox-pin");
      draw();
    }
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        if (!visible.current) {
          a.pause();
          b.pause();
        } else if (!paused.current && !reduce.matches) run();
      },
      { threshold: 0 },
    );
    io.observe(box);
    const ro = new ResizeObserver(size);
    ro.observe(box);
    size();
    window.addEventListener("resize", size);
    window.addEventListener("scroll", tick, { passive: true });
    reduce.addEventListener("change", size);
    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
      a.pause();
      b.pause();
      window.removeEventListener("resize", size);
      window.removeEventListener("scroll", tick);
      reduce.removeEventListener("change", size);
    };
  }, [preview]);
  function choose(x) {
    manual.current = true;
    setSplit(x);
    if (track && (x === 100 || x === 0)) audio(x > 50 ? 1 : 2);
  }
  function audio(n) {
    source.current.muted = n !== 1;
    master.current.muted = n !== 2;
    listen(n);
    if (n) {
      paused.current = false;
      run();
    }
  }
  function toggle() {
    paused.current = playing;
    if (playing) stop();
    else run();
  }
  function reel(i) {
    const name = i ? "master" : "source";
    const poster = "/orbit/" + name + ".webp";
    if (preview && !files) return <img src={poster} alt="" />;
    return (
      <video
        ref={i ? master : source}
        playsInline
        muted={track !== i + 1}
        preload={files ? "metadata" : "none"}
        poster={files ? undefined : poster}
        src={files?.[i]}
        onError={() => {
          fail(true);
          stop();
        }}
        onPlaying={i ? undefined : () => setPlaying(true)}
        onPause={i ? undefined : () => setPlaying(false)}
        onTimeUpdate={i ? undefined : sync}
        onEnded={sync}
      >
        {!files && (
          <>
            <source src={"/orbit/" + name + ".webm"} type="video/webm" />
            <source src={"/orbit/" + name + ".mp4"} type="video/mp4" />
          </>
        )}
      </video>
    );
  }
  return (
    <section
      ref={stage}
      data-managed={preview ? "monitor" : undefined}
      className="ox"
      style={{ "--cut": split + "%" }}
    >
      <div ref={panel} className="ox-panel">
        <div className="ox-layout">
          <div className="ox-intro">
            <small>
              <b />
              02 / {files ? "Footage comparison" : "3D motion study"}
            </small>
            <h2>
              Every Frame Has a Story. <em>We Make It Unforgettable.</em>
            </h2>
            <div className="ox-steps">
              {[files ? "Original" : "Base render", "Compare", "Final edit"].map((name, i) => (
                <button
                  key={name}
                  disabled={preview}
                  aria-pressed={i === 0 ? split >= 80 : i === 1 ? split > 12 && split < 80 : split <= 12}
                  onClick={() => choose([100, 50, 0][i])}
                >
                  <b>0{i + 1}</b>
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div className="ox-desk">
            <div className="ox-bar">
              <span>
                <i />
                {files ? "BEFORE / AFTER" : "ORBIT   /   MOTION DESIGN"}
              </span>
              <output ref={stamp}>00:00:00</output>
            </div>
            <div className="ox-frame">
              <div className="ox-before">{reel(0)}</div>
              <div className="ox-after">{reel(1)}</div>
              {split > 21 && <b>{files ? "ORIGINAL" : "BASE"}</b>}
              {split < 79 && <b className="ox-right">FINAL</b>}
              <div className="ox-wipe">
                <ChevronsLeftRight />
              </div>
              <input
                aria-label="Original coverage"
                disabled={preview}
                type="range"
                min="0"
                max="100"
                value={split}
                onChange={(e) => choose(Number(e.target.value))}
              />
            </div>
            <div className="ox-transport">
              <button
                disabled={preview}
                aria-label={playing ? "Pause comparison" : "Play comparison"}
                onClick={toggle}
              >
                {playing ? <Pause /> : <Play fill="currentColor" />}
              </button>
              <div className="ox-wave" aria-hidden="true">
                {Array.from({ length: 64 }, (_, i) => (
                  <i
                    key={i}
                    style={{ height: 16 + 76 * Math.abs(Math.cos(i * 0.29) * Math.sin(i * 1.13)) + "%" }}
                  />
                ))}
              </div>
              <div className="ox-audio">
                {["Mute", "Original audio", "Final audio"].map((label, i) => (
                  <button
                    key={label}
                    disabled={preview}
                    aria-label={label}
                    aria-pressed={track === i}
                    onClick={() => audio(i)}
                  >
                    {i ? (
                      <>
                        <Volume2 />
                        {i === 1 ? "A" : "B"}
                      </>
                    ) : (
                      <VolumeX />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="ox-hint">
            {error ? (
              "Check both video files and browser support."
            ) : (
              <>Drag the divider · A / original sound · B / final mix</>
            )}
            {!preview && (
              <button
                onClick={() => {
                  manual.current = false;
                  setSplit(auto.current);
                }}
              >
                <RotateCcw />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
