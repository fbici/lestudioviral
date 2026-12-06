-- Expertise names supplied in the owner's brief. These records remain drafts.
with seed(id, title, slug) as (values
  ('a0000000-0000-4000-8000-000000000001'::uuid,'Développement web','developpement-web'),
  ('a0000000-0000-4000-8000-000000000002'::uuid,'Développement mobile','developpement-mobile'),
  ('a0000000-0000-4000-8000-000000000003'::uuid,'Développement logiciel','developpement-logiciel'),
  ('a0000000-0000-4000-8000-000000000004'::uuid,'Intelligence artificielle','intelligence-artificielle'),
  ('a0000000-0000-4000-8000-000000000005'::uuid,'UI/UX Design','ui-ux-design'),
  ('a0000000-0000-4000-8000-000000000006'::uuid,'Automatisation','automatisation'),
  ('a0000000-0000-4000-8000-000000000007'::uuid,'Création audiovisuelle','creation-audiovisuelle'),
  ('a0000000-0000-4000-8000-000000000008'::uuid,'Animation 3D','animation-3d'),
  ('a0000000-0000-4000-8000-000000000009'::uuid,'Stratégie de contenu','strategie-de-contenu'),
  ('a0000000-0000-4000-8000-000000000010'::uuid,'Éditions numériques','editions-numeriques')
)
insert into public.service_offers(id, status, sort_order)
select id, 'draft', row_number() over (order by slug) from seed
on conflict (id) do nothing;

with seed(id, title, slug) as (values
  ('a0000000-0000-4000-8000-000000000001'::uuid,'Développement web','developpement-web'),
  ('a0000000-0000-4000-8000-000000000002'::uuid,'Développement mobile','developpement-mobile'),
  ('a0000000-0000-4000-8000-000000000003'::uuid,'Développement logiciel','developpement-logiciel'),
  ('a0000000-0000-4000-8000-000000000004'::uuid,'Intelligence artificielle','intelligence-artificielle'),
  ('a0000000-0000-4000-8000-000000000005'::uuid,'UI/UX Design','ui-ux-design'),
  ('a0000000-0000-4000-8000-000000000006'::uuid,'Automatisation','automatisation'),
  ('a0000000-0000-4000-8000-000000000007'::uuid,'Création audiovisuelle','creation-audiovisuelle'),
  ('a0000000-0000-4000-8000-000000000008'::uuid,'Animation 3D','animation-3d'),
  ('a0000000-0000-4000-8000-000000000009'::uuid,'Stratégie de contenu','strategie-de-contenu'),
  ('a0000000-0000-4000-8000-000000000010'::uuid,'Éditions numériques','editions-numeriques')
)
insert into public.service_offer_translations(service_id, locale, title, slug, description)
select id, 'fr', title, slug, null from seed
on conflict (service_id, locale) do nothing;
