import fs from "node:fs";
import assert from "node:assert/strict";
// Set PGLITE_MODULE to an installed @electric-sql/pglite package entry point.
const { PGlite } = await import(
  process.env.PGLITE_MODULE || "@electric-sql/pglite"
);
const db = new PGlite();
const checks = [];
await db.exec(
  `create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;`,
);
for (const file of fs.readdirSync("supabase/migrations").sort()) {
  let sql = fs
    .readFileSync(`supabase/migrations/${file}`, "utf8")
    .replace("create extension if not exists pgcrypto;", "");
  await db.exec(sql);
}
checks.push("all migrations parse and execute on PostgreSQL/PGlite");
await db.exec(
  `grant all on all tables in schema public to service_role;grant usage on schema public to service_role;insert into auth.users values('10000000-0000-4000-8000-000000000001');insert into public.admin_users(id,auth_user_id,display_name) values('10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001','Test admin');`,
);
const admin = "10000000-0000-4000-8000-000000000002";
const doc = {
  title: "A public heading",
  intro: "Introduction",
  sections: [
    {
      id: "test",
      type: "text",
      title: "A section",
      body: "Public body",
      imageUrl: "",
      imageAlt: "",
      linkUrl: "",
      linkLabel: "",
      visible: true,
      items: [],
    },
  ],
};
await db.query("select public.cms_save_page($1,$2,$3,$4,$5)", [
  "home",
  "fr",
  doc,
  "draft",
  admin,
]);
await db.exec("set role anon");
assert.equal(
  (await db.query("select * from site_page_publications")).rows.length,
  0,
);
await assert.rejects(() => db.query("select * from site_page_drafts"));
await assert.rejects(() =>
  db.query("select cms_save_page($1,$2,$3,$4,$5)", [
    "home",
    "fr",
    doc,
    "publish",
    admin,
  ]),
);
await db.exec("reset role");
checks.push(
  "anonymous cannot read draft table or invoke privileged publishing RPC",
);
await db.query("select cms_save_page($1,$2,$3,$4,$5)", [
  "home",
  "fr",
  doc,
  "publish",
  admin,
]);
await db.query("select cms_save_page($1,$2,$3,$4,$5)", [
  "home",
  "fr",
  { ...doc, title: "Secret draft" },
  "draft",
  admin,
]);
await db.exec("set role anon");
assert.equal(
  (await db.query("select document from site_page_publications")).rows[0]
    .document.title,
  "A public heading",
);
await db.exec("reset role");
checks.push(
  "publishing and subsequent draft edit keep public content isolated",
);
const translation = {
  locale: "fr",
  title: "A product",
  slug: "a-product",
  description: "Product description",
  features: ["Feature one"],
};
const data = {
  type: "product",
  status: "published",
  visibility: "public",
  featured: true,
  translations: [translation],
  productType: "ebook",
  storeKey: "lsv",
  availability: "available",
  priceAmount: "15000",
  currency: "XOF",
  coverImageUrl: "",
  faq: [],
  media: [],
  categoryIds: [],
  technologies: [],
  links: [],
};
const product = (
  await db.query("select cms_save_catalog($1,$2) as id", [data, admin])
).rows[0].id;
const before = (
  await db.query("select published_at from catalog_items where id=$1", [
    product,
  ])
).rows[0].published_at;
await db.query("select cms_save_catalog($1,$2)", [
  {
    ...data,
    id: product,
    translations: [{ ...translation, title: "Edited product" }],
  },
  admin,
]);
assert.equal(
  String(
    (
      await db.query("select published_at from catalog_items where id=$1", [
        product,
      ])
    ).rows[0].published_at,
  ),
  String(before),
);
checks.push("catalog create/update retains original publication date");
await assert.rejects(() =>
  db.query("select cms_save_catalog($1,$2)", [
    {
      ...data,
      id: product,
      priceAmount: "-1",
      translations: [{ ...translation, title: "Must roll back" }],
    },
    admin,
  ]),
);
assert.equal(
  (
    await db.query(
      "select title from catalog_item_translations where item_id=$1",
      [product],
    )
  ).rows[0].title,
  "Edited product",
);
checks.push(
  "invalid related product causes full transaction rollback (including translation)",
);
await db.query("select cms_save_catalog($1,$2)", [
  {
    ...data,
    id: product,
    status: "scheduled",
    publishedAt: new Date(Date.now() + 86400000).toISOString(),
  },
  admin,
]);
await db.exec("set role anon");
assert.equal((await db.query("select * from catalog_items")).rows.length, 0);
assert.equal(
  (await db.query("select * from catalog_item_translations")).rows.length,
  0,
);
await db.exec("reset role");
checks.push(
  "future scheduled catalog and translations are not publicly visible",
);
await db.query("select cms_save_service($1,$2)", [
  {
    status: "published",
    featured: true,
    translations: [
      { ...translation, slug: "a-service", benefits: ["Useful benefit"] },
    ],
  },
  admin,
]);
await db.exec("set role anon");
assert.equal((await db.query("select * from service_offers")).rows.length, 1);
await db.exec("reset role");
checks.push(
  "published service and its translation are available to public readers",
);
const mediaId = "10000000-0000-4000-8000-000000000003",
  key = "uploads/test-image";
await db.query(
  "insert into media_assets(id,storage_key,file_name,mime_type,file_size) values($1,$2,$3,$4,$5)",
  [mediaId, key, "test.png", "image/png", 100],
);
await db.query("select cms_save_page($1,$2,$3,$4,$5)", [
  "about",
  "fr",
  {
    ...doc,
    sections: [
      { ...doc.sections[0], type: "image", imageUrl: `/api/media/${key}` },
    ],
  },
  "draft",
  admin,
]);
await assert.rejects(() =>
  db.query("select cms_remove_media($1,$2)", [mediaId, admin]),
);
await db.exec("set role anon");
assert.equal((await db.query("select * from media_assets")).rows.length, 0);
await db.exec("reset role");
await db.query("select cms_save_page($1,$2,$3,$4,$5)", [
  "about",
  "fr",
  {
    ...doc,
    sections: [
      { ...doc.sections[0], type: "image", imageUrl: `/api/media/${key}` },
    ],
  },
  "publish",
  admin,
]);
await db.exec("set role anon");
assert.equal((await db.query("select * from media_assets")).rows.length, 1);
await db.exec("reset role");
checks.push(
  "draft image private, published image readable, referenced image deletion refused",
);
const post = (
  await db.query("select cms_save_post($1,$2) as id", [
    {
      status: "published",
      translations: [
        { ...translation, slug: "an-article", body: "Article body test" },
      ],
      coverMediaId: mediaId,
      categoryNames: [{ name: "Technology", slug: "technology" }],
    },
    admin,
  ])
).rows[0].id;
assert.ok(post);
assert.equal(
  (
    await db.query("select * from blog_post_category_links where post_id=$1", [
      post,
    ])
  ).rows.length,
  1,
);
await assert.rejects(() =>
  db.query("select cms_remove_media($1,$2)", [mediaId, admin]),
);
checks.push(
  "article cover, category, body and publication saved atomically; FK protects cover",
);
// A cover used only by a post must follow that post's publication lifecycle.
const isolatedMedia = (
  await db.query(
    "insert into media_assets(storage_key,file_name,mime_type,file_size) values('uploads/article-cover-only','cover.jpg','image/jpeg',128) returning id",
  )
).rows[0].id;
const coverDraft = (
  await db.query("select cms_save_post($1,$2) as id", [
    {
      status: "draft",
      coverMediaId: isolatedMedia,
      translations: [
        {
          ...translation,
          slug: "cover-only",
          body: "A dedicated article cover test",
        },
      ],
    },
    admin,
  ])
).rows[0].id;
await db.exec("set role anon");
assert.equal(
  (await db.query("select id from blog_posts where id=$1", [coverDraft])).rows
    .length,
  0,
);
assert.equal(
  (await db.query("select id from media_assets where id=$1", [isolatedMedia]))
    .rows.length,
  0,
);
await db.exec("reset role");
await db.query("select cms_save_post($1,$2)", [
  { id: coverDraft, status: "published", translations: [] },
  admin,
]);
await db.exec("set role anon");
assert.equal(
  (
    await db.query("select cover_media_id from blog_posts where id=$1", [
      coverDraft,
    ])
  ).rows[0].cover_media_id,
  isolatedMedia,
);
assert.equal(
  (await db.query("select id from media_assets where id=$1", [isolatedMedia]))
    .rows.length,
  1,
);
await db.exec("reset role");
await db.query("select cms_save_post($1,$2)", [
  { id: coverDraft, status: "archived", translations: [] },
  admin,
]);
await db.exec("set role anon");
assert.equal(
  (await db.query("select id from blog_posts where id=$1", [coverDraft])).rows
    .length,
  0,
);
assert.equal(
  (await db.query("select id from media_assets where id=$1", [isolatedMedia]))
    .rows.length,
  0,
);
await db.exec("reset role");
checks.push(
  "Article-only cover: saved ID retained when publishing, anonymous post/cover visible only while published, private again after archival.",
);

await db.query("select cms_save_page($1,$2,$3,$4,$5)", [
  "home",
  "fr",
  doc,
  "unpublish",
  admin,
]);
await db.exec("set role anon");
assert.equal(
  (await db.query("select * from site_page_publications where page_key='home'"))
    .rows.length,
  0,
);
await db.exec("reset role");
checks.push("unpublishing removes public personalization");

const serviceMedia = (
  await db.query(
    "insert into media_assets(storage_key,file_name,mime_type,file_size) values('uploads/expertise-illustration','expertise.jpg','image/jpeg',128) returning id",
  )
).rows[0].id;
const illustrated = (
  await db.query("select cms_save_service($1,$2) as id", [
    {
      status: "draft",
      illustrationMediaId: serviceMedia,
      translations: [
        {
          ...translation,
          slug: "illustrated-expertise",
          benefits: ["A useful outcome"],
        },
        {
          ...translation,
          locale: "en",
          slug: "illustrated-service",
          title: "Illustrated service",
          benefits: [],
        },
      ],
    },
    admin,
  ])
).rows[0].id;
await db.exec("set role anon");
assert.equal(
  (await db.query("select id from media_assets where id=$1", [serviceMedia]))
    .rows.length,
  0,
);
await db.exec("reset role");
await db.query("select cms_save_service($1,$2)", [
  { id: illustrated, status: "published", translations: [] },
  admin,
]);
await db.exec("set role anon");
assert.equal(
  (
    await db.query(
      "select illustration_media_id from service_offers where id=$1",
      [illustrated],
    )
  ).rows[0].illustration_media_id,
  serviceMedia,
);
assert.equal(
  (await db.query("select id from media_assets where id=$1", [serviceMedia]))
    .rows.length,
  1,
);
assert.equal(
  (
    await db.query(
      "select locale,slug from service_offer_translations where service_id=$1",
      [illustrated],
    )
  ).rows.length,
  2,
);
await db.exec("reset role");
await assert.rejects(() =>
  db.query("delete from media_assets where id=$1", [serviceMedia]),
);
await assert.rejects(() =>
  db.query("select cms_save_service($1,$2)", [
    {
      id: illustrated,
      status: "published",
      illustrationMediaId: "invalid",
      translations: [{ ...translation, title: "Must roll back" }],
    },
    admin,
  ]),
);
assert.equal(
  (
    await db.query(
      "select title from service_offer_translations where service_id=$1 and locale='en'",
      [illustrated],
    )
  ).rows[0].title,
  "Illustrated service",
);
await db.query("select cms_save_service($1,$2)", [
  {
    id: illustrated,
    status: "published",
    illustrationMediaId: "",
    translations: [],
  },
  admin,
]);
assert.equal(
  (
    await db.query(
      "select illustration_media_id from service_offers where id=$1",
      [illustrated],
    )
  ).rows[0].illustration_media_id,
  null,
);
await db.query("select cms_save_service($1,$2)", [
  {
    id: illustrated,
    status: "archived",
    illustrationMediaId: serviceMedia,
    translations: [],
  },
  admin,
]);
await db.exec("set role anon");
assert.equal(
  (await db.query("select id from media_assets where id=$1", [serviceMedia]))
    .rows.length,
  0,
);
await db.exec("reset role");
checks.push(
  "Service illustration lifecycle: private draft, published image, FR/EN translations retained, omitted image preserved, explicit removal, archive privacy, rollback and deletion protection.",
);

const categoryA = "10000000-0000-4000-8000-000000000081",
  categoryB = "10000000-0000-4000-8000-000000000082",
  categoryInactive = "10000000-0000-4000-8000-000000000083";
await db.query(
  "insert into categories(id,is_active) values($1,true),($2,true),($3,false)",
  [categoryA, categoryB, categoryInactive],
);
await db.query("select cms_save_service($1,$2)", [
  {
    id: illustrated,
    status: "draft",
    translations: [],
    categoryIds: [categoryA, categoryB, categoryA],
  },
  admin,
]);
assert.equal(
  (
    await db.query(
      "select * from service_offer_categories where service_id=$1",
      [illustrated],
    )
  ).rows.length,
  2,
);
await db.exec("set role anon");
assert.equal(
  (await db.query("select * from service_offer_categories")).rows.length,
  0,
);
await db.exec("reset role");
await db.query("select cms_save_service($1,$2)", [
  { id: illustrated, status: "published", translations: [] },
  admin,
]);
await db.exec("set role anon");
assert.equal(
  (
    await db.query(
      "select * from service_offer_categories where service_id=$1",
      [illustrated],
    )
  ).rows.length,
  2,
);
await db.exec("reset role");
assert.equal(
  (
    await db.query(
      "select illustration_media_id from service_offers where id=$1",
      [illustrated],
    )
  ).rows[0].illustration_media_id,
  serviceMedia,
);
await assert.rejects(
  db.query("select cms_save_service($1,$2)", [
    {
      id: illustrated,
      status: "draft",
      translations: [],
      categoryIds: [categoryInactive],
    },
    admin,
  ]),
);
assert.equal(
  (
    await db.query("select status from service_offers where id=$1", [
      illustrated,
    ])
  ).rows[0].status,
  "published",
);
assert.equal(
  (
    await db.query(
      "select * from service_offer_categories where service_id=$1",
      [illustrated],
    )
  ).rows.length,
  2,
);
await assert.rejects(
  db.query("select cms_save_service($1,$2)", [
    {
      id: illustrated,
      status: "published",
      translations: [],
      categoryIds: ["10000000-0000-4000-8000-000000000099"],
    },
    admin,
  ]),
);
await db.query("update categories set is_active=false where id=$1", [
  categoryA,
]);
await db.exec("set role anon");
assert.equal(
  (
    await db.query(
      "select * from service_offer_categories where service_id=$1",
      [illustrated],
    )
  ).rows.length,
  1,
);
await db.exec("reset role");
await assert.rejects(
  db.query("delete from categories where id=$1", [categoryB]),
);
await db.query("select cms_save_service($1,$2)", [
  { id: illustrated, status: "published", translations: [], categoryIds: [] },
  admin,
]);
assert.equal(
  (
    await db.query(
      "select * from service_offer_categories where service_id=$1",
      [illustrated],
    )
  ).rows.length,
  0,
);
await db.exec("set role anon");
await assert.rejects(
  db.query("select cms_save_service($1,$2)", [
    {
      id: illustrated,
      status: "published",
      translations: [],
      categoryIds: [categoryB],
    },
    admin,
  ]),
);
await db.exec("reset role");
checks.push(
  "Explicit service categories: deduplication, draft privacy, public active categories, omitted selection and illustration preservation, invalid/inactive category rollback, restricted deletion, explicit clearing and RPC privileges.",
);
// Icons are shared across locales and saved atomically with the existing fields.
await db.query("select cms_save_service($1,$2)", [
  {
    id: illustrated,
    status: "published",
    translations: [],
    categoryIds: [categoryB],
    iconName: "camera",
  },
  admin,
]);
await db.query("select cms_save_service($1,$2)", [
  { id: illustrated, status: "published", translations: [] },
  admin,
]);
let iconRow = (
  await db.query(
    "select icon_name,illustration_media_id from service_offers where id=$1",
    [illustrated],
  )
).rows[0];
assert.equal(iconRow.icon_name, "camera");
assert.equal(iconRow.illustration_media_id, serviceMedia);
assert.equal(
  (
    await db.query(
      "select category_id from service_offer_categories where service_id=$1",
      [illustrated],
    )
  ).rows[0].category_id,
  categoryB,
);
await assert.rejects(
  db.query("select cms_save_service($1,$2)", [
    {
      id: illustrated,
      status: "draft",
      translations: [],
      categoryIds: [],
      iconName: "unsafe-svg",
    },
    admin,
  ]),
);
assert.equal(
  (
    await db.query("select icon_name,status from service_offers where id=$1", [
      illustrated,
    ])
  ).rows[0].status,
  "published",
);
assert.equal(
  (
    await db.query(
      "select category_id from service_offer_categories where service_id=$1",
      [illustrated],
    )
  ).rows.length,
  1,
);
await db.exec("set role anon");
assert.equal(
  (
    await db.query("select icon_name from service_offers where id=$1", [
      illustrated,
    ])
  ).rows[0].icon_name,
  "camera",
);
await db.exec("reset role");
checks.push(
  "Icon migration: allowlisted names, omitted icon preserved with image/categories/translations, invalid icon rolls back the whole transaction, public read follows service RLS",
);
const ebookData = {
  ...data,
  featured: false,
  storeKey: "academi-digital",
  translations: [
    {
      ...translation,
      title: "A real-shaped ebook fixture",
      slug: "ebook-publication-regression",
    },
  ],
  purchaseUrl: "https://shop.example.test/ebook",
  coverImageUrl: "/images/shop-mockup.png",
};
const ebookId = (
  await db.query("select cms_save_catalog($1,$2) as id", [ebookData, admin])
).rows[0].id;
await db.exec("set role anon");
let ebookRow = (
  await db.query(
    "select store_key,product_type,price_amount,external_purchase_url from product_details where item_id=$1",
    [ebookId],
  )
).rows[0];
assert.equal(ebookRow.store_key, "academi-digital");
assert.equal(ebookRow.product_type, "ebook");
assert.equal(Number(ebookRow.price_amount), 15000);
assert.equal(ebookRow.external_purchase_url, ebookData.purchaseUrl);
await db.exec("reset role");
await assert.rejects(
  db.query(
    "insert into product_details(item_id,product_type) values($1,'ebook')",
    [ebookId],
  ),
);
for (const [status, extra] of [
  ["draft", {}],
  ["scheduled", { publishedAt: "2099-01-01T00:00:00Z" }],
  ["archived", {}],
]) {
  await db.query("select cms_save_catalog($1,$2)", [
    { ...ebookData, id: ebookId, status, ...extra },
    admin,
  ]);
  await db.exec("set role anon");
  assert.equal(
    (
      await db.query("select * from product_details where item_id=$1", [
        ebookId,
      ])
    ).rows.length,
    0,
  );
  await db.exec("reset role");
}
await db.query("select cms_save_catalog($1,$2)", [
  { ...ebookData, id: ebookId },
  admin,
]);
await db.exec("set role anon");
assert.equal(
  (await db.query("select * from product_details where item_id=$1", [ebookId]))
    .rows.length,
  1,
);
await db.exec("reset role");
checks.push(
  "Published Academi ebook without featured flag readable with shop/price/URL; unique product relation enforced; draft/future/archived product details private; immediate republication visible",
);
// Full project communication: actual transactional CMS RPC + public RLS.
const projectMedia = [];
for (let i = 0; i < 2; i++)
  projectMedia.push(
    (
      await db.query(
        "insert into media_assets(storage_key,file_name,mime_type,file_size) values($1,$2,'image/jpeg',128) returning id",
        [`projects/regression-${i}.jpg`, `project-${i}.jpg`],
      )
    ).rows[0].id,
  );
const projectData = {
  ...data,
  type: "project",
  progressStatus: "in_progress",
  status: "published",
  visibility: "public",
  translations: [
    {
      ...translation,
      title: "Project communication fixture",
      slug: "project-communication-fixture",
      description: "A complete presentation",
    },
  ],
  media: projectMedia.map((id, i) => ({
    media_id: id,
    media_role: i ? "gallery" : "cover",
    sort_order: i,
  })),
  links: [{ label: "Visit project", url: "https://project.example.test" }],
};
const projectId = (
  await db.query("select cms_save_catalog($1,$2) as id", [projectData, admin])
).rows[0].id;
await db.exec("set role anon");
assert.equal(
  (
    await db.query("select progress_status from catalog_items where id=$1", [
      projectId,
    ])
  ).rows[0].progress_status,
  "in_progress",
);
assert.equal(
  (
    await db.query("select * from catalog_item_media where item_id=$1", [
      projectId,
    ])
  ).rows.length,
  2,
);
assert.equal(
  (
    await db.query("select * from media_assets where id=any($1::uuid[])", [
      projectMedia,
    ])
  ).rows.length,
  2,
);
assert.equal(
  (
    await db.query("select url from catalog_item_links where item_id=$1", [
      projectId,
    ])
  ).rows[0].url,
  "https://project.example.test",
);
await db.exec("reset role");
for (const [status, extras] of [
  ["draft", {}],
  ["scheduled", { publishedAt: "2099-01-01T00:00:00Z" }],
  ["archived", {}],
]) {
  await db.query("select cms_save_catalog($1,$2)", [
    { ...projectData, id: projectId, status, ...extras },
    admin,
  ]);
  await db.exec("set role anon");
  for (const table of [
    "catalog_items",
    "catalog_item_media",
    "catalog_item_links",
  ])
    assert.equal(
      (
        await db.query(
          `select * from ${table} where ${table === "catalog_items" ? "id" : "item_id"}=$1`,
          [projectId],
        )
      ).rows.length,
      0,
    );
  assert.equal(
    (
      await db.query("select * from media_assets where id=any($1::uuid[])", [
        projectMedia,
      ])
    ).rows.length,
    0,
  );
  await db.exec("reset role");
}
await db.query("select cms_save_catalog($1,$2)", [
  { ...projectData, id: projectId, progressStatus: "completed" },
  admin,
]);
await db.exec("set role anon");
assert.equal(
  (
    await db.query("select progress_status from catalog_items where id=$1", [
      projectId,
    ])
  ).rows[0].progress_status,
  "completed",
);
assert.equal(
  (
    await db.query("select * from catalog_item_media where item_id=$1", [
      projectId,
    ])
  ).rows.length,
  2,
);
await db.exec("reset role");
checks.push(
  "Project CMS RPC saves title/description/progress/link/cover/gallery; anonymous published media and links readable; draft/future/archived project, links and images invisible; completed republication preserves all relations",
);
// Studio metadata, files and publication share the same transaction.
const studioCover = (
  await db.query(
    "insert into media_assets(storage_key,file_name,mime_type,file_size) values('studio/cover.jpg','cover.jpg','image/jpeg',128) returning id",
  )
).rows[0].id;
const studioAudio = (
  await db.query(
    "insert into media_assets(storage_key,file_name,mime_type,file_size) values('studio/music.wav','music.wav','audio/wav',128) returning id",
  )
).rows[0].id;
let studioId;
for (const format of ["video", "series", "music"]) {
  const studioData = {
    ...data,
    type: "creative",
    status: "published",
    visibility: "public",
    translations: [
      {
        ...translation,
        title: `Studio ${format}`,
        slug: `studio-${format}`,
        description: "Une vraie présentation",
      },
    ],
    media: [
      { media_id: studioCover, media_role: "cover" },
      ...(format === "music"
        ? [{ media_id: studioAudio, media_role: "audio" }]
        : []),
    ],
    creative: {
      format,
      videoUrl:
        format === "music" ? "" : "https://www.youtube.com/watch?v=abcdefghijk",
      videoUrl2:
        format === "music"
          ? ""
          : "https://www.tiktok.com/@fixture/video/123456789",
      episodeCount: format === "series" ? 8 : null,
    },
  };
  studioId = (
    await db.query("select cms_save_catalog($1,$2) as id", [studioData, admin])
  ).rows[0].id;
  await db.exec("set role anon");
  let detail = (
    await db.query("select * from creative_details where item_id=$1", [
      studioId,
    ])
  ).rows[0];
  assert.equal(detail.format, format);
  assert.equal(
    detail.video_url_secondary,
    format === "music" ? null : studioData.creative.videoUrl2,
  );
  assert.equal(detail.episode_count, format === "series" ? 8 : null);
  await db.exec("reset role");
  if (format === "video") {
    await assert.rejects(
      db.query("select cms_save_catalog($1,$2)", [
        {
          ...studioData,
          id: studioId,
          translations: [
            { ...studioData.translations[0], title: "Bad second link" },
          ],
          creative: {
            ...studioData.creative,
            videoUrl2: "https://evil.test/video",
          },
        },
        admin,
      ]),
    );
    assert.equal(
      (
        await db.query(
          "select title from catalog_item_translations where item_id=$1 and locale='fr'",
          [studioId],
        )
      ).rows[0].title,
      "Studio video",
    );
    assert.equal(
      (
        await db.query(
          "select video_url_secondary from creative_details where item_id=$1",
          [studioId],
        )
      ).rows[0].video_url_secondary,
      studioData.creative.videoUrl2,
    );
    const older = { ...studioData.creative };
    delete older.videoUrl2;
    await db.query("select cms_save_catalog($1,$2)", [
      { ...studioData, id: studioId, creative: older },
      admin,
    ]);
    assert.equal(
      (
        await db.query(
          "select video_url_secondary from creative_details where item_id=$1",
          [studioId],
        )
      ).rows[0].video_url_secondary,
      studioData.creative.videoUrl2,
    );
    await db.query("select cms_save_catalog($1,$2)", [
      {
        ...studioData,
        id: studioId,
        creative: { ...studioData.creative, videoUrl2: "" },
      },
      admin,
    ]);
    assert.equal(
      (
        await db.query(
          "select video_url_secondary from creative_details where item_id=$1",
          [studioId],
        )
      ).rows[0].video_url_secondary,
      null,
    );
    await db.query("select cms_save_catalog($1,$2)", [
      { ...studioData, id: studioId },
      admin,
    ]);
    await db.query("select cms_save_catalog($1,$2)", [
      {
        ...studioData,
        id: studioId,
        media: [
          { media_id: studioCover, media_role: "cover" },
          { media_id: studioAudio, media_role: "audio" },
        ],
        creative: { format: "music", videoUrl: "", videoUrl2: "" },
      },
      admin,
    ]);
    assert.equal(
      (
        await db.query(
          "select video_url_secondary from creative_details where item_id=$1",
          [studioId],
        )
      ).rows[0].video_url_secondary,
      null,
    );
    await db.query("select cms_save_catalog($1,$2)", [
      { ...studioData, id: studioId },
      admin,
    ]);
  }
  if (format === "music") {
    await assert.rejects(
      db.query("select cms_save_catalog($1,$2)", [
        {
          ...studioData,
          id: studioId,
          media: [{ media_id: studioCover, media_role: "cover" }],
          translations: [
            { ...translation, title: "Must roll back", slug: "must-roll-back" },
          ],
        },
        admin,
      ]),
    );
    assert.equal(
      (
        await db.query(
          "select title from catalog_item_translations where item_id=$1 and locale='fr'",
          [studioId],
        )
      ).rows[0].title,
      "Studio music",
    );
  }
  await db.query("select cms_save_catalog($1,$2)", [
    {
      ...studioData,
      id: studioId,
      status: "scheduled",
      publishedAt: "2099-01-01T00:00:00Z",
    },
    admin,
  ]);
  await db.exec("set role anon");
  assert.equal(
    (
      await db.query("select * from creative_details where item_id=$1", [
        studioId,
      ])
    ).rows.length,
    0,
  );
  await db.exec("reset role");
  await db.query("select cms_save_catalog($1,$2)", [
    { ...studioData, id: studioId, status: "draft" },
    admin,
  ]);
}
await db.exec(
  `select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',false);select set_config('request.jwt.claims','{"aal":"aal1"}',false);set role authenticated;`,
);
assert.equal(
  (await db.query("select public.is_active_admin() as allowed")).rows[0]
    .allowed,
  false,
);
assert.equal(
  (await db.query("select * from catalog_items where id=$1", [studioId])).rows
    .length,
  0,
);
await db.exec(
  `reset role;select set_config('request.jwt.claims','{"aal":"aal2"}',false);set role authenticated;`,
);
assert.equal(
  (await db.query("select public.is_active_admin() as allowed")).rows[0]
    .allowed,
  true,
);
assert.equal(
  (await db.query("select * from catalog_items where id=$1", [studioId])).rows
    .length,
  1,
);
await db.exec("reset role");
checks.push(
  "Studio primary/secondary links saved, removed and rolled back atomically; old clients preserve secondary, format switch clears it; Studio video/series/music saved atomically; public format/count and images/audio follow publication; invalid music rolls back translation/media; scheduled/draft details private; direct authenticated DB admin denied at AAL1, allowed only active admin AAL2",
);
// Explicit technology identity preserves C#, C++, names and existing relations.
const technologyIds = [];
for (const [name, slug] of [
  ["C++", "cpp-explicit"],
  ["C#", "c-sharp-explicit"],
])
  technologyIds.push(
    (
      await db.query(
        "insert into technologies(name,slug) values($1,$2) returning id",
        [name, slug],
      )
    ).rows[0].id,
  );
await db.query("select cms_save_catalog_technologies($1,$2)", [
  {
    ...projectData,
    id: projectId,
    technologyIds: [...technologyIds, technologyIds[0]],
  },
  admin,
]);
assert.equal(
  (
    await db.query("select * from catalog_item_technologies where item_id=$1", [
      projectId,
    ])
  ).rows.length,
  2,
);
await db.exec("set role anon");
assert.equal(
  (
    await db.query(
      "select t.name from catalog_item_technologies l join technologies t on t.id=l.technology_id where l.item_id=$1",
      [projectId],
    )
  ).rows.length,
  2,
);
await db.exec("reset role");
await db.query("update technologies set name='C++ moderne' where id=$1", [
  technologyIds[0],
]);
assert.equal(
  (
    await db.query(
      "select t.name from catalog_item_technologies l join technologies t on t.id=l.technology_id where l.item_id=$1 and t.id=$2",
      [projectId, technologyIds[0]],
    )
  ).rows[0].name,
  "C++ moderne",
);
await assert.rejects(
  db.query("delete from technologies where id=$1", [technologyIds[0]]),
);
await assert.rejects(
  db.query("select cms_save_catalog_technologies($1,$2)", [
    {
      ...projectData,
      id: projectId,
      technologyIds: ["10000000-0000-4000-8000-999999999999"],
      translations: [
        {
          ...projectData.translations[0],
          title: "Must roll back invalid technology",
        },
      ],
    },
    admin,
  ]),
);
assert.equal(
  (
    await db.query(
      "select title from catalog_item_translations where item_id=$1 and locale='fr'",
      [projectId],
    )
  ).rows[0].title,
  projectData.translations[0].title,
);
const omittedTechnologyData = { ...projectData, id: projectId };
delete omittedTechnologyData.technologies;
await db.query("select cms_save_catalog($1,$2)", [
  omittedTechnologyData,
  admin,
]);
assert.equal(
  (
    await db.query("select * from catalog_item_technologies where item_id=$1", [
      projectId,
    ])
  ).rows.length,
  2,
);
await db.query("select cms_save_catalog_technologies($1,$2)", [
  { ...projectData, id: projectId, technologyIds: [] },
  admin,
]);
assert.equal(
  (
    await db.query("select * from catalog_item_technologies where item_id=$1", [
      projectId,
    ])
  ).rows.length,
  0,
);
await db.query("delete from technologies where id=any($1::uuid[])", [
  technologyIds,
]);
assert.equal(
  (
    await db.query(
      "select has_function_privilege('anon','public.cms_save_catalog_technologies(jsonb,uuid)','execute') as allowed",
    )
  ).rows[0].allowed,
  false,
);
checks.push(
  "Explicit technology IDs: C++ / C# distinct, deduplicated selection, anonymous published relations, renaming retains links, in-use deletion restricted, invalid ID atomic rollback, omitted legacy selection retained, explicit clearing, anonymous RPC denied",
);
const motivation = (
  await db.query(
    "select category_id from category_translations where locale='fr' and slug='video-de-motivation'",
  )
).rows[0].category_id;
assert.equal(
  (
    await db.query(
      "select name from category_translations where category_id=$1 and locale='en'",
      [motivation],
    )
  ).rows[0].name,
  "Motivational video",
);
await db.exec(
  fs.readFileSync(
    "supabase/migrations/202612130009_studio_motivation_category.sql",
    "utf8",
  ),
);
assert.equal(
  (
    await db.query(
      "select * from category_translations where locale='fr' and slug='video-de-motivation'",
    )
  ).rows.length,
  1,
);
await db.query("select cms_save_catalog($1,$2)", [
  { ...projectData, id: projectId, categoryIds: [motivation] },
  admin,
]);
assert.equal(
  (
    await db.query(
      "select * from catalog_item_categories where item_id=$1 and category_id=$2",
      [projectId, motivation],
    )
  ).rows.length,
  1,
);
await db.exec("set role anon");
assert.equal(
  (
    await db.query("select * from category_translations where category_id=$1", [
      motivation,
    ])
  ).rows.length,
  2,
);
await db.exec("reset role");
const motivationVideoData = {
  type: "creative",
  status: "published",
  visibility: "public",
  translations: [
    { locale: "fr", title: "Motivation test", slug: "motivation-test" },
  ],
  creative: { format: "video", videoUrl: "https://youtu.be/abcdefghijk" },
  media: [{ media_id: studioCover, media_role: "cover" }],
  categoryIds: [motivation],
};
const motivationVideoId = (
  await db.query("select cms_save_catalog($1,$2) as id", [
    motivationVideoData,
    admin,
  ])
).rows[0].id;
await db.exec("set role anon");
assert.equal(
  (
    await db.query(
      "select ci.id from catalog_items ci join creative_details d on d.item_id=ci.id join catalog_item_categories l on l.item_id=ci.id join category_translations t on t.category_id=l.category_id where ci.id=$1 and t.locale='fr' and t.slug='video-de-motivation' and d.format in ('video','series')",
      [motivationVideoId],
    )
  ).rows.length,
  1,
);
await db.exec("reset role");
await db.query("select cms_save_catalog($1,$2)", [
  { ...motivationVideoData, id: motivationVideoId, categoryIds: [] },
  admin,
]);
assert.equal(
  (
    await db.query("select * from catalog_item_categories where item_id=$1", [
      motivationVideoId,
    ])
  ).rows.length,
  0,
);
checks.push(
  "Motivation explicit category: bilingual seed, safe rerun, saved association, public translations",
);
const iconTechnology = (
  await db.query(
    "insert into technologies(name,slug,icon_key)values('Postgres custom label','postgres-custom','postgresql') returning id",
  )
).rows[0].id;
await db.query("select cms_save_catalog_technologies($1,$2)", [
  { ...projectData, id: projectId, technologyIds: [iconTechnology] },
  admin,
]);
await db.query("update technologies set name='Database renamed' where id=$1", [
  iconTechnology,
]);
await db.exec("set role anon");
assert.equal(
  (
    await db.query(
      "select t.icon_key from technologies t join catalog_item_technologies l on l.technology_id=t.id where l.item_id=$1",
      [projectId],
    )
  ).rows[0].icon_key,
  "postgresql",
);
await db.exec("reset role");
await assert.rejects(
  db.query(
    "update technologies set icon_key='https://evil.test/icon.svg' where id=$1",
    [iconTechnology],
  ),
);
await db.query("update technologies set icon_key='generic' where id=$1", [
  iconTechnology,
]);
await db.query("update technologies set icon_key=null where id=$1", [
  iconTechnology,
]);
assert.equal(
  (
    await db.query(
      "select * from catalog_item_technologies where item_id=$1 and technology_id=$2",
      [projectId, iconTechnology],
    )
  ).rows.length,
  1,
);
checks.push(
  "Technology icons: bounded keys only; public persisted icon, rename and generic/automatic changes preserve existing project associations; external URLs rejected",
);
const profileAvatar = (
  await db.query(
    "insert into media_assets(storage_key,file_name,mime_type,file_size,uploaded_by)values('uploads/private-profile-test','avatar.png','image/png',1024,$1) returning id",
    [admin],
  )
).rows[0].id;
await db.query(
  "update admin_users set avatar_media_id=$1,display_name='Profil renommé',job_title='Développeur',bio='Présentation privée' where id=$2",
  [profileAvatar, admin],
);
await db.exec("set role anon");
assert.equal(
  (await db.query("select * from media_assets where id=$1", [profileAvatar]))
    .rows.length,
  0,
);
await assert.rejects(
  db.query("select * from admin_users where id=$1", [admin]),
);
await db.exec("reset role;set role authenticated");
assert.equal(
  (
    await db.query(
      "select display_name,avatar_media_id from admin_users where id=$1",
      [admin],
    )
  ).rows[0].avatar_media_id,
  profileAvatar,
);
await assert.rejects(
  db.query("update admin_users set is_active=false where id=$1", [admin]),
);
await db.exec("reset role");
await assert.rejects(
  db.query("select cms_remove_media($1,$2)", [profileAvatar, admin]),
);
await assert.rejects(
  db.query("update admin_users set bio=$1 where id=$2", [
    "x".repeat(501),
    admin,
  ]),
);
const account = (
  await db.query("select * from admin_users where id=$1", [admin])
).rows[0];
assert.equal(account.is_active, true);
assert.equal(account.auth_user_id, "10000000-0000-4000-8000-000000000001");
assert.equal(account.bio, "Présentation privée");
await db.query("update admin_users set avatar_media_id=null where id=$1", [
  admin,
]);
await db.query("select cms_remove_media($1,$2)", [profileAvatar, admin]);
checks.push(
  "Private administrator profile: avatar/name/function/bio persistence, no public avatar media or anonymous profile, no authenticated role/account mutation, in-use avatar deletion blocked, unlink then delete and bounded fields",
);
fs.mkdirSync("../docs/validation-cms", { recursive: true });
fs.writeFileSync(
  "../docs/validation-cms/database-check.json",
  JSON.stringify(
    {
      engine: "PGlite / PostgreSQL; isolated test DB, not production Supabase",
      checks,
    },
    null,
    2,
  ),
);
console.log(checks.join("\n"));
await db.close();
