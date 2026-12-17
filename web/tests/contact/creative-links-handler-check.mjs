import fs from "node:fs";
import assert from "node:assert/strict";
import { transformWithOxc } from "vite";
import { Miniflare } from "miniflare";
const modules = {};
const files = {
  "route.js": "app/api/admin/catalog/route.ts",
  "validation.js": "lib/cms/validation.ts",
  "creative.js": "features/creative/schema.ts",
  "schema.js": "features/site-content/schema.ts",
  "uuid.js": "lib/uuid.ts",
};
for (const [name, file] of Object.entries(files)) {
  const code = fs
    .readFileSync(file, "utf8")
    .replaceAll('"../../../../lib/admin-rest"', '"./admin.js"')
    .replaceAll('"../../../../lib/cms/validation"', '"./validation.js"')
    .replaceAll('"../../features/creative/schema"', '"./creative.js"')
    .replaceAll('"../../features/site-content/schema"', '"./schema.js"')
    .replaceAll('"../uuid"', '"./uuid.js"');
  modules[name] = {
    type: "esm",
    contents: (await transformWithOxc(code, file)).code,
  };
}
modules["admin.js"] = {
  type: "esm",
  contents: `export {validUuid} from './uuid.js';
export let calls=[],payload;export function reset(){calls=[];payload=null;}
export const adminJson=(v,status=200)=>Response.json(v,{status});
export const authorizeAdmin=async r=>r.headers.get('x-auth')==='yes'?{adminId:'10000000-0000-4000-8000-000000000002',scenario:r.headers.get('x-scenario')}:null;
export const hasSameOrigin=r=>r.headers.get('origin')===new URL(r.url).origin;
export const readJsonObject=r=>r.json();
export async function adminFetch(auth,path,init){calls.push(path);if(path.startsWith('creative_details?'))return auth.scenario==='missing'?Response.json({code:'42703'},{status:400}):auth.scenario==='offline'?Response.json({code:'unavailable'},{status:503}):Response.json([]);if(path.startsWith('rpc/')){payload=JSON.parse(init.body).p_data;return Response.json('10000000-0000-4000-8000-000000000003');}throw Error('Unexpected endpoint '+path);}`,
};
modules["index.js"] = {
  type: "esm",
  contents: `import * as route from './route.js';import * as mock from './admin.js';export default {fetch(r){if(new URL(r.url).pathname==='/state')return Response.json({calls:mock.calls,payload:mock.payload});mock.reset();return route[r.method](r)}}`,
};
const mf = new Miniflare({
  workers: [
    {
      config: {
        name: "creative-links-regression",
        compatibilityDate: "2026-12-05",
        compatibilityFlags: ["nodejs_compat"],
        manifest: { mainModule: "index.js", modules },
      },
    },
  ],
});
const base = "https://admin.fixture.test";
const body = {
  type: "creative",
  status: "published",
  visibility: "public",
  translations: [
    {
      locale: "fr",
      title: "Deux plateformes",
      slug: "deux-plateformes",
      description: "Une vidéo, deux réseaux.",
    },
  ],
  media: [
    { media_id: "10000000-0000-4000-8000-000000000004", media_role: "cover" },
  ],
  creative: { format: "video", videoUrl: "https://youtu.be/abcdefghijk" },
};
const send = (data, scenario = "current", method = "POST", auth = true) =>
  mf.dispatchFetch(base + "/catalog", {
    method,
    headers: {
      origin: base,
      "Content-Type": "application/json",
      ...(auth ? { "x-auth": "yes" } : {}),
      "x-scenario": scenario,
    },
    body: JSON.stringify(data),
  });
const state = async () => (await mf.dispatchFetch(base + "/state")).json();
try {
  assert.equal((await send(body, "current", "POST", false)).status, 401);
  assert.equal((await send(body, "missing")).status, 201);
  assert.deepEqual((await state()).calls, ["rpc/cms_save_catalog"]);
  const two = {
    ...body,
    creative: {
      ...body.creative,
      videoUrl2: "https://www.tiktok.com/@fixture/video/123456789",
    },
  };
  let response = await send(two, "missing");
  assert.equal(response.status, 503);
  assert.match((await response.json()).error, /202612130007/);
  assert.ok(!(await state()).calls.includes("rpc/cms_save_catalog"));
  response = await send(two, "offline");
  assert.equal(response.status, 503);
  assert.ok(!(await state()).calls.includes("rpc/cms_save_catalog"));
  response = await send(two);
  assert.equal(response.status, 201);
  assert.equal(
    (await state()).payload.creative.videoUrl2,
    two.creative.videoUrl2,
  );
  response = await send(
    { ...two, id: "10000000-0000-4000-8000-000000000003" },
    "current",
    "PATCH",
  );
  assert.equal(response.status, 200);
  for (const videoUrl2 of ["https://evil.test/video", body.creative.videoUrl]) {
    assert.equal(
      (await send({ ...two, creative: { ...two.creative, videoUrl2 } })).status,
      400,
    );
    assert.equal((await state()).calls.length, 0);
  }
  response = await send(
    { ...two, creative: { ...two.creative, videoUrl2: "" } },
    "current",
  );
  assert.equal(response.status, 201);
  assert.equal((await state()).payload.creative.videoUrl2, "");
  console.log(
    "PASS: actual catalog handlers — optional second link, create/update/removal, validation, auth and missing-migration no-write guard",
  );
} finally {
  await mf.dispose();
}
