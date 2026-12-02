// Demo data for presentations: node scripts/seed-demo.mjs   (add --clear to remove it again)
// Demo reporters use @demo.invalid emails and cannot sign in. Images are drawn SVGs rendered to PNG and hashed like real uploads.
import { DatabaseSync } from "node:sqlite";
import { randomUUID, randomBytes, scryptSync } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const dataDir = path.join(root, "data");
const uploadDir = path.join(dataDir, "uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const db = new DatabaseSync(path.join(dataDir, "lostfound.db"));
db.exec("PRAGMA foreign_keys = ON");

const clear = () => {
  const rows = db.prepare("SELECT i.image_name FROM items i JOIN users u ON u.id=i.user_id WHERE u.email LIKE '%@demo.invalid'").all();
  for (const r of rows) if (r.image_name) fs.rmSync(path.join(uploadDir, r.image_name), { force: true });
  db.prepare("DELETE FROM users WHERE email LIKE '%@demo.invalid'").run();
};
clear();
if (process.argv.includes("--clear")) { console.log("Demo data removed."); process.exit(0); }

const frame = (bg, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="${bg}"/><ellipse cx="200" cy="262" rx="110" ry="12" fill="#231917" opacity=".14"/>${body}</svg>`;
const art = {
  backpack: frame("#e6eef9", `<rect x="130" y="70" width="140" height="190" rx="48" fill="#1f3a6b"/><rect x="150" y="48" width="100" height="40" rx="20" fill="none" stroke="#162a4f" stroke-width="10"/><rect x="152" y="160" width="96" height="70" rx="18" fill="#2c4f8f"/><rect x="170" y="176" width="60" height="8" rx="4" fill="#9db6e3"/><path d="M130 120 C96 140 96 220 130 240 M270 120 C304 140 304 220 270 240" stroke="#162a4f" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="200" cy="120" r="10" fill="#e07a2f"/>`),
  keys: frame("#fdf0dc", `<circle cx="150" cy="130" r="42" fill="none" stroke="#9a9a9a" stroke-width="10"/><g fill="#c9a227"><rect x="180" y="118" width="130" height="24" rx="8"/><rect x="270" y="142" width="14" height="26"/><rect x="292" y="142" width="14" height="18"/></g><g fill="#a9a9a9"><rect x="176" y="150" width="110" height="20" rx="8" transform="rotate(24 176 150)"/></g><rect x="100" y="176" width="52" height="64" rx="12" fill="#b23f2a"/><circle cx="126" cy="192" r="6" fill="#fff8f6"/>`),
  idcard: frame("#e3f4f0", `<g transform="rotate(-6 200 150)"><rect x="90" y="70" width="220" height="140" rx="16" fill="#fff"/><rect x="90" y="70" width="220" height="34" rx="16" fill="#b23f2a"/><rect x="90" y="90" width="220" height="14" fill="#b23f2a"/><circle cx="136" cy="148" r="26" fill="#d9c2bd"/><circle cx="136" cy="140" r="10" fill="#8a6f68"/><path d="M114 172 a22 16 0 0 1 44 0" fill="#8a6f68"/><rect x="180" y="128" width="110" height="10" rx="5" fill="#d8c2be"/><rect x="180" y="150" width="80" height="10" rx="5" fill="#d8c2be"/><rect x="180" y="172" width="96" height="10" rx="5" fill="#d8c2be"/></g>`),
  earbuds: frame("#efe7fb", `<rect x="130" y="120" width="140" height="100" rx="44" fill="#f4f1f8" stroke="#cfc6dc" stroke-width="4"/><path d="M130 160 H270" stroke="#cfc6dc" stroke-width="3"/><circle cx="200" cy="140" r="6" fill="#7b61c9"/><g><ellipse cx="170" cy="90" rx="14" ry="22" fill="#fff" stroke="#cfc6dc" stroke-width="3"/><rect x="164" y="104" width="12" height="30" rx="6" fill="#fff" stroke="#cfc6dc" stroke-width="3"/><ellipse cx="230" cy="90" rx="14" ry="22" fill="#fff" stroke="#cfc6dc" stroke-width="3"/><rect x="224" y="104" width="12" height="30" rx="6" fill="#fff" stroke="#cfc6dc" stroke-width="3"/></g>`),
  book: frame("#fdeceb", `<g transform="rotate(-5 200 150)"><rect x="120" y="50" width="160" height="200" rx="10" fill="#8a2b2b"/><rect x="132" y="50" width="148" height="200" rx="8" fill="#a83a3a"/><rect x="150" y="82" width="104" height="14" rx="7" fill="#ffd9a8"/><rect x="150" y="108" width="70" height="10" rx="5" fill="#ffd9a8" opacity=".8"/><circle cx="202" cy="190" r="26" fill="none" stroke="#ffd9a8" stroke-width="5"/><ellipse cx="202" cy="190" rx="26" ry="9" fill="none" stroke="#ffd9a8" stroke-width="3"/></g>`),
  hoodie: frame("#eceff1", `<path d="M140 80 L110 120 L70 220 L108 232 L134 170 V252 H266 V170 L292 232 L330 220 L290 120 L260 80 C240 104 160 104 140 80Z" fill="#7d8a93"/><path d="M162 86 C170 118 230 118 238 86" fill="none" stroke="#5c6870" stroke-width="8" stroke-linecap="round"/><rect x="164" y="190" width="72" height="44" rx="12" fill="#6d7a83"/><path d="M186 112 V150 M214 112 V150" stroke="#e8edf0" stroke-width="5" stroke-linecap="round"/>`),
  backpack2: fs.readFileSync(path.join(root, "public/art/backpack-b.svg"), "utf8"),
  calculator: fs.readFileSync(path.join(root, "public/art/calculator.svg"), "utf8"),
  bottle: fs.readFileSync(path.join(root, "public/art/bottle.svg"), "utf8"),
  wallet: frame("#f6ecdf", `<rect x="100" y="90" width="200" height="140" rx="22" fill="#7b4a2a"/><rect x="100" y="90" width="200" height="40" rx="22" fill="#8f5b36"/><path d="M96 150 H300" stroke="#5e3a20" stroke-width="3"/><rect x="236" y="148" width="76" height="46" rx="16" fill="#5e3a20"/><circle cx="262" cy="171" r="7" fill="#d9a066"/><path d="M118 180 H214" stroke="#a87348" stroke-width="3" stroke-dasharray="6 6"/>`),
};

async function hash(buffer) {
  const { data } = await sharp(buffer).greyscale().resize(9, 8, { fit: "fill" }).raw().toBuffer({ resolveWithObject: true });
  let bits = 0n;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) bits = (bits << 1n) | (data[r * 9 + c] > data[r * 9 + c + 1] ? 1n : 0n);
  return bits.toString(16).padStart(16, "0");
}

const salt = randomBytes(16).toString("hex");
const passwordHash = `${salt}:${scryptSync(randomBytes(24).toString("hex"), salt, 64).toString("hex")}`;
const people = ["Priya S.", "Daniel K.", "Aisha R.", "Rohan M.", "Meera T.", "Karthik V."];
const userId = people.map((name, i) =>
  Number(db.prepare("INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)").run(name, `demo${i}@demo.invalid`, passwordHash, "student").lastInsertRowid));

const day = (n, h) => { const d = new Date(Date.now() - n * 864e5); d.setHours(h, 20, 0, 0); return d; };
const items = [
  ["lost", "Navy blue backpack", "Navy Wildcraft backpack with a small orange zip pull. Has my lab record inside.", "Bag / wallet", "Block C, Room 204", 1, 10, "backpack", 0, "active"],
  ["found", "Navy backpack left on a bench", "Found near the main lawn bench. Navy with an orange zip pull. Handed nothing over yet.", "Bag / wallet", "Main lawn", 0, 16, "backpack2", 3, "active"],
  ["found", "Bunch of keys with red tag", "Three keys and a red tag on a steel ring, found at the parking gate.", "Keys", "Parking gate", 2, 9, "keys", 1, "active"],
  ["lost", "Student ID card", "College ID, second year CSE. Lost somewhere between the library and canteen.", "ID / cards", "Library to canteen", 1, 13, "idcard", 2, "active"],
  ["found", "White wireless earbuds case", "White charging case with a purple LED, found on a seminar hall seat.", "Phone / electronics", "Seminar hall", 3, 15, "earbuds", 4, "active"],
  ["lost", "Engineering Physics textbook", "Red cover, name written on the inside page. Left on a desk after the lecture.", "Books / stationery", "Block A, Room 101", 4, 11, "book", 5, "active"],
  ["found", "Grey hoodie", "Plain grey zip hoodie, size M, found on the cricket ground stands.", "Clothing", "Cricket ground", 2, 17, "hoodie", 3, "active"],
  ["lost", "Black Casio calculator", "fx-991 with a cracked corner. Needed for the internals next week.", "Phone / electronics", "Library, Block B", 0, 12, "calculator", 0, "active"],
  ["found", "Blue steel water bottle", "Dented 750 ml bottle with a sailboat sticker, found in the canteen.", "Bottle / lunch box", "Canteen", 1, 14, "bottle", 1, "active"],
  ["lost", "Brown leather wallet", "Contains a bus pass and a few notes. Lost near the main gate.", "Bag / wallet", "Main gate", 5, 8, "wallet", 4, "resolved"],
];
for (const [type, title, description, category, location, ago, hour, key, who, status] of items) {
  const png = await sharp(Buffer.from(art[key])).resize(640, 480, { fit: "cover" }).png().toBuffer();
  const name = `${randomUUID()}.png`;
  fs.writeFileSync(path.join(uploadDir, name), png);
  const when = day(ago, hour);
  db.prepare("INSERT INTO items (type,title,description,category,location,date_occurred,image_name,image_hash,status,user_id,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
    .run(type, title, description, category, location, when.toISOString().slice(0, 10), name, await hash(png), status, userId[who], when.toISOString().replace("T", " ").slice(0, 19));
}
console.log(`Seeded ${items.length} demo reports from ${people.length} demo users. Remove with: node scripts/seed-demo.mjs --clear`);
