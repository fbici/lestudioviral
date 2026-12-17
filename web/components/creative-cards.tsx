import Link from "next/link";
import type { CreativeItem } from "../features/creative/repository";
import { socialVideo } from "../features/creative/schema";
import { localizedPath, type Locale } from "../lib/i18n";
import { ContentLanguageNote } from "./content-language-note";
import { shortDescription } from "../features/offers/presentation";
import { EditorialContent } from "./editorial-content";
export function CreativeCards({
  items,
  locale = "fr",
  detail = false,
}: {
  items: CreativeItem[];
  locale?: Locale;
  detail?: boolean;
}) {
  const en = locale === "en";
  return (
    <div
      className={`studio-publications${detail ? " studio-publications--detail" : ""}`}
    >
      {items.map((item) => {
        const cover = item.media.find(
          (m) =>
            m.mimeType.startsWith("image/") &&
            ["cover", "gallery"].includes(m.role),
        );
        const videos = [
          item.details?.video_url,
          item.details?.video_url_secondary,
        ]
          .flatMap((url) => {
            const video = socialVideo(url);
            return video ? [video] : [];
          })
          .filter(
            (video, index, all) =>
              all.findIndex((v) => v.url === video.url) === index,
          );
        const format =
          item.details?.format ||
          (item.media.some((m) => m.mimeType.startsWith("audio/"))
            ? "music"
            : item.media.some((m) => m.mimeType.startsWith("video/"))
              ? "video"
              : "gallery");
        const label = {
          music: en ? "Music" : "Musique",
          video: en ? "Independent video" : "Vidéo indépendante",
          series: en ? "Video series" : "Série vidéo",
          gallery: en ? "Visual gallery" : "Galerie visuelle",
          edition: en ? "Publication" : "Édition",
        }[format];
        const href = localizedPath(
          `/studio/${encodeURIComponent(item.slug)}`,
          locale,
        );
        return (
          <article
            key={item.id}
            className={`studio-publication studio-publication--${format}`}
          >
            {cover && (
              <Link
                href={href}
                className="studio-publication__cover"
                tabIndex={detail ? -1 : 0}
                aria-label={item.title}
              >
                <img src={cover.url} alt={cover.alt} loading="lazy" />
              </Link>
            )}
            <div className="studio-publication__body">
              <div className="studio-publication__meta">
                <span>{label}</span>
                {format === "series" && item.details?.episode_count && (
                  <span>
                    {item.details.episode_count} {en ? "episodes" : "épisodes"}
                  </span>
                )}
              </div>
              <ContentLanguageNote
                locale={locale}
                contentLocale={item.contentLocale}
              />
              {detail ? (
                <h1 lang={item.contentLocale}>{item.title}</h1>
              ) : (
                <h2 lang={item.contentLocale}>
                  <Link href={href}>{item.title}</Link>
                </h2>
              )}
              {detail ? (
                item.description && (
                  <EditorialContent
                    text={item.description}
                    lang={item.contentLocale}
                  />
                )
              ) : (
                <p lang={item.contentLocale}>
                  {shortDescription(item.excerpt || item.description, 180)}
                </p>
              )}
              {item.media
                .filter((m) => m.mimeType.startsWith("audio/"))
                .slice(0, detail ? 20 : 1)
                .map((m) => (
                  <div key={m.url} className="studio-audio">
                    <span>
                      {en ? "Listen to the track" : "Écouter le morceau"}
                    </span>
                    <audio
                      controls
                      preload="none"
                      aria-label={`${en ? "Listen to" : "Écouter"} ${item.title}`}
                      src={m.url}
                    />
                  </div>
                ))}
              {videos.length > 0 && (
                <div
                  className="studio-video-links"
                  role="group"
                  aria-label={
                    en
                      ? "Choose a video platform"
                      : "Choisir une plateforme vidéo"
                  }
                >
                  {videos.map((video, index) => (
                    <a
                      key={video.url}
                      href={video.url}
                      className={
                        index === 0
                          ? "lux-button"
                          : "lux-button lux-button--outline"
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {format === "series"
                        ? en
                          ? "Watch episode 1"
                          : "Voir l’épisode 1"
                        : en
                          ? "Watch the video"
                          : "Voir la vidéo"}{" "}
                      · {video.platform} ↗
                    </a>
                  ))}
                </div>
              )}
              {format === "series" && (
                <p className="studio-publication__note">
                  {en
                    ? "Find the following episodes on the creator’s platform profile."
                    : "Retrouvez les épisodes suivants sur le compte de la plateforme."}
                </p>
              )}
              {item.media
                .filter((m) => m.mimeType.startsWith("video/"))
                .slice(0, detail ? 20 : 1)
                .map((m) => (
                  <video
                    key={m.url}
                    controls
                    preload="none"
                    poster={cover?.url}
                    src={m.url}
                    aria-label={item.title}
                  />
                ))}
              {!detail && (
                <Link href={href} className="lux-button lux-button--outline">
                  {en ? "About this creation" : "Découvrir la création"} →
                </Link>
              )}
              {detail &&
                item.media
                  .filter(
                    (m) =>
                      m.url !== cover?.url && m.mimeType.startsWith("image/"),
                  )
                  .map((m) => (
                    <figure key={m.url}>
                      <img src={m.url} alt={m.alt} loading="lazy" />
                      {m.caption && <figcaption>{m.caption}</figcaption>}
                    </figure>
                  ))}
              {item.media
                .filter((m) => m.mimeType === "application/pdf")
                .map((m) => (
                  <a
                    key={m.url}
                    className="lux-button lux-button--outline"
                    href={m.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {en ? "Open publication" : "Ouvrir l’édition"} ↗
                  </a>
                ))}
            </div>
          </article>
        );
      })}
    </div>
  );
}
