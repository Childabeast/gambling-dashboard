export type ToastType = "success" | "error" | "info";

export function toast(message: string, type: ToastType = "success") {
  window.dispatchEvent(new CustomEvent("casino-toast", { detail: { message, type } }));
}
