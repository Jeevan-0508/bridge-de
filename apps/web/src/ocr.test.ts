import { describe, expect, it } from "vitest";
import { getLocalOcrAssetPaths } from "./ocr";

describe("local OCR assets", () => {
  it("points to bundled worker, core, and German/English data", () => {
    expect(getLocalOcrAssetPaths()).toMatchObject({
      workerPath: expect.stringContaining("ocr/worker.min.js"),
      corePath: expect.stringContaining("ocr/"),
      langPath: expect.stringContaining("ocr/lang")
    });
  });
});
