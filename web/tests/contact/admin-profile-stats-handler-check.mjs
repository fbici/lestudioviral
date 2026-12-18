import fs from "node:fs";
import assert from "node:assert/strict";
import { transformWithOxc } from "vite";
import { Miniflare } from "miniflare";
const modules = {};
for (const [name, file] of Object.entries({
  "profile.js": "app/api/admin/profile/route.ts",
  "stats.js": "app/api/admin/catalog/stats/route.ts",
  "uuid.js": "lib/uuid.ts",
})) {
  const code = fs
    .readFileSync(file, "utf8")
    .replace(/"\.\.\/(?:\.\.\/)*lib\/admin-rest"/g, '"./admin.js"');
  modules[name] = {
    type: "esm",
    contents: (await transformWithOxc(code, file)).code,
  };
}
modules["admin.js"] = {
  type: "esm",
  contents: `export{validUuid}from'./uuid.js';export let row={display_name:'Admin test',job_title:'Développeur',bio:'Profil privé',avatar_media_id:null,created_at:'2026-12-01T00:00:00Z'},calls=[],audits=[];
export const adminJson=(v,status=200)=>Response.json(v,{status});export const hasSameOrigin=r=>r.headers.get('origin')===new URL(r.url).origin;export const readJsonObject=r=>r.json().catch(()=>null);
export const authorizeAdmin=async r=>r.headers.get('x-auth')==='yes'?{adminId:'10000000-0000-4000-8000-000000000002',authUserId:'10000000-0000-4000-8000-000000000001',scenario:r.headers.get('x-scenario')}:null;
export const auditAdminAction=async(ctx,action,type,id)=>{audits.push({action,type,id});return ctx.scenario!=='audit-fail'};
export async function adminFetch(ctx,path,init={}){
 calls.push({path,...init});const u=new URL(path,'https://db.test'),scenario=ctx.scenario;
 if(u.pathname==='/catalog_items'){
  if(scenario==='stats-fail')return Response.json({},{status:500});
  if(init.headers?.Prefer!=='count=exact'||u.searchParams.get('limit')!=='0'||u.searchParams.has('status'))throw Error('Incorrect count query');
  const counts={'eq.product':235,'in.(project,experiment)':19,'eq.creative':8};const count=counts[u.searchParams.get('item_type')];return Response.json([],{headers:{'content-range':scenario==='bad-range'?'*/*':'*/'+count}});
 }
 if(u.pathname==='/media_assets'){
  if(scenario==='missing-asset')return Response.json([]);
  return Response.json([{id:'10000000-0000-4000-8000-000000000090',storage_key:'uploads/avatar-test',mime_type:scenario==='bad-image'?'image/svg+xml':'image/png',file_size:scenario==='large-image'?12000000:1024}]);
 }
 if(u.pathname!=='/admin_users'||u.searchParams.get('id')!=='eq.10000000-0000-4000-8000-000000000002'||u.searchParams.get('auth_user_id')!=='eq.10000000-0000-4000-8000-000000000001')throw Error('Not scoped to session');
 if(init.method==='PATCH'){
  if(scenario==='missing-migration')return Response.json({code:'PGRST204'},{status:400});
  if(scenario==='write-fail')return Response.json({code:'23503'},{status:400});
  row={...row,...JSON.parse(init.body)};
 }
 if(scenario==='legacy'){const {avatar_media_id,job_title,bio,...legacy}=row;return Response.json([legacy]);}
 return Response.json(scenario==='no-profile'?[]:[row]);
}`,
};
modules["index.js"] = {
  type: "esm",
  contents: `import*as p from'./profile.js';import*as s from'./stats.js';import*as m from'./admin.js';export default{fetch(r){if(new URL(r.url).pathname==='/state')return Response.json({row:m.row,calls:m.calls,audits:m.audits});return(new URL(r.url).pathname==='/stats'?s:p)[r.method](r)}}`,
};
const mf = new Miniflare({
  workers: [
    {
      config: {
        name: "profile-stats-handler-tests",
        compatibilityDate: "2026-12-05",
        compatibilityFlags: ["nodejs_compat"],
        manifest: { mainModule: "index.js", modules },
      },
    },
  ],
});
const base = "https://admin.test";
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
const state = async () => (await request("/state")).json();
try {
  assert.equal(
    (await request("/profile", "GET", undefined, "", false)).status,
    401,
  );
  assert.equal(
    (await request("/stats", "GET", undefined, "", false)).status,
    401,
  );
  const initial = await (await request("/profile?id=another-admin")).json();
  assert.equal(initial.profile.displayName, "Admin test");
  assert.equal(initial.editable, true);
  assert.equal(
    (await (await request("/profile", "GET", undefined, "legacy")).json())
      .editable,
    false,
  );
  const payload = {
    displayName: "Nouveau nom",
    jobTitle: "Analyste programmeur",
    bio: "Texte privé",
    avatarMediaId: "10000000-0000-4000-8000-000000000090",
  };
  assert.equal(
    (await request("/profile", "PATCH", payload, "", true, "https://evil.test"))
      .status,
    403,
  );
  for (const extra of [
    { id: "another-admin" },
    { is_active: false },
    { auth_user_id: "other" },
    { email: "other@test" },
    { role: "owner" },
    { avatarUrl: "https://evil.test/avatar.png" },
  ])
    assert.equal(
      (await request("/profile", "PATCH", { ...payload, ...extra })).status,
      400,
    );
  for (const bad of [
    { displayName: "a" },
    { bio: "x".repeat(501) },
    { avatarMediaId: "invalid" },
  ])
    assert.equal(
      (await request("/profile", "PATCH", { ...payload, ...bad })).status,
      400,
    );
  for (const scenario of ["missing-asset", "bad-image", "large-image"])
    assert.equal(
      (await request("/profile", "PATCH", payload, scenario)).status,
      400,
    );
  const missing = await request(
    "/profile",
    "PATCH",
    payload,
    "missing-migration",
  );
  assert.equal(missing.status, 502);
  assert.match((await missing.json()).error, /202612130011/);
  assert.equal((await state()).row.display_name, "Admin test");
  const saved = await (await request("/profile", "PATCH", payload)).json();
  assert.equal(saved.profile.avatarUrl, "/api/media/uploads/avatar-test");
  assert.equal(saved.profile.displayName, payload.displayName);
  assert.equal(
    (await state()).audits[0].id,
    "10000000-0000-4000-8000-000000000002",
  );
  assert.equal(
    (await (await request("/profile")).json()).profile.avatarMediaId,
    payload.avatarMediaId,
  );
  assert.equal(
    (
      await request(
        "/profile",
        "PATCH",
        { ...payload, displayName: "Failure" },
        "write-fail",
      )
    ).status,
    502,
  );
  assert.equal((await state()).row.display_name, payload.displayName);
  assert.ok(
    (
      await (
        await request(
          "/profile",
          "PATCH",
          { ...payload, avatarMediaId: null },
          "audit-fail",
        )
      ).json()
    ).warning,
  );
  assert.equal((await state()).row.avatar_media_id, null);
  assert.deepEqual((await (await request("/stats")).json()).stats, {
    products: 235,
    projects: 19,
    studio: 8,
  });
  for (const scenario of ["stats-fail", "bad-range"])
    assert.equal(
      (await request("/stats", "GET", undefined, scenario)).status,
      502,
    );
  console.log(
    "PASS: real profile/stats handlers — authenticated self only, CSRF, immutable auth/role fields, safe photo validation, atomic failure, save/reopen/remove/audit, old schema guard, exact totals beyond 200 with experiments grouped",
  );
} finally {
  await mf.dispose();
}
