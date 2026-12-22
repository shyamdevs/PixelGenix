const limit = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export function drive(root, part) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const deck = part === "services",
    cards = [...root.querySelectorAll(".pxd-grid article")],
    list = [
      ...root.querySelectorAll(".pxd-toolbox article,.pxd-why article,.pxd-study,.pxd-split,.pxd-fold details"),
    ];
  const wrap = root.firstElementChild,
    track = root.querySelector(".pxd-grid"),
    nav = root.querySelector(".pxd-nav");
  let raf = 0,
    seen = false,
    active = -1,
    running = false;
  function render() {
    raf = 0;
    if (!seen || reduce.matches) return;
    const r = root.getBoundingClientRect(),
      vh = innerHeight;
    if (deck && running) {
      const raw = limit(-r.top / Math.max(1, r.height - wrap.offsetHeight)) * (cards.length - 1);
      const base = Math.floor(raw),
        fraction = limit((raw - base - 0.18) / 0.64);
      const value = base + fraction * fraction * (3 - 2 * fraction);
      const index = Math.round(value);
      if (index !== active) {
        active = index;
        nav.querySelector("output").textContent = [active + 1, cards.length]
          .map((n) => String(n).padStart(2, "0"))
          .join(" / ");
        nav.querySelector("button").disabled = !active;
        nav.querySelector("button:last-child").disabled = active === cards.length - 1;
      }
      const opening = limit(r.top / (vh * 0.74));
      const pitch = innerWidth < 660 ? 0.96 : 1.06;
      cards.forEach((el, i) => {
        const delta = i - value,
          d =
            cards.length < 5
              ? delta
              : delta > cards.length / 2
                ? delta - cards.length
                : delta < -cards.length / 2
                  ? delta + cards.length
                  : delta,
          b = Math.abs(d),
          k = Math.min(b, 1);
        el.style.zIndex = String(100 - Math.round(10 * b));
        el.style.opacity = String(limit(1 - 0.27 * k - 0.82 * Math.max(0, b - 1)));
        el.style.transform =
          "translate3d(" +
          d * pitch * 100 * (1 - opening * 0.76) +
          "%," +
          (k * 8 + opening * (i % 2 ? 18 : -8)) +
          "%," +
          (-k * 95 - opening * 180) +
          "px) rotateY(" +
          (-d * 24 + opening * 35) +
          "deg) rotateZ(" +
          (d * 4 - opening * 17) +
          "deg)";
        el.toggleAttribute("data-front", index === i);
        el.style.pointerEvents = b < 1.45 ? "auto" : "none";
      });
      nav.style.setProperty("--done", ((value + 1) / cards.length) * 100 + "%");
    } else {
      const positions = list.map((el) => el.getBoundingClientRect());
      list.forEach((el, i) => {
        const box = positions[i],
          p = limit((vh - box.top) / (0.8 * vh)),
          d = 1 - p;
        if (part === "tools")
          el.style.transform =
            "perspective(850px) translateX(" +
            d * d * (i % 2 ? 42 : -42) +
            "%) rotateY(" +
            d * (i % 2 ? -46 : 46) +
            "deg)";
        if (part === "why")
          el.style.transform = "perspective(800px) rotateX(" + -d * 65 + "deg) translateY(" + d * 26 + "px)";
        if (part === "outcomes")
          el.style.setProperty(
            "--tilt",
            limit((box.top + box.height / 2 - vh * 0.5) / vh, -0.7, 0.7) * 38 + "deg",
          );
        if (part === "cases") {
          const overlap = i + 1 < list.length ? limit((box.bottom - positions[i + 1].top) / box.height) : 0;
          el.style.scale = String(1 - overlap * 0.07);
          el.style.setProperty("--turn", d * 44 + "deg");
          el.style.setProperty("--shade", 0.25 * overlap);
        }
        if (part === "industries" || part === "faq")
          el.style.setProperty("--fill", limit((vh - box.top) / (vh * 0.44)) * 100 + "%");
      });
    }
  }
  function tick() {
    if (!raf && seen && !reduce.matches) raf = requestAnimationFrame(render);
  }
  function setup() {
    root.classList.toggle("pxd-motion", !reduce.matches);
    if (deck) {
      running = !reduce.matches && cards.length > 1 && cards.length <= 18 && innerHeight > 505;
      root.classList.toggle("pxd-deck", running);
      if (running) {
        root.style.setProperty("--run", 100 + 65 * (cards.length - 1) + "svh");
        track.style.height = "";
        const max = Math.max(...cards.map((el) => el.offsetHeight));
        track.style.height = max + "px";
        if (wrap.scrollHeight > innerHeight + 4) {
          root.classList.remove("pxd-deck");
          running = false;
        }
      }
      if (!running) {
        track.style.height = "";
        cards.forEach((el) => {
          el.style.transform = "";
          el.style.opacity = "";
          el.style.zIndex = "";
          el.style.pointerEvents = "";
        });
      }
    }
    if (reduce.matches)
      list.forEach((el) => {
        el.style.transform = "";
        el.style.scale = "";
        el.style.removeProperty("--turn");
        el.style.removeProperty("--shade");
        el.style.removeProperty("--tilt");
      });
    tick();
  }
  function navigate(e) {
    const b = e.target.closest("button");
    if (!running || !b) return;
    const i = limit(active + Number(b.dataset.by), 0, cards.length - 1);
    const top =
      root.getBoundingClientRect().top +
      scrollY +
      ((root.offsetHeight - wrap.offsetHeight) * i) / (cards.length - 1);
    if (window.lenis?.scrollTo) window.lenis.scrollTo(top, { duration: 0.94 });
    else window.scrollTo({ top, behavior: "smooth" });
  }
  function hover(e) {
    if (reduce.matches || e.pointerType === "touch") return;
    const r = root.getBoundingClientRect();
    root.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5) * 19 + "deg");
    root.style.setProperty("--my", (e.clientY / innerHeight - 0.5) * -15 + "deg");
  }
  function reset() {
    root.style.setProperty("--mx", "0deg");
    root.style.setProperty("--my", "0deg");
  }
  if (deck || part === "outcomes") {
    root.addEventListener("pointermove", hover);
    root.addEventListener("pointerleave", reset);
  }
  const io = new IntersectionObserver(
    ([entry]) => {
      seen = entry.isIntersecting;
      tick();
    },
    { rootMargin: "200px" },
  );
  io.observe(root);
  setup();
  nav?.addEventListener("click", navigate);
  window.addEventListener("scroll", tick, { passive: true });
  window.addEventListener("resize", setup);
  reduce.addEventListener("change", setup);
  document.fonts?.addEventListener("loadingdone", setup);
  return () => {
    root.removeEventListener("pointermove", hover);
    root.removeEventListener("pointerleave", reset);
    io.disconnect();
    cancelAnimationFrame(raf);
    window.removeEventListener("scroll", tick);
    window.removeEventListener("resize", setup);
    reduce.removeEventListener("change", setup);
    document.fonts?.removeEventListener("loadingdone", setup);
    nav?.removeEventListener("click", navigate);
    root.classList.remove("pxd-deck", "pxd-motion");
  };
}
