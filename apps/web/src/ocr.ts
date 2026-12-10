import { createWorker } from "tesseract.js";

export type LocalOcrResult = {
  text: string;
  confidence: number;
  languages: "deu+eng";
};

const assetBase = `${import.meta.env.BASE_URL}ocr/`;
let workerPromise: ReturnType<typeof createWorker> | null = null;

export function getLocalOcrAssetPaths() {
  return {
    workerPath: `${assetBase}worker.min.js`,
    corePath: assetBase,
    langPath: `${assetBase}lang`
  };
}

async function getWorker() {
  workerPromise ??= createWorker("deu+eng", 1, {
    ...getLocalOcrAssetPaths(),
    gzip: true,
    logger: () => undefined
  }).catch((error) => {
    workerPromise = null;
    throw error;
  });
  return workerPromise;
}

function prepareForRecognition(image: ImageData | HTMLCanvasElement | HTMLImageElement): HTMLCanvasElement {
  const source = document.createElement("canvas");
  source.width = image instanceof ImageData ? image.width : image.width;
  source.height = image instanceof ImageData ? image.height : image.height;
  const sourceContext = source.getContext("2d");
  if (!sourceContext) throw new Error("Could not prepare the local OCR canvas.");
  if (image instanceof ImageData) sourceContext.putImageData(image, 0, 0);
  else sourceContext.drawImage(image, 0, 0);

  const scale = 2;
  const prepared = document.createElement("canvas");
  prepared.width = source.width * scale;
  prepared.height = source.height * scale;
  const context = prepared.getContext("2d");
  if (!context) throw new Error("Could not prepare the local OCR canvas.");
  context.imageSmoothingEnabled = false;
  context.drawImage(source, 0, 0, prepared.width, prepared.height);
  return prepared;
}

export async function recognizeGermanImage(image: ImageData | HTMLCanvasElement | HTMLImageElement): Promise<LocalOcrResult> {
  const worker = await getWorker();
  const result = await worker.recognize(prepareForRecognition(image));
  return {
    text: result.data.text.trim(),
    confidence: result.data.confidence,
    languages: "deu+eng"
  };
}

export async function recognizeGermanFile(file: File): Promise<LocalOcrResult> {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not prepare the local OCR canvas.");
    context.drawImage(bitmap, 0, 0);
    return recognizeGermanImage(canvas);
  } finally {
    bitmap.close();
  }
}

export async function terminateLocalOcr(): Promise<void> {
  if (!workerPromise) return;
  const worker = await workerPromise;
  await worker.terminate();
  workerPromise = null;
}
