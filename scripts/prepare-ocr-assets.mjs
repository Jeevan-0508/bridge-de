import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const repoRoot = path.resolve(import.meta.dirname, "..");
const webRoot = path.join(repoRoot, "apps", "web");
const publicRoot = path.join(webRoot, "public", "ocr");
const tessRoot = path.resolve(path.dirname(require.resolve("tesseract.js", { paths: [webRoot] })), "..");
const corePackageDirectory = fs.readdirSync(path.join(repoRoot, "node_modules", ".pnpm")).find((name) => name.startsWith("tesseract.js-core@"));
if (!corePackageDirectory) throw new Error("tesseract.js-core is not installed");
const coreRoot = path.join(repoRoot, "node_modules", ".pnpm", corePackageDirectory, "node_modules", "tesseract.js-core");

function packageRoot(packageName) {
  return path.dirname(require.resolve(packageName, { paths: [webRoot] }));
}

fs.rmSync(publicRoot, { recursive: true, force: true });
fs.mkdirSync(path.join(publicRoot, "lang"), { recursive: true });
fs.copyFileSync(path.join(tessRoot, "dist", "worker.min.js"), path.join(publicRoot, "worker.min.js"));
for (const filename of fs.readdirSync(coreRoot).filter((name) => name.endsWith(".wasm.js") && name.startsWith("tesseract-core"))) {
  fs.copyFileSync(path.join(coreRoot, filename), path.join(publicRoot, filename));
}

for (const language of ["deu", "eng"]) {
  const languageRoot = packageRoot(`@tesseract.js-data/${language}`);
  fs.copyFileSync(
    path.join(languageRoot, "4.0.0", `${language}.traineddata.gz`),
    path.join(publicRoot, "lang", `${language}.traineddata.gz`),
  );
}

console.log("Prepared local German/English OCR assets.");
