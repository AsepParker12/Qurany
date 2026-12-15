// Font LPMQ Isep Misbah (Lajnah Pentashihan Mushaf Al-Qur'an, Kemenag RI)
// diambil saat build karena repo ini hanya menyimpan file teks.
// Hasil unduhan dibundel ke APK lewat public/fonts/.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const target = "public/fonts/lpmq-isep-misbah.ttf";
const url = "https://uminabdillah.github.io/fonts/lpmq.ttf";

if (existsSync(target)) {
  console.log("Font LPMQ Isep Misbah sudah ada, lewati unduhan.");
} else {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Unduh font gagal: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  // TTF diawali 00 01 00 00
  if (buf.length < 100_000 || buf.readUInt32BE(0) !== 0x00010000) {
    throw new Error("File font tidak valid, build dihentikan.");
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, buf);
  console.log(`Font LPMQ Isep Misbah terunduh, ${buf.length} byte.`);
}
