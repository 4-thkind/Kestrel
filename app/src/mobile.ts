import qrcode from "qrcode-generator";
import { mobileAppUrl } from "./mobileLink.ts";

export function initMobileLink(): void {
  const dialog = document.getElementById("mobile-dialog") as HTMLDialogElement;
  const link = document.getElementById("mobile-app-link") as HTMLAnchorElement;
  const url = mobileAppUrl(location.origin, import.meta.env.VITE_SITE_URL);
  link.href = url;
  link.addEventListener("click", () => dialog.close());
  document.getElementById("mobile-site-url")!.textContent = new URL(url).host;
  const qr = qrcode(0, "M");
  qr.addData(url);
  qr.make();
  document.getElementById("mobile-qr")!.innerHTML = qr.createSvgTag({ cellSize: 6, margin: 24, scalable: true });
  document.getElementById("mobile-local-note")!.hidden = !["localhost", "127.0.0.1", "[::1]"].includes(new URL(url).hostname);
  document.querySelectorAll<HTMLButtonElement>("[data-open-mobile]").forEach((button) => {
    button.addEventListener("click", () => dialog.showModal());
  });
  document.getElementById("mobile-close")!.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
}
