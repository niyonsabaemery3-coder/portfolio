// Files instead of a database: a private Vercel Blob store online, the .data/ folder on your computer.
import { del, get, list, put } from "@vercel/blob";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const cloud = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const local = (p: string) => join(process.cwd(), ".data", p);

export async function save(path: string, body: Buffer | string, contentType = "application/json") {
  if (cloud()) return void (await put(path, body, { access: "private", allowOverwrite: true, addRandomSuffix: false, contentType }));
  await mkdir(dirname(local(path)), { recursive: true });
  await writeFile(local(path), body);
}
export async function load(path: string): Promise<Buffer | null> {
  if (!cloud()) return readFile(local(path)).catch(() => null);
  const r = await get(path, { access: "private", useCache: false });
  return r?.statusCode === 200 ? Buffer.from(await new Response(r.stream).arrayBuffer()) : null;
}
export async function names(folder: string): Promise<string[]> {
  if (cloud()) return (await list({ prefix: `${folder}/`, limit: 1000 })).blobs.map((b) => b.pathname);
  return (await readdir(local(folder)).catch(() => [])).map((n) => `${folder}/${n}`);
}
export async function remove(path: string) {
  if (cloud()) await del(path);
  else await rm(local(path), { force: true });
}
