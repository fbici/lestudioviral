-- Drafts from the owner's initial brief. This file is deliberately not run by migrations.
-- Only the supplied names and descriptions are included; no project is published automatically.
with seed(item_type, reference, title, excerpt) as (values
  ('project','iq-crown','IQ Crown','Application mobile de quiz et culture générale, évolution de IQ Arena et rebranding. Flutter, Firebase.'),
  ('project','recallix-mednet','RecalliX-MedNet','Écosystème médical et plateforme d’apprentissage.'),
  ('project','medboost','MedBoost','Application mobile éducative pour étudiants en médecine; développement commencé.'),
  ('project','smartfarm','SmartFarm','Logiciel de gestion d’exploitation agricole et d’élevage.'),
  ('project','lsv-ai','LSV.ai','Plateforme de génération et de création multimédia par IA.'),
  ('project','autozone-229','AutoZone 229','Plateforme de petites annonces automobiles.'),
  ('project','asanbilling','AsanBilling','Projet de solution de gestion et facturation; périmètre à confirmer.'),
  ('project','akoredeportfolio','AkoredePortfolio','Portfolio web personnel.'),
  ('project','farmconnect','FarmConnect','Plateforme de mise en relation des éleveurs, acheteurs, restaurants et supermarchés.'),
  ('creative','motivation-sans-limite','Motivation Sans Limite',null),
  ('creative','productions-video-3d','Productions de vidéos 3D',null),
  ('creative','fruit-story','Fruit Story — Les Sept Fruits Légendaires',null),
  ('creative','productions-tiktok-youtube','Productions TikTok et YouTube',null),
  ('creative','creation-musicale-suno','Création musicale avec Suno AI',null),
  ('creative','musk-mentality','Musk Mentality / Same Planet Different Vision',null),
  ('creative','projets-musicaux-narratifs','Projets musicaux originaux inspirés d’univers narratifs et anime',null),
  ('product','ai-creator-pro','AI Creator Pro',null),
  ('product','guide-ia-entrepreneurs','Guide pratique de l’IA pour entrepreneurs',null),
  ('product','tiktok-viral-guide','TikTok Viral — Le Guide Ultime',null),
  ('product','debuter-trading','Débuter en Trading Sans Perdre',null),
  ('product','revenus-en-ligne','De 0 à 1000 €/mois en ligne',null),
  ('product','whatsapp-machine-vendre','WhatsApp en machine à vendre',null),
  ('product','academi-digital','Academi Digital',null)
), inserted as (
  insert into public.catalog_items(item_type, internal_reference, status, visibility)
  select item_type, reference, 'draft', 'private' from seed
  on conflict (internal_reference) do update set item_type = excluded.item_type
  returning id, internal_reference
)
insert into public.catalog_item_translations(item_id, locale, title, slug, excerpt, translation_status)
select i.id, 'fr', s.title, s.reference, s.excerpt, 'draft'
from seed s join inserted i on i.internal_reference = s.reference
on conflict (item_id, locale) do nothing;
