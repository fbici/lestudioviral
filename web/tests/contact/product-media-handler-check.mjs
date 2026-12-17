import fs from "node:fs";
import assert from "node:assert/strict";
import { transformWithOxc } from "vite";
import { Miniflare } from "miniflare";
let code = fs
  .readFileSync("app/api/media/[...key]/route.ts", "utf8")
  .replace('"../../../../lib/admin-rest"', '"./fixtures.js"')
  .replace('"../../../../lib/worker-env"', '"./fixtures.js"')
  .replace('"../../../../lib/supabase/public"', '"./fixtures.js"');
const fixtures = `let mode='public';export function setMode(v){mode=v}const row={storage_key:'fixture/cover.png',mime_type:'image/png'};export const queryPublicRest=async()=>({data:mode==='public'||mode==='missing-object'?[row]:[]});export const authorizeAdmin=async r=>r.headers.get('cookie')==='fixture-admin'?{}:null;export const adminFetch=async()=>Response.json([row]);export const env={MEDIA:{head:async key=>mode==='missing-object'?null:{size:8},get:async (key,options)=>mode==='missing-object'||key!=='fixture/cover.png'?null:{size:8,body:new Uint8Array([137,80,78,71,13,10,26,10]).slice(options?.range?.offset||0,options?.range?options.range.offset+options.range.length:8),writeHttpMetadata(h){h.set('Content-Type','image/png')}}}};`;
const modules = {
  "route.js": {
    type: "esm",
    contents: (await transformWithOxc(code, "route.ts")).code,
  },
  "fixtures.js": { type: "esm", contents: fixtures },
  "index.js": {
    type: "esm",
    contents: `import {GET}from'./route.js';import{setMode}from'./fixtures.js';export default{fetch(r){const u=new URL(r.url);setMode(u.searchParams.get('mode')||'public');return GET(r,{params:Promise.resolve({key:(u.searchParams.get('key')||'fixture/cover.png').split('/')})})}}`,
  },
};
const mf = new Miniflare({
  workers: [
    {
      config: {
        name: "product-media-handler-regression",
        compatibilityDate: "2026-12-05",
        compatibilityFlags: ["nodejs_compat"],
        manifest: { mainModule: "index.js", modules },
      },
    },
  ],
});
try {
  let r = await mf.dispatchFetch("https://test.example/?mode=public");
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("content-type"), "image/png");
  assert.match(r.headers.get("cache-control"), /public/);
  assert.equal((await r.arrayBuffer()).byteLength, 8);
  r = await mf.dispatchFetch("https://test.example/?mode=private");
  assert.equal(r.status, 404);
  r = await mf.dispatchFetch("https://test.example/?mode=private", {
    headers: { cookie: "fixture-admin" },
  });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("cache-control"), "private, no-store");
  assert.equal(
    (await mf.dispatchFetch("https://test.example/?mode=missing-object"))
      .status,
    404,
  );
  assert.equal(
    (await mf.dispatchFetch("https://test.example/?key=../secret")).status,
    404,
  );
  r = await mf.dispatchFetch("https://test.example/?mode=public", {
    headers: { Range: "bytes=2-5" },
  });
  assert.equal(r.status, 206);
  assert.equal(r.headers.get("content-range"), "bytes 2-5/8");
  assert.equal((await r.arrayBuffer()).byteLength, 4);
  r = await mf.dispatchFetch("https://test.example/?mode=public", {
    headers: { Range: "bytes=99-" },
  });
  assert.equal(r.status, 416);
  r = await mf.dispatchFetch("https://test.example/?mode=private", {
    headers: { Range: "bytes=2-5" },
  });
  assert.equal(r.status, 404);
  fs.mkdirSync("../docs/validation-storefront", { recursive: true });
  fs.writeFileSync(
    "../docs/validation-storefront/media-handler.json",
    JSON.stringify(
      {
        status: "PASS",
        checks: [
          "Actual media handler serves authorised published image bytes with correct MIME",
          "Private media unavailable anonymously; authenticated private preview stays no-store",
          "Missing R2 object and invalid paths fail closed; authorised byte-range seeking returns 206, invalid range 416, private range cannot bypass authentication",
        ],
        scope:
          "Real handler in workerd, auth/public RLS results/R2 mocked; no production access",
      },
      null,
      2,
    ),
  );
  console.log("PASS: 3 actual product media handler groups");
} finally {
  await mf.dispose();
}
