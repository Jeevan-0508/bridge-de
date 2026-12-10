export interface CapturedImage {
  width: number;
  height: number;
  rgba: number[];
}

export function isNativeWindowsShell(): boolean {
  return window.location.hostname === "tauri.localhost";
}

export async function captureNativeRegion(): Promise<CapturedImage> {
  if (!isNativeWindowsShell()) {
    throw new Error("Native capture is available only in the Windows desktop shell.");
  }

  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<CapturedImage>("capture_region");
}
