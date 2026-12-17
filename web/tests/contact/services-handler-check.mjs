import fs from "node:fs";
import assert from "node:assert/strict";
import { transformWithOxc } from "vite";
import { Miniflare } from "miniflare";
const source = fs
  .readFileSync("app/api/admin/services/route.ts", "utf8")
  .replace('"../../../../lib/admin-rest"', '"./admin.js"')
  .replace('"../../../../lib/cms/validation"', '"./validation.js"')
  .replace('"../../../../features/offers/icons"', '"./icons.js"');
const validation = fs
  .readFileSync("lib/cms/validation.ts", "utf8")
  .replace('"../../features/site-content/schema"', '"./schema.js"')
  .replace('"../uuid"', '"./uuid.js"')
  .replace('"../../features/creative/schema"', '"./creative.js"');
const mock = `import {validUuid} from './uuid.js';export {validUuid};
export const adminJson=(v,status=200)=>Response.json(v,{status});
export const authorizeAdmin=async r=>r.headers.get('x-fixture-auth')==='yes'?{adminId:'10000000-0000-4000-8000-000000000002',scenario:r.headers.get('x-fixture-scenario')||'current'}:null;
export const hasSameOrigin=r=>r.headers.get('origin')===new URL(r.url).origin;
export const readJsonObject=async r=>r.json();
export let lastPayload;
export async function adminFetch(auth,path,init){
 if(path==='service_offers?select=icon_name&limit=0')return auth.scenario==='legacy'?new Response('',{status:400}):Response.json([]);
 if(path.startsWith('rpc/')){lastPayload=JSON.parse(init.body).p_data;return Response.json('10000000-0000-4000-8000-000000000001',{headers:{'x-fixture-payload':JSON.stringify(JSON.parse(init.body).p_data)}});}
 if(path.startsWith('categories?'))return Response.json([{id:'10000000-0000-4000-8000-000000000081',is_active:true,translations:[{locale:'fr',name:'IA',slug:'ia'}]}]);
 if(path.startsWith('service_offer_categories?'))return auth.scenario==='legacy'?new Response('',{status:404}):Response.json([]);
 if(path.includes('categoryLinks:')&&auth.scenario!=='current')return new Response('',{status:400});
 if(path.includes('illustration:')&&auth.scenario==='legacy')return new Response('',{status:400});
 return Response.json([{id:'fixture',translations:[],...(path.includes('illustration:')?{illustration:{storage_key:'chosen'}}:{}),...(path.includes('categoryLinks:')?{categoryLinks:[{category_id:'10000000-0000-4000-8000-000000000081'}]}:{})}]);
}`;
const modules = {};
for (const [name, code] of Object.entries({
  "route.js": source,
  "icons.js": fs.readFileSync("features/offers/icons.ts", "utf8"),
  "validation.js": validation,
  "creative.js": fs.readFileSync("features/creative/schema.ts", "utf8"),
  "schema.js": fs.readFileSync("features/site-content/schema.ts", "utf8"),
  "uuid.js": fs.readFileSync("lib/uuid.ts", "utf8"),
  "admin.js": mock,
})) {
  modules[name] = {
    type: "esm",
    contents: (await transformWithOxc(code, name + ".ts")).code,
  };
}
modules["index.js"] = {
  type: "esm",
  contents: `import {GET,POST,PATCH} from './route.js';import * as fixture from './admin.js';export default {fetch(r){if(new URL(r.url).pathname==='/__fixture-payload')return Response.json(fixture.lastPayload);return r.method==='GET'?GET(r):r.method==='PATCH'?PATCH(r):POST(r)}}`,
};
const mf = new Miniflare({
  workers: [
    {
      config: {
        name: "services-handler-regression",
        compatibilityDate: "2026-12-05",
        compatibilityFlags: ["nodejs_compat"],
        manifest: { mainModule: "index.js", modules },
      },
    },
  ],
});
const checks = [];
try {
  const call = (
    method = "GET",
    scenario = "current",
    body,
    authorized = true,
    origin = "https://test.example",
  ) =>
    mf.dispatchFetch("https://test.example/api/admin/services", {
      method,
      headers: {
        "x-fixture-auth": authorized ? "yes" : "no",
        "x-fixture-scenario": scenario,
        origin,
        "content-type": "application/json",
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  assert.equal((await call("GET", "current", undefined, false)).status, 401);
  const payload = {
    status: "published",
    translations: [
      { locale: "fr", title: "Une expertise", slug: "une-expertise" },
    ],
    categoryIds: ["10000000-0000-4000-8000-000000000081"],
  };
  assert.equal((await call("POST", "current", payload, false)).status, 401);
  assert.equal(
    (await call("POST", "current", payload, true, "https://evil.example"))
      .status,
    403,
  );
  assert.equal((await call("POST", "current", payload)).status, 201);
  assert.equal((await call("POST", "legacy", payload)).status, 400);
  for (const bad of [
    "wrong",
    null,
    ["invalid-id"],
    Array(21).fill(payload.categoryIds[0]),
  ])
    assert.equal(
      (await call("POST", "current", { ...payload, categoryIds: bad })).status,
      400,
    );
  checks.push(
    "Real services handler in workerd: auth and same-origin gates preserved, UUID/array/count validation rejects bad categories, old RPC capability guarded before saving",
  );
  for (const [scenario, categoriesEnabled, illustrationsEnabled] of [
    ["current", true, true],
    ["images-only", false, true],
    ["legacy", false, false],
  ]) {
    const response = await call("GET", scenario);
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.equal(data.categoriesEnabled, categoriesEnabled);
    assert.equal(data.illustrationsEnabled, illustrationsEnabled);
    assert.equal(data.categories.length, 1);
    assert.equal(data.items.length, 1);
  }
  checks.push(
    "Real GET handler detects current, image-only and legacy schemas independently; existing management/images survive missing category migration",
  );
  let response = await call("POST", "current", {
    ...payload,
    iconName: "camera",
  });
  assert.equal(response.status, 201);
  assert.equal(
    (
      await (
        await mf.dispatchFetch("https://test.example/__fixture-payload")
      ).json()
    ).iconName,
    "camera",
  );
  assert.equal(
    (await call("POST", "current", { ...payload, iconName: "<svg>" })).status,
    400,
  );
  assert.equal(
    (
      await call("POST", "legacy", {
        ...payload,
        categoryIds: undefined,
        iconName: "camera",
      })
    ).status,
    400,
  );
  const withIcon = await (await call("GET", "current")).json();
  const withoutIcon = await (await call("GET", "legacy")).json();
  assert.equal(withIcon.iconsEnabled, true);
  assert.equal(withoutIcon.iconsEnabled, false);
  checks.push(
    "Icon allowlist validated by actual handler; schema probe blocks silent legacy writes and reports missing icon migration",
  );
  fs.mkdirSync("../docs/validation-public-polish", { recursive: true });
  fs.writeFileSync(
    "../docs/validation-public-polish/services-handler.json",
    JSON.stringify(
      {
        status: "PASS",
        checks,
        scope:
          "Real route and validation code in workerd; auth/data adapters mocked, no real credentials or database",
      },
      null,
      2,
    ),
  );
  console.log(`PASS: ${checks.length} real services API groups`);
} finally {
  await mf.dispose();
}
