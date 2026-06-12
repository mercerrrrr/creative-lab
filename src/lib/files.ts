import { statSync } from "node:fs";
import path from "node:path";

/**
 * Size of a file under public/, in bytes — read at build time by server
 * components. Returns null while the asset pipeline hasn't produced it yet.
 */
export function publicFileSize(relativePath: string): number | null {
  try {
    return statSync(path.join(process.cwd(), "public", relativePath)).size;
  } catch {
    return null;
  }
}
