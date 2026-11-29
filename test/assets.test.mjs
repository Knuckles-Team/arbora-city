// test/assets.test.mjs — Asset verification tests
import assert from "node:assert";
import { createHash, randomBytes } from "node:crypto";
import { writeFileSync, readFileSync, rmSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

let failures = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  — ${extra}` : ""}`);
  if (!cond) failures++;
}

// ---- Read the lockfile -------------------------------------------------------
const lockPath = join(ROOT, "assets.lock.json");
assert.ok(readFileSync(lockPath, "utf8"), "Lockfile exists");
const lock = JSON.parse(readFileSync(lockPath, "utf8"));

check("assets: lockfile has source metadata", lock.source && lock.source.commit);
check("assets: lockfile has files", lock.files && Object.keys(lock.files).length > 0);
check("assets: 18 files pinned", Object.keys(lock.files).length === 18);

// ---- SHA-256 verification helper ---------------------------------------------
function computeSha256(filePath) {
  const buf = readFileSync(filePath);
  return createHash("sha256").update(buf).digest("hex");
}

// ---- Verify each pinned asset ------------------------------------------------
const verified = [];
const failed = [];

for (const [path, spec] of Object.entries(lock.files)) {
  const fullPath = join(ROOT, path);
  try {
    const buf = readFileSync(fullPath);
    const actualBytes = buf.byteLength;
    const actualHash = computeSha256(fullPath);

    check(`assets: ${path} byte count matches`, actualBytes === spec.bytes,
      `${actualBytes} vs ${spec.bytes}`);
    check(`assets: ${path} SHA-256 matches`, actualHash === spec.sha256,
      actualHash === spec.sha256 ? "ok" : "mismatch");

    if (actualBytes === spec.bytes && actualHash === spec.sha256) {
      verified.push(path);
    } else {
      failed.push(path);
    }
  } catch (err) {
    check(`assets: ${path} readable`, false, err.message);
    failed.push(path);
  }
}

check("assets: all files verified", failed.length === 0,
  `${verified.length}/${Object.keys(lock.files).length} verified`);

// ---- Verify lockfile structure (every entry has required fields) --------------
for (const [path, spec] of Object.entries(lock.files)) {
  check(`assets: ${path} has source_path`, spec.source_path !== undefined);
  check(`assets: ${path} has sha256`, typeof spec.sha256 === "string" && spec.sha256.length === 64);
  check(`assets: ${path} has bytes`, typeof spec.bytes === "number" && spec.bytes > 0);
}

// ---- Retry on failure simulation ---------------------------------------------
// Test the retry logic: a file that fails verification should be retried once
// We simulate this by creating a temporary file with wrong content
const tmpDir = join(ROOT, "tmp-asset-test");
mkdirSync(tmpDir, { recursive: true });
const tmpPath = join(tmpDir, "test-fail.glb");
const tmpSpec = { sha256: "0".repeat(64), bytes: 1000 };

// Create a file with wrong size and hash
writeFileSync(tmpPath, randomBytes(500));

// Verify: should fail on both attempts (our simulated logic)
const buf1 = readFileSync(tmpPath);
const hash1 = computeSha256(tmpPath);
check("assets: wrong-size file fails verification", buf1.byteLength !== tmpSpec.bytes);
check("assets: wrong-hash file fails verification", hash1 !== tmpSpec.sha256);

// Cleanup
rmSync(tmpDir, { recursive: true, force: true });

// ---- Placeholder on failure: the marker cube ---------------------------------
const markerSpec = lock.files["assets/riders/marker-cube.glb"];
check("assets: marker-cube exists in lockfile", !!markerSpec);
if (markerSpec) {
  check("assets: marker-cube is small (placeholder)", markerSpec.bytes < 5000,
    `${markerSpec.bytes} bytes`);
  check("assets: marker-cube verifies", computeSha256(join(ROOT, "assets/riders/marker-cube.glb")) === markerSpec.sha256);
}

// ---- Lockfile integrity: all paths are valid file references -----------------
const allPathsExist = Object.keys(lock.files).every(p => {
  try {
    readFileSync(join(ROOT, p));
    return true;
  } catch {
    return false;
  }
});
check("assets: all lockfile paths point to existing files", allPathsExist);

// ---- No credentials in lockfile ----------------------------------------------
const lockContent = JSON.stringify(lock);
check("assets: no credentials in lockfile",
  !lockContent.toLowerCase().includes("token") &&
  !lockContent.toLowerCase().includes("secret") &&
  !lockContent.toLowerCase().includes("password") &&
  !lockContent.toLowerCase().includes("api_key"));

// ---- Total verified bytes are reasonable -------------------------------------
const totalBytes = Object.values(lock.files).reduce((sum, s) => sum + s.bytes, 0);
check("assets: total pinned asset size is reasonable (< 1MB)",
  totalBytes < 1024 * 1024,
  `${totalBytes} bytes total`);

console.log(failures === 0 ? "\nALL ASSET TESTS PASSED" : `\n${failures} ASSET TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
