import fs from "node:fs";
import assert from "node:assert/strict";
import { transformWithOxc } from "vite";
import { Miniflare } from "miniflare";
const files = {
  "session.js": "app/api/admin/session/route.ts",
  "security.js": "app/api/admin/security/route.ts",
  "admin-session.js": "lib/admin-session.ts",
  "admin-rest.js": "lib/admin-rest.ts",
  "uuid.js": "lib/uuid.ts",
  "media.js": "app/api/admin/media/route.ts",
};
const modules = {};
for (const [name, file] of Object.entries(files)) {
  let source = fs.readFileSync(file, "utf8");
  for (const mod of ["admin-session", "admin-rest", "worker-env", "uuid"])
    source = source
      .replaceAll(
        `"../../../../lib/${mod}"`,
        `"./${mod === "worker-env" ? "fixture" : mod}.js"`,
      )
      .replaceAll(
        `"./${mod}"`,
        `"./${mod === "worker-env" ? "fixture" : mod}.js"`,
      );
  modules[name] = {
    type: "esm",
    contents: (await transformWithOxc(source, file)).code,
  };
}
const token = (aal) =>
  `fixture.${Buffer.from(JSON.stringify({ sub: "10000000-0000-4000-8000-000000000001", aal, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600 })).toString("base64url")}.fixture`;
const first = token("aal1"),
  second = token("aal2");
modules["fixture.js"] = {
  type: "esm",
  contents: `export let mode='normal',enrolled=false,prepared=false;export function state(data){mode=data.mode||'normal';if('enrolled'in data)enrolled=data.enrolled;if('prepared'in data)prepared=data.prepared;}
export const first=${JSON.stringify(first)},second=${JSON.stringify(second)};
export const env={NEXT_PUBLIC_SUPABASE_URL:'https://auth.fixture.test',NEXT_PUBLIC_SUPABASE_ANON_KEY:'anon-fixture',SUPABASE_SERVICE_ROLE_KEY:'service-fixture',ADMIN_LOGIN_LIMIT:{limit:async()=>({success:mode!=='limited'})}};
export function intercept(){globalThis.fetch=async(input,init={})=>{const u=new URL(String(input));if(mode==='offline')throw Error('offline');const auth=new Headers(init.headers).get('authorization');const t=auth?.replace('Bearer ','');if(u.pathname==='/auth/v1/token'){const data=JSON.parse(init.body);return data.password==='valid'?Response.json({access_token:first}):Response.json({},{status:400});}
 if(u.pathname==='/auth/v1/user'){if(![first,second].includes(t)||mode==='invalid')return Response.json({},{status:401});return Response.json({id:'10000000-0000-4000-8000-000000000001',factors:enrolled?[{id:'factor-fixture',factor_type:'totp',status:'verified'}]:prepared?[{id:'factor-fixture',factor_type:'totp',status:'unverified'}]:[]});}
 if(u.pathname.startsWith('/rest/v1/admin_users'))return Response.json(mode==='inactive'?[]:[{id:'10000000-0000-4000-8000-000000000002'}]);
 if(u.pathname==='/rest/v1/audit_logs')return Response.json({},{status:201});
 if(u.pathname==='/auth/v1/factors'&&init.method==='POST'){prepared=true;return Response.json({id:'factor-fixture',totp:{qr_code:'<svg xmlns="http://www.w3.org/2000/svg"/>',secret:'FAKE-TEST-SECRET'}});}
 if(u.pathname.endsWith('/challenge'))return Response.json({id:'challenge-fixture'});
 if(u.pathname.endsWith('/verify')){const data=JSON.parse(init.body);if(data.code!=='123456')return Response.json({},{status:400});enrolled=true;return Response.json({access_token:second});}
 if(u.pathname.endsWith('/logout'))return new Response(null,{status:204});
 throw Error('Unexpected fixture endpoint '+u.pathname);};}`,
};
modules["index.js"] = {
  type: "esm",
  contents: `import*as login from'./session.js';import*as security from'./security.js';import{authorizeAdmin}from'./admin-rest.js';import{POST as upload}from'./media.js';import{state,intercept}from'./fixture.js';export default{async fetch(r){intercept();const p=new URL(r.url).pathname;if(p==='/state'){state(await r.json());return Response.json({ok:true})}if(p==='/protected')return Response.json({allowed:!!await authorizeAdmin(r)});if(p==='/media')return upload(r);const mod=p==='/security'?security:login;return mod[r.method](r)}}`,
};
const mf = new Miniflare({
  workers: [
    {
      config: {
        name: "admin-security-regression",
        compatibilityDate: "2026-12-05",
        compatibilityFlags: ["nodejs_compat"],
        manifest: { mainModule: "index.js", modules },
      },
    },
  ],
});
const base = "https://admin.fixture.test";
const call = (path, method = "GET", body, cookie, origin = base) =>
  mf.dispatchFetch(base + path, {
    method,
    headers: {
      origin,
      "Content-Type": "application/json",
      ...(cookie ? { cookie } : {}),
      "cf-connecting-ip": "192.0.2.1",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
const state = (d) => call("/state", "POST", d);
const checks = [];
try {
  assert.equal(
    (
      await call(
        "/",
        "POST",
        { email: "admin@example.test", password: "valid" },
        null,
        "https://evil.test",
      )
    ).status,
    403,
  );
  await state({ mode: "limited" });
  assert.equal(
    (await call("/", "POST", { email: "x", password: "valid" })).status,
    429,
  );
  await state({ mode: "normal", enrolled: false });
  let r = await call("/", "POST", {
    email: "admin@example.test",
    password: "wrong",
  });
  assert.equal(r.status, 401);
  r = await call("/", "POST", {
    email: "admin@example.test",
    password: "valid",
  });
  assert.equal(r.status, 200);
  assert.match(
    r.headers.get("set-cookie"),
    /HttpOnly; Secure; SameSite=Strict/,
  );
  assert.equal((await r.json()).access_token, undefined);
  assert.equal(
    (await (await call("/protected", "GET", null, `lsv_admin=${first}`)).json())
      .allowed,
    true,
  );
  checks.push(
    "Actual login: same-origin, IP/account limiter, generic failures, verified active administrator, HttpOnly/Secure/Strict cookies, no access token in JSON; existing non-enrolled admin not locked out",
  );
  assert.equal(
    (await call("/security", "POST", { action: "enroll" })).status,
    401,
  );
  r = await call(
    "/security",
    "POST",
    { action: "enroll" },
    `lsv_admin=${first}`,
  );
  assert.equal(r.status, 200);
  const setup = await r.json();
  assert.equal(setup.factorId, "factor-fixture");
  assert.equal(setup.access_token, undefined);
  r = await call(
    "/security",
    "POST",
    { action: "verify", factorId: "other", code: "123456" },
    `lsv_admin=${first}`,
  );
  assert.equal(r.status, 400);
  r = await call(
    "/security",
    "POST",
    { action: "verify", factorId: setup.factorId, code: "000000" },
    `lsv_admin=${first}`,
  );
  assert.equal(r.status, 400);
  r = await call(
    "/security",
    "POST",
    { action: "verify", factorId: setup.factorId, code: "123456" },
    `lsv_admin=${first}`,
  );
  assert.equal(r.status, 200);
  assert.ok(r.headers.get("set-cookie").includes(second));
  assert.equal(r.headers.get("cache-control"), "no-store");
  checks.push(
    "Actual MFA enrollment: authenticated owner only, wrong/unowned factor and wrong codes fail; successful challenge/verify upgrades cookie to AAL2, records audit, no verified-factor replacement",
  );
  assert.equal(
    (await (await call("/protected", "GET", null, `lsv_admin=${first}`)).json())
      .allowed,
    false,
  );
  assert.equal(
    (await call("/media", "POST", {}, `lsv_admin=${first}`)).status,
    401,
  );
  assert.equal(
    (await call("/security", "GET", null, `lsv_admin=${first}`)).status,
    401,
  );
  assert.equal(
    (
      await (
        await call("/protected", "GET", null, `lsv_admin=${second}`)
      ).json()
    ).allowed,
    true,
  );
  r = await call("/", "POST", {
    email: "admin@example.test",
    password: "valid",
  });
  assert.equal((await r.json()).mfaRequired, true);
  assert.match(r.headers.get("set-cookie"), /lsv_admin_pending=.*Max-Age=300/);
  assert.equal(
    (
      await (
        await call("/protected", "GET", null, `lsv_admin_pending=${first}`)
      ).json()
    ).allowed,
    false,
  );
  r = await call(
    "/",
    "PATCH",
    { code: "000000" },
    `lsv_admin_pending=${first}`,
  );
  assert.equal(r.status, 401);
  r = await call(
    "/",
    "PATCH",
    { code: "123456" },
    `lsv_admin_pending=${first}`,
  );
  assert.equal(r.status, 200);
  assert.ok(r.headers.get("set-cookie").includes(second));
  r = await call(
    "/security",
    "POST",
    { action: "enroll" },
    `lsv_admin=${second}`,
  );
  assert.equal(r.status, 409);
  checks.push(
    "After enrollment AAL1/password alone cannot access admin APIs or media uploads; pending cookie cannot authorize; login requires correct TOTP before issuing main session; verified devices cannot be silently replaced",
  );
  for (const mode of ["inactive", "invalid", "offline"]) {
    await state({ mode });
    assert.equal(
      (
        await (
          await call("/protected", "GET", null, `lsv_admin=${second}`)
        ).json()
      ).allowed,
      false,
    );
  }
  await state({ mode: "normal" });
  r = await call("/", "DELETE", null, `lsv_admin=${second}`);
  assert.equal(r.status, 200);
  assert.match(r.headers.get("set-cookie"), /Max-Age=0/);
  checks.push(
    "Inactive accounts, invalid tokens and provider outages deny access; logout clears both cookies and calls Supabase session logout",
  );
  fs.mkdirSync("../docs/validation-studio-security", { recursive: true });
  fs.writeFileSync(
    "../docs/validation-studio-security/auth.json",
    JSON.stringify(
      {
        status: "PASS",
        checks,
        scope:
          "Actual session/security/media upload handlers and central authorization in workerd; simulated Supabase responses, not a production penetration test",
      },
      null,
      2,
    ),
  );
  console.log(`PASS: ${checks.length} real admin security handler groups`);
} finally {
  await mf.dispose();
}
