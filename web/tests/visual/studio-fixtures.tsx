import { StudioHero } from "../../components/studio-hero";
import { CreativeCards } from "../../components/creative-cards";
import { AdminSecurity } from "../../components/admin-security";
import Login from "../../app/bureau-prive-lsv-7c2a91e4f683b6d0/login/page";
import type { CreativeItem } from "../../features/creative/repository";
export const studioItems: CreativeItem[] = (
  ["video", "series", "music"] as const
).map((format, i) => ({
  id: `fixture-${format}`,
  slug: `fixture-${format}`,
  title:
    format === "music"
      ? "Lumière dorée"
      : format === "series"
        ? "Les histoires du mécanisme"
        : "Une idée en mouvement",
  excerpt: "Une création fictive pour la recette du nouveau Studio.",
  description:
    "Une présentation complète de cette création.\n\nAu programme :\n\nUne vision.\n\nUne expérience.\n\nUne émotion.",
  type: "creative",
  contentLocale: "fr",
  details: {
    format,
    video_url:
      format === "series"
        ? "https://www.tiktok.com/@fixture/video/123456789"
        : format === "video"
          ? "https://www.youtube.com/watch?v=abcdefghijk"
          : null,
    video_url_secondary:
      format === "music"
        ? null
        : "https://www.facebook.com/studio/videos/12345678",
    episode_count: format === "series" ? 8 : null,
  },
  media: [
    {
      role: "cover",
      url: "/images/studio-interior.jpg",
      mimeType: "image/jpeg",
      alt: "Affiche de test",
      caption: null,
    },
    ...(format === "music"
      ? [
          {
            role: "audio",
            url: "/tests/visual/fixture-track.wav",
            mimeType: "audio/wav",
            alt: "Morceau de test",
            caption: null,
          },
        ]
      : []),
  ],
}));
export const studioFixtures = {
  ...Object.fromEntries(
    (["fr", "en"] as const).flatMap((locale) => [
      [
        `detail-studio-new-${locale}`,
        <main style={{ maxWidth: 1300, margin: "auto", padding: 18 }}>
          <StudioHero
            locale={locale}
            title={
              <>
                {locale === "en" ? "The creative" : "Le studio"}{" "}
                <em>{locale === "en" ? "studio." : "créatif."}</em>
              </>
            }
            intro={
              locale === "en"
                ? "Explore the studio’s films, series and music."
                : "Explorez les vidéos, les séries et les musiques du studio."
            }
          />
          <section id="studio-creations">
            <CreativeCards items={studioItems} locale={locale} />
          </section>
        </main>,
      ],
      ...(["video", "series"] as const).map((format) => [
        `detail-studio-${format}-${locale}`,
        <main className="studio-detail-page">
          <CreativeCards
            items={studioItems.filter(
              (item) => item.details?.format === format,
            )}
            locale={locale}
            detail
          />
        </main>,
      ]),
      [
        `detail-studio-music-${locale}`,
        <main className="studio-detail-page">
          <CreativeCards items={[studioItems[2]]} locale={locale} detail />
        </main>,
      ],
    ]),
  ),
  security: <AdminSecurity />,
  "login-security": <Login />,
};
