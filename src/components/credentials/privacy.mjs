export function watchRecord(win, doc, close, now = Date.now) {
  const duration = 300000;
  let timer,
    deadline = now() + duration,
    done = false;
  const inputs = ["keydown", "pointerdown", "wheel", "touchstart", "scroll"];
  function stop() {
    done = true;
    win.clearTimeout(timer);
    for (const event of inputs) win.removeEventListener(event, activity, true);
    doc.removeEventListener("visibilitychange", check);
    win.removeEventListener("pageshow", check);
  }
  function check() {
    if (done) return;
    win.clearTimeout(timer);
    const left = deadline - now();
    if (left <= 0) {
      stop();
      close();
      return;
    }
    timer = win.setTimeout(check, left);
  }
  function activity() {
    if (done || doc.hidden) return;
    if (now() >= deadline) return check();
    deadline = now() + duration;
  }
  for (const event of inputs)
    win.addEventListener(event, activity, { capture: true, passive: true });
  doc.addEventListener("visibilitychange", check);
  win.addEventListener("pageshow", check);
  check();
  return stop;
}
