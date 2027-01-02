"use client";
import { useEffect, useState } from "react";
import { Headset, Phone, MessageCircle, X } from "lucide-react";
import { request } from "../api";

export function Greeting({ onOpen, onDismiss }) {
  return (
    <div className="pg-care-hello">
      <button type="button" onClick={onOpen}>
        <strong>Hi, I’m your PixelGenix AI!</strong>
        <span>How can I help you today?</span>
      </button>
      <button
        type="button"
        aria-label="Dismiss AI greeting"
        onClick={onDismiss}
      >
        <X size={14} />
      </button>
    </div>
  );
}

export function TeamActions({ start, active, busy }) {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    request("/team-contact", { signal: controller.signal, cache: "no-store" })
      .then((result) => {
        if (
          !/^\+[1-9]\d{7,14}$/.test(result?.phone) ||
          !/^\+[1-9]\d{7,14}$/.test(result?.whatsapp) ||
          !result?.message
        )
          throw Error();
        if (!controller.signal.aborted) setData(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [retry]);
  return (
    <div className="pg-care-actions" role="group" aria-label="Contact our team">
      <button type="button" onClick={start} disabled={active || busy}>
        <Headset size={18} />
        Chat to our team
      </button>
      {data ? (
        <>
          <a href={"tel:" + data.phone}>
            <Phone size={18} />
            Call our team
          </a>
          <a
            className="pg-care-wa"
            href={
              "https://wa.me/" +
              data.whatsapp.slice(1) +
              "?text=" +
              encodeURIComponent(data.message)
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={18} />
            WhatsApp team
          </a>
        </>
      ) : failed ? (
        <button
          type="button"
          className="pg-care-load"
          onClick={() => {
            setFailed(false);
            setRetry((v) => v + 1);
          }}
        >
          Retry call &amp; WhatsApp
        </button>
      ) : (
        <span className="pg-care-load" role="status">
          Loading contact options…
        </span>
      )}
    </div>
  );
}
