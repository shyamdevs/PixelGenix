const safe = value => String(value ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const what = p => (p?.kind === "template" ? "Template pack" : "Video");
const thanks = p => (p?.kind === "template" ? "Thank you for choosing PIXELGenix!" : "Thank you for learning with us!");
const day = value => new Date(value).toLocaleDateString("en-IN");

export const invoiceHtml = (p, user) => `<!doctype html><meta charset="utf-8"><title>Invoice ${safe(p.orderId)}</title>
<style>body{font-family:Arial,sans-serif;color:#172033;max-width:640px;margin:24px auto;padding:0 16px}h1{color:#19166B;margin:0}table{width:100%;border-collapse:collapse;margin-top:24px}td,th{border-bottom:1px solid #dbe7f3;padding:10px;text-align:left}</style>
<h1>PIXELGenix IT Solutions</h1><p>Payment receipt</p>
<p><b>Billed to:</b> ${safe(user.name)}<br>${safe(user.email)}</p>
<p><b>Order:</b> ${safe(p.orderId)}<br><b>Date:</b> ${day(p.date)}<br><b>Access until:</b> ${day(p.expiresAt)}</p>
<table><tr><th>${what(p)}</th><th>Amount</th></tr><tr><td>${safe(p.title)}</td><td>₹${safe(p.amount)}</td></tr><tr><th>Total paid</th><th>₹${safe(p.amount)}</th></tr></table>`;

/** The lines the typewriter types (same facts as the printed invoice). k: h = heading, b = bold */
export const invoiceLines = (p, user) => [
  { t: "PIXELGENIX IT SOLUTIONS", k: "h" }, { t: "Payment receipt" }, { t: "------------------------------" }, { t: "" },
  { t: `Billed to: ${user?.name || ""}`.trim() }, { t: String(user?.email || "") }, { t: "" },
  { t: `Order: ${p.orderId}` }, { t: `Date: ${day(p.date)}` }, { t: `Access until: ${day(p.expiresAt)}` }, { t: "" },
  { t: `${what(p)}: ${p.title}` }, { t: `Amount: ₹${p.amount}` }, { t: "------------------------------" },
  { t: `TOTAL PAID: ₹${p.amount}`, k: "b" }, { t: "" }, { t: thanks(p) },
];

export function downloadInvoice(p, user) {
  const url = URL.createObjectURL(new Blob([invoiceHtml(p, user)], { type: "text/html" }));
  Object.assign(document.createElement("a"), { href: url, download: `invoice-${p.orderId}.html` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
/** Opens the print dialog (choose "Save as PDF") without needing a visible iframe on the page. */
export function printInvoice(p, user) {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  frame.onload = () => { frame.contentWindow.focus(); frame.contentWindow.print(); setTimeout(() => frame.remove(), 60000); };
  frame.srcdoc = invoiceHtml(p, user);
  document.body.appendChild(frame);
}
