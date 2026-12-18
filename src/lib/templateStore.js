// Website templates: buying a plan (Razorpay) and taking templates with it. The server decides who may download (server/src/routes/templateRoutes.js).
import { request } from "../api";

const loadRazorpay = () => window.Razorpay ? Promise.resolve() : new Promise((resolve, reject) => {
  const s = document.createElement("script");
  s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = resolve; s.onerror = () => reject(new Error("Could not load the payment window. Check your internet and try again."));
  document.body.appendChild(s);
});

export const myTemplates = token => request("/learn/templates/my", { token });
export const claimTemplate = (id, token) => request(`/learn/templates/claim/${id}`, { method: "POST", token });
export const templateLink = (id, token) => request(`/learn/templates/download/${id}`, { token });

/** Pay for a plan. Resolves with the server's reply once the payment is verified; rejects with { cancelled: true } if the window is closed. */
export async function buyPlan(plan, token) {
  const order = await request(`/learn/templates/order/${plan.id}`, { method: "POST", token });
  await loadRazorpay();
  return new Promise((resolve, reject) => {
    new window.Razorpay({ ...order, name: "PIXELGenix", description: `${plan.name} plan`,
      handler: result => request("/learn/templates/verify", { method: "POST", token, body: JSON.stringify(result) }).then(resolve, reject),
      modal: { ondismiss: () => reject(Object.assign(new Error("Payment cancelled."), { cancelled: true })) } }).open();
  });
}

/** Starts the download of a source file (a zip / Drive / GitHub link) in a new tab. */
export function openFile(url) {
  const a = document.createElement("a");
  a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
  document.body.appendChild(a); a.click(); a.remove();
}
