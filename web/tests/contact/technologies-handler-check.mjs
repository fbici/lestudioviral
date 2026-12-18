import fs from "node:fs";
import assert from "node:assert/strict";
import { transformWithOxc } from "vite";
import { Miniflare } from "miniflare";
const modules = {};
for (const [name, file] of Object.entries({
  "icons.js": "features/technologies/icons.ts",
  "workspace.js": "app/api/admin/workspace/route.ts",
  "catalog.js": "app/api/admin/catalog/route.ts",
  "validation.js": "lib/cms/validation.ts",
  "creative.js": "features/creative/schema.ts",
  "schema.js": "features/site-content/schema.ts",
  "uuid.js": "lib/uuid.ts",
})) {
  const code = fs
    .readFileSync(file, "utf8")
    .replaceAll('"../../../../features/technologies/icons"', '"./icons.js"')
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
  contents: `export {validUuid}from'./uuid.js';export let items=[],calls=[],saved=null,audits=[];let n=30;
export const adminJson=(v,status=200)=>Response.json(v,{status});export const hasSameOrigin=r=>r.headers.get('origin')===new URL(r.url).origin;
export const readJsonObject=r=>r.json();export const authorizeAdmin=async r=>r.headers.get('x-auth')==='yes'?{adminId:'10000000-0000-4000-8000-000000000002',scenario:r.headers.get('x-scenario')}:null;
export const auditAdminAction=async(ctx,action,type,id)=>{audits.push({action,type,id});return ctx.scenario!=='audit-failure'};
export async function adminFetch(ctx,path,init={}){calls.push(path);if(path.startsWith('rpc/')){if(ctx.scenario==='missing')return Response.json({code:'PGRST202'},{status:404});saved={path,data:JSON.parse(init.body).p_data};return Response.json('10000000-0000-4000-8000-000000000003');}
 const u=new URL(path,'https://db.fixture.test/');if(u.pathname!='/technologies')throw Error('Unexpected endpoint '+path);const method=init.method||'GET';if(method==='GET')return Response.json(items);const id=u.searchParams.get('id')?.slice(3),index=items.findIndex(t=>t.id===id);
 if(method==='DELETE'){if(ctx.scenario==='used')return Response.json({code:'23503'},{status:409});return Response.json(index<0?[]:items.splice(index,1));}
 const data=JSON.parse(init.body);if(ctx.scenario==='icons-missing')return Response.json({code:'PGRST204'},{status:400});if(items.some(t=>t.id!==id&&(t.name===data.name||t.slug===data.slug)))return Response.json({code:'23505'},{status:409});
 if(method==='POST'){const row={id:'10000000-0000-4000-8000-'+String(++n).padStart(12,'0'),...data};items.push(row);return Response.json([row]);}if(index<0)return Response.json([]);items[index]={...items[index],...data};return Response.json([items[index]]);
}`,
};
modules["index.js"] = {
  type: "esm",
  contents: `import*as workspace from'./workspace.js';import*as catalog from'./catalog.js';import*as mock from'./admin.js';export default{fetch(r){const path=new URL(r.url).pathname;if(path==='/state')return Response.json({items:mock.items,calls:mock.calls,saved:mock.saved,audits:mock.audits});return(path==='/catalog'?catalog:workspace)[r.method](r)}}`,
};
const mf = new Miniflare({
  workers: [
    {
      config: {
        name: "technologies-handler-regression",
        compatibilityDate: "2026-12-05",
        compatibilityFlags: ["nodejs_compat"],
        manifest: { mainModule: "index.js", modules },
      },
    },
  ],
});
const base = "https://admin.fixture.test";
const request = (
  path,
  method = "GET",
  body,
  scenario = "",
  auth = true,
  origin = base,
) =>
  mf.dispatchFetch(base + path, {
    method,
    headers: {
      origin,
      "Content-Type": "application/json",
      ...(auth ? { "x-auth": "yes" } : {}),
      "x-scenario": scenario,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
const endpoint = "/workspace?resource=technologies";
const state = async () => (await request("/state")).json();
try {
  assert.equal(
    (await request(endpoint, "GET", undefined, "", false)).status,
    401,
  );
  assert.equal(
    (
      await request(
        endpoint,
        "POST",
        { name: "React", slug: "react" },
        "",
        true,
        "https://evil.test",
      )
    ).status,
    403,
  );
  let r = await request(endpoint, "POST", { name: "React", slug: "react" });
  assert.equal(r.status, 201);
  const id = (await r.json()).id;
  assert.equal(
    (await request(endpoint, "POST", { name: "React", slug: "react" })).status,
    409,
  );
  assert.equal(
    (await request(endpoint, "POST", { name: "", slug: "bad slug" })).status,
    400,
  );
  assert.equal(
    (await request(endpoint, "PATCH", { id, name: "React 19", slug: "react" }))
      .status,
    200,
  );
  assert.equal(
    (await (await request(endpoint)).json()).items[0].name,
    "React 19",
  );
  assert.equal(
    (await request(endpoint + "&id=" + id, "DELETE", undefined, "used")).status,
    409,
  );
  assert.equal((await state()).items.length, 1);
  assert.equal(
    (
      await request(endpoint, "PATCH", {
        id,
        name: "React 19",
        slug: "react",
        iconKey: "react",
      })
    ).status,
    200,
  );
  assert.equal((await state()).items[0].icon_key, "react");
  assert.equal(
    (
      await request(endpoint, "PATCH", {
        id,
        name: "React renamed",
        slug: "react",
      })
    ).status,
    200,
  );
  assert.equal((await state()).items[0].icon_key, "react");
  for (const iconKey of [
    "https://evil.test/icon.svg",
    "../../file",
    "<svg onload=alert(1)>",
    "not-an-icon",
    12,
  ])
    assert.equal(
      (
        await request(endpoint, "PATCH", {
          id,
          name: "React",
          slug: "react",
          iconKey,
        })
      ).status,
      400,
    );
  const missing = await request(
    endpoint,
    "PATCH",
    { id, name: "React", slug: "react", iconKey: "react" },
    "icons-missing",
  );
  assert.equal(missing.status, 502);
  assert.match((await missing.json()).error, /202612130010/);
  assert.equal(
    (
      await request(endpoint, "PATCH", {
        id,
        name: "React 19",
        slug: "react",
        iconKey: "generic",
      })
    ).status,
    200,
  );
  assert.equal((await state()).items[0].icon_key, "generic");
  assert.equal(
    (
      await request(endpoint, "PATCH", {
        id,
        name: "React 19",
        slug: "react",
        iconKey: null,
      })
    ).status,
    200,
  );
  assert.equal((await state()).items[0].icon_key, null);
  const data = {
    type: "project",
    status: "draft",
    visibility: "private",
    translations: [
      { locale: "fr", title: "Projet technique", slug: "projet-technique" },
    ],
    technologyIds: [id, id],
  };
  r = await request("/catalog", "POST", data);
  assert.equal(r.status, 201);
  assert.equal((await state()).saved.path, "rpc/cms_save_catalog_technologies");
  assert.deepEqual((await state()).saved.data.technologyIds, [id]);
  const previous = (await state()).saved;
  r = await request("/catalog", "POST", data, "missing");
  assert.equal(r.status, 502);
  assert.match((await r.json()).error, /202612130008/);
  assert.deepEqual((await state()).saved, previous);
  assert.equal(
    (await request("/catalog", "POST", { ...data, technologyIds: ["invalid"] }))
      .status,
    400,
  );
  assert.equal(
    (
      await request("/catalog", "PATCH", {
        ...data,
        id: "10000000-0000-4000-8000-000000000003",
        technologyIds: [],
      })
    ).status,
    200,
  );
  assert.deepEqual((await state()).saved.data.technologyIds, []);
  assert.equal((await request(endpoint + "&id=" + id, "DELETE")).status, 200);
  assert.equal((await request(endpoint + "&id=" + id, "DELETE")).status, 404);
  assert.ok(
    (await state()).audits.some((a) => a.action === "technology.create"),
  );
  assert.ok(
    (await state()).audits.some((a) => a.action === "technology.update"),
  );
  assert.ok(
    (await state()).audits.some((a) => a.action === "technology.delete"),
  );
  console.log(
    "PASS: actual technology/workspace/catalog handlers — auth/origin, CRUD, uniqueness, used deletion protection, audit, ID selection and explicit missing-migration failure",
  );
} finally {
  await mf.dispose();
}
