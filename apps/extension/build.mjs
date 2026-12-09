import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const dist = resolve(root, "dist");
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await cp(resolve(root, "src"), dist, { recursive: true });
await writeFile(resolve(dist, "README.txt"), "BRIDGE DE extension — unpack dist in Chrome/Edge developer mode. Store publication is not claimed.\n");
console.log(`Extension package prepared at ${dist}`);
