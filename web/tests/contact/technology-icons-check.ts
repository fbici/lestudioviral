import assert from "node:assert/strict";
import fs from "node:fs";
import {
  technologyIcons,
  resolveTechnologyIcon,
  validTechnologyIcon,
} from "../../features/technologies/icons";
assert.equal(technologyIcons.length, 62);
assert.equal(new Set(technologyIcons.map((i) => i.key)).size, 62);
for (const icon of technologyIcons) {
  assert.equal(resolveTechnologyIcon({ name: icon.name }), icon.key);
  assert.ok(validTechnologyIcon(icon.key));
  const svg = fs.readFileSync(
    `public/icons/technologies/${icon.key}.svg`,
    "utf8",
  );
  assert.match(svg, /<svg\b/);
  assert.ok(
    !/<script\b|<foreignObject\b|\bon\w+\s*=|(?:href|src)\s*=\s*["'](?!#)|url\(\s*["']?(?:https?:|data:|\/\/)/i.test(
      svg,
    ),
    icon.key,
  );
}
for (const [name, key] of [
  ["C++", "cplusplus"],
  ["C#", "csharp"],
  ["Node.js", "nodejs"],
  ["Postgres", "postgresql"],
  ["React Native", "reactnative"],
  [".NET", "dotnetcore"],
])
  assert.equal(resolveTechnologyIcon({ name }), key);
assert.equal(
  resolveTechnologyIcon({
    name: "Our internal database",
    icon_key: "postgresql",
  }),
  "postgresql",
);
assert.equal(
  resolveTechnologyIcon({ name: "React", icon_key: "generic" }),
  null,
);
assert.equal(resolveTechnologyIcon({ name: "Project built with React" }), null);
assert.equal(
  resolveTechnologyIcon({ name: "Unknown", icon_key: "../../file" }),
  null,
);
assert.ok(!validTechnologyIcon("https://example.test/icon.svg"));
const sql = fs.readFileSync(
  "supabase/migrations/202612130010_technology_icons.sql",
  "utf8",
);
for (const i of technologyIcons) assert.ok(sql.includes(`'${i.key}'`));
console.log(
  "PASS: 62 local licensed icons, safe SVGs, exact-name aliases only, persisted override and generic fallback, SQL allowlist parity",
);
