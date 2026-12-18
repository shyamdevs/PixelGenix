// SweetAlert popups for account notices (deleted / blocked by the admin). Used by SessionGuard and the login page.
export const WATCH_KEY = "pg-recovery-watch"; // set after a recovery request; SessionGuard polls it
const load = async () => (await import("sweetalert2")).default;
const brand = () => {
  try { const v = getComputedStyle(document.documentElement).getPropertyValue("--pg-primary-rgb").trim(); return v ? `rgb(${v.split(/\s+/).join(",")})` : "#0b3d91"; }
  catch { return "#0b3d91"; }
};

/** The admin deleted the account. Resolves to "new" (create a new account) or "recover" (a recovery request was sent).
 *  `recover` is an async function that sends the recovery request; if it throws, the message is shown and the popup stays open. */
export async function showDeletedAlert({ reason, recover }) {
  const Swal = await load();
  const result = await Swal.fire({
    icon: "warning",
    title: "Your account has been deleted",
    html: '<p>The admin deleted your account, so you have been logged out.</p><p style="margin-top:12px"><b>Reason:</b> <span id="pg-delete-reason"></span></p>',
    didOpen: () => { const el = document.getElementById("pg-delete-reason"); if (el) el.textContent = reason || "No reason was given."; }, // textContent: the reason is never read as HTML
    showDenyButton: true,
    confirmButtonText: "Create new account",
    denyButtonText: "Recover account",
    confirmButtonColor: brand(),
    denyButtonColor: "#475569",
    allowOutsideClick: false,
    allowEscapeKey: false,
    showLoaderOnDeny: true,
    preDeny: async () => {
      try {
        const sent = await recover();
        if (sent?.watch) try { localStorage.setItem(WATCH_KEY, sent.watch); } catch { /* storage blocked */ }
      }
      catch (e) { Swal.showValidationMessage(e?.message || "Could not send the request. Please try again."); return false; }
    },
  });
  if (result.isConfirmed) return "new";
  if (result.isDenied) {
    await Swal.fire({ icon: "success", title: "Recovery request sent", text: "Our admin will review it. You can log in again once your account is recovered.", confirmButtonColor: brand() });
    return "recover";
  }
  return null;
}

/** The admin blocked the account. */
export async function showBlockedAlert() {
  const Swal = await load();
  await Swal.fire({ icon: "error", title: "Your account has been blocked", text: "You have been logged out. Please contact our team if you think this is a mistake.", confirmButtonColor: brand(), allowOutsideClick: false });
}

/** The admin recovered the account. Resolves to true when the user chose to log in now. */
export async function showRecoveredAlert() {
  const Swal = await load();
  const result = await Swal.fire({ icon: "success", title: "Your account has been recovered", text: "Welcome back! You can log in now.", confirmButtonText: "Log in now", confirmButtonColor: brand(), showCancelButton: true, cancelButtonText: "Later" });
  return result.isConfirmed;
}

/** A plain SweetAlert in the site colours (used by the Templates page). Resolves to the SweetAlert result. */
export async function showNotice(options) {
  const Swal = await load();
  return Swal.fire({ confirmButtonColor: brand(), ...options });
}
