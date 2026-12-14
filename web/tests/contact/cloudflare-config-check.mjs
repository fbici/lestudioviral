// Run after npm run build. Inspect the actual artifact consumed by cf upload,
// rather than checking only the TypeScript source or contacting a live account.
import assert from "node:assert/strict";
import fs from "node:fs";
const config = JSON.parse(
  fs.readFileSync(
    ".cloudflare/output/v1/workers/default/worker.config.json",
    "utf8",
  ),
);
assert.equal(config.name, "lestudioviral");
assert.equal(
  config.observability?.issues?.enabled,
  true,
  "Preserve the existing remote Issues setting in the deployment artifact",
);
const result = {
  status: "PASS",
  worker: config.name,
  observability: config.observability,
  scope:
    "Generated local build artifact only. No upload or live Cloudflare account verification.",
};
fs.mkdirSync("../docs/validation-home-journal", { recursive: true });
fs.writeFileSync(
  "../docs/validation-home-journal/cloudflare-config.json",
  JSON.stringify(result, null, 2),
);
console.log(
  "PASS: generated Worker configuration preserves observability.issues.enabled=true",
);
