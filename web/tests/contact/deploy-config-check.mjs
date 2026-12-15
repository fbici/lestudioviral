import assert from "node:assert/strict";
import fs from "node:fs";

// Run after npm run build. Inspect only generated configuration, no credentials.
const file = ".cloudflare/output/v1/workers/default/worker.config.json";
const config = JSON.parse(fs.readFileSync(file, "utf8"));
assert.equal(config.name, "lestudioviral");
assert.deepEqual(config.observability, { logs: { enabled: true } });
fs.mkdirSync("../docs/validation-i18n-services", { recursive: true });
fs.writeFileSync("../docs/validation-i18n-services/deploy-config.json", JSON.stringify({
  status: "PASS",
  checks: [
    "Compiled deployment targets the existing lestudioviral Worker",
    "Generated observability exactly matches supplied Dashboard setting: logs enabled, no added Issues setting",
  ],
  scope: "Local build artifact only; no remote access, force flag, secret write or deployment",
}, null, 2));
console.log("PASS: compiled deployment observability matches supplied Dashboard settings");
