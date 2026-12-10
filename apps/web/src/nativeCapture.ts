export interface CapturedImage {
  width: number;
  height: number;
  rgba: number[];
}

export interface CaptureBounds {
  x: number;
  y: number;
  width: number;
  height: number;
  scaleFactor: number;
}

export function isNativeWindowsShell(): boolean {
  return window.location.hostname === "tauri.localhost";
}

export async function captureNativeRegion(): Promise<CapturedImage> {
  if (!isNativeWindowsShell()) {
    throw new Error("Native capture is available only in the Windows desktop shell.");
  }

  const { invoke } = await import("@tauri-apps/api/core");
  const { listen } = await import("@tauri-apps/api/event");
  return new Promise<CapturedImage>(async (resolve, reject) => {
    let finished = false;
    const cleanup: Array<() => void> = [];
    const finish = (action: () => void) => {
      if (finished) return;
      finished = true;
      cleanup.forEach((dispose) => dispose());
      action();
    };
    cleanup.push(await listen<CapturedImage>("capture-complete", (event) => finish(() => resolve(event.payload))));
    cleanup.push(await listen<string>("capture-error", (event) => finish(() => reject(new Error(event.payload)))));
    cleanup.push(await listen("capture-cancelled", () => finish(() => reject(new Error("Screen capture was cancelled.")))));
    try {
      await invoke("begin_capture");
    } catch (error) {
      finish(() => reject(error instanceof Error ? error : new Error(String(error))));
    }
  });
}
