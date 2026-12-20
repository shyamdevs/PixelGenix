"use client";

import { useEffect } from "react";
import { request } from "../api";

// 50 ms mono, 24 kHz, signed 16-bit little-endian PCM from the supplied recording.
// Inline so even the first tap does not have to wait for an audio file request.
const SAMPLE =
  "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Nf8Y/2T/6/+2AH8ACADW/3z/mf/p/5AAoQA5ANj/mv8z/0n/m/+v/77/3f/s/9z/xf/v/w8ALQBVAGUARwAYAP3/1//i/9j/vP+5/6f/w//x//H/zf/B//z//f/+////BwARAOf/r/+i/7//8v8rAAIAxf96/67/+P/l/xAA6f8RACgAEgDu/4H/4f8fADsAEgDt/9H/kP+r//z/LwAzAPL/yv/R/+r/5f/g/xQAGACVAEgAFwDm/8b/wP/4/ykACQAqACQADwABAPz/0f8AACwALwAvADQAIgAZAAUAHAApAGAAhQA0AOD/uf/X/wcABQA2AIgAPwABANX/1v8bAB0AHwAQAP3/9f/L/9H/+v/2//T/+P/u/+//6f/r/wcA9f/7/xQA///p/93/xP+3/9H/6v/u//7/7//p/93/uP/d//T/FAAkAB0ABADW/9H/8/8TAC8AGAACAPT///8ZACcAKQAjAAQABQAeABIABAAHAAgAFgAgABgAGwAHAPj///8QABIABgAOAAcA+v/9/wIA//8jACUAMAASAPr/6f/v//z/BAARACUACgDS/8j/4v8AABUAFAAPAPj/4//n//b/FwAdABUA/P/n/+b/8P/8//r/9f8JAAwADAAFAP///P/2/+//+v8AAAcADAAPAAsAAQAFAAAA6v/2/wAA/f8AAAcADwALAAcA/f8AAAkABwADAAIAAAD2//z///8LAA8A/f/2//L/+P/8/wIABQAAAP//9//6////BgAFAPz/+v/8/wAAAgAAAP7///8AAAAAAAAAAAAA";
const TARGETS = [
  "button",
  "a[href]",
  "summary",
  '[role="button"]',
  '[role="tab"]',
  'input[type="submit"]',
  'input[type="button"]',
  'input[type="reset"]',
  'input[type="image"]',
  ".ds-btn",
  ".ds-col .cursor-pointer",
  ".wdf-card",
  ".wp-tile",
  ".wpp-card",
  ".wp-pop-media",
].join(",");

function makeBuffer(context) {
  const bytes = atob(SAMPLE);
  const buffer = context.createBuffer(1, bytes.length / 2, 24000);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    const value = bytes.charCodeAt(i * 2) | (bytes.charCodeAt(i * 2 + 1) << 8);
    samples[i] = (value >= 32768 ? value - 65536 : value) / 32768;
  }
  return buffer;
}

export const defaultSound = {
  enabled: true,
  volume: 1,
  source: "default",
  url: "",
};

// One player per mounted listener or preview. Direct media playback also works
// with audio hosts that don't allow cross-origin fetches for Web Audio.
export function createClickPlayer() {
  let context,
    buffer,
    media,
    timer,
    version = 0;
  let settings = defaultSound;
  function stop() {
    version++;
    clearTimeout(timer);
    media?.pause();
  }
  function configure(next) {
    stop();
    settings = next;
    if (media) {
      media.removeAttribute("src");
      media.load();
      media = null;
    }
    if (next.enabled && next.volume && next.url) {
      media = new Audio();
      media.preload = "auto";
      media.src = next.url;
    }
  }
  function prepare() {
    if (!settings.enabled || !settings.volume || media) return;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!context) {
      context = new Context({ latencyHint: "interactive" });
      buffer = makeBuffer(context);
    }
    if (context.state !== "running") context.resume().catch(() => {});
  }
  async function play() {
    if (!settings.enabled || !settings.volume) return;
    stop();
    if (media) {
      const current = version;
      media.volume = settings.volume;
      media.currentTime = 0;
      timer = setTimeout(stop, 2000);
      try {
        await media.play();
      } catch (error) {
        if (current === version) throw error;
      }
      return;
    }
    prepare();
    if (!context) return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    gain.gain.value = settings.volume;
    source.buffer = buffer;
    source.connect(gain).connect(context.destination);
    source.start();
  }
  return {
    configure,
    prepare,
    play,
    dispose() {
      configure(defaultSound);
      context?.close().catch(() => {});
    },
  };
}

export default function ClickSound() {
  useEffect(() => {
    const player = createClickPlayer();
    let generation = 0;
    let ready = false;
    function load() {
      const id = ++generation;
      request("/click-sound", { cache: "no-store" })
        .then((data) => {
          if (generation === id && typeof data?.enabled === "boolean")
            player.configure(data);
        })
        .catch(() => {})
        .finally(() => {
          if (generation === id) ready = true;
        });
    }
    function saved(event) {
      generation++;
      ready = true;
      player.configure(event.detail);
    }
    function eligible(event) {
      const el = event.target;
      return (
        event.isTrusted &&
        el instanceof Element &&
        el.closest(TARGETS) &&
        !el.closest(
          ':disabled,[aria-disabled="true"],[inert],[data-own-sound],.gs-btn,.in-btn,.in-rail-act,.fd',
        )
      );
    }
    function prepare(event) {
      if (eligible(event)) {
        try {
          player.prepare();
        } catch {
          /* browser audio unavailable */
        }
      }
    }
    function play(event) {
      if (ready && eligible(event)) player.play().catch(() => {});
    }
    load();
    window.addEventListener("pg-sound-saved", saved);
    window.addEventListener("focus", load);
    document.addEventListener("pointerdown", prepare, true);
    document.addEventListener("click", play, true);
    return () => {
      generation++;
      window.removeEventListener("pg-sound-saved", saved);
      window.removeEventListener("focus", load);
      document.removeEventListener("pointerdown", prepare, true);
      document.removeEventListener("click", play, true);
      player.dispose();
    };
  }, []);
  return null;
}
