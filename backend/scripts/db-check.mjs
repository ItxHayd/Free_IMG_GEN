/**
 * One-off connectivity check: prove the MongoDB connection in `.env` works,
 * then create (or reuse) a dummy account the same way the signup route does.
 *
 * Usage: node backend/scripts/db-check.mjs
 */
import dotenv from "dotenv";
import process from "node:process";
import path from "node:path";
import { fileURLToPath } from "node:url";

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../Model/User.js";

const here = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(here, "..", "..", ".env") });

const mask = (uri) => uri.replace(/:([^:/@]+)@/, ":***@");

/* What dotenv actually parsed vs. the obvious fixes.
 * `.env` is written as `MONGO_URI =mongodb+srv://...` (a space before `=`)
 * and has no database name after the host, so try each variant in turn. */
const raw = process.env.MONGO_URI ?? "";
const trimmed = raw.trim();
const hasDb = !/^mongodb(\+srv)?:\/\/[^/]*\/?$/.test(trimmed);

const candidates = [
  { label: "raw .env value", uri: raw },
  { label: "trimmed", uri: trimmed },
];
if (!hasDb) candidates.push({ label: "trimmed + /ai_img_gen", uri: `${trimmed}ai_img_gen` });

console.log(`dotenv parsed MONGO_URI as: ${mask(JSON.stringify(raw))}`);

for (const { label, uri } of candidates) {
  if (!uri) continue;
  try {
    console.log(`\nTrying [${label}]: ${mask(uri)}`);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
    console.log(`CONNECTED → db "${mongoose.connection.name}"`);

    const collections = await mongoose.connection.db.listCollections()
      .toArray()
      .then((rows) => rows.map((row) => row.name));
    console.log("collections:", collections.length ? collections.join(", ") : "(none)");

    // ── Dummy account ─────────────────────────────────────────
    const email = "dummy@imggene.local";
    const existing = await User.findOne({ Email: email }).exec();
    if (existing) {
      console.log(`dummy account already exists: ${existing._id} (${existing.createdAt})`);
    } else {
      const hashed = await bcrypt.hash("DummyPass123!", 10);
      const created = await User.create({
        Username: "Dummy Tester",
        Email: email,
        Password: hashed,
      });
      console.log(`created dummy account: ${created._id} (email ${email}, createdAt ${created.createdAt})`);
    }
    console.log(`User collection now holds ${await User.countDocuments()} document(s).`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error(`[${label}] FAILED: ${error.name}: ${error.message}`);
  }
}

console.error("\nNo candidate URI could connect. Connection test FAILED.");
process.exit(1);
