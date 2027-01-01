import { request } from "../../api";
function device() {
  const key = "pg_admin_browser_v1";
  let value = localStorage.getItem(key);
  if (!/^[a-f0-9]{64}$/.test(value || "")) {
    value = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    localStorage.setItem(key, value);
  }
  return value;
}
export async function post(path, data = {}, token) {
  return request("/auth/" + path, {
    method: "POST",
    token,
    body: JSON.stringify({ ...data, device: device() }),
  });
}

export async function deviceDetails() {
  let model = "";
  try {
    model =
      (await navigator.userAgentData?.getHighEntropyValues?.(["model"]))
        ?.model || "";
  } catch {}
  return {
    model,
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    language: navigator.language,
    screenSize: window.screen.width + " × " + window.screen.height,
  };
}
