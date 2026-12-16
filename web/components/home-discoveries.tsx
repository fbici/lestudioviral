import { shortDescription } from "../features/offers/presentation";
import { pickPublicationTranslation } from "../lib/i18n/publication";
import { ContentLanguageNote } from "./content-language-note";
import { type Locale } from "../lib/i18n";
import { translator, localizedPath } from "../lib/i18n";
import { ManagedText, ManagedImage } from "./managed-page-content";
import Link from "next/link";
import { HomeJournal } from "./home-journal";
import { listProducts } from "../features/offers/repository";
import { listBlogPosts } from "../features/content/repository";
import { queryPublicRest } from "../lib/supabase/public";
export async function HomeDiscoveries({
  locale = "fr",
}: {
  locale?: Locale;
} = {}) {
  const t = translator(locale);
  const [products, posts, testimonials] = await Promise.all([
    listProducts(locale),
    listBlogPosts(locale, undefined, undefined, 3),
    queryPublicRest<
      {
        id: string;
        author_name: string;
        author_role: string;
        organization: string;
        translations: {
          locale: string;
          content: string;
        }[];
      }[]
    >(
      "testimonials",
      new URLSearchParams({
        select:
          "id,author_name,author_role,organization,translations:testimonial_translations(locale,content)",
        status: "eq.published",
        order: "sort_order.asc",
        limit: "3",
      }),
    ),
  ]);
  return (
    <div className="home-discoveries">
      {products.items.length > 0 ? (
        <section>
          <header>
            <h2>
              <ManagedText
                pageKey="home"
                field="discover-products"
                locale={locale}
              >
                {t("Des ressources pour passer à l’action.")}
              </ManagedText>
            </h2>
            <Link href={localizedPath("/boutique", locale)}>
              {t("La boutique ↗")}
            </Link>
          </header>
          <div className="home-discovery-grid">
            {products.items.slice(0, 3).map((p) => (
              <Link
                className="home-discovery-card"
                href={localizedPath(`/produits/${p.slug}`, locale)}
                key={p.id}
              >
                {p.coverImageUrl && (
                  <img src={p.coverImageUrl} alt={p.title} loading="lazy" />
                )}
                <ContentLanguageNote
                  locale={locale}
                  contentLocale={p.contentLocale}
                />
                <h3 lang={p.contentLocale}>{p.title}</h3>
                <p>{shortDescription(p.excerpt || p.description)}</p>
                <span>{t("Découvrir ↗")}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <section className="home-shop-invitation">
          <div>
            <h2>
              <ManagedText
                pageKey="home"
                field="discover-title"
                locale={locale}
              >
                {t("Créer. Apprendre.")}
                <br />
                {t("Aller plus loin.")}
              </ManagedText>
            </h2>
            <p>
              <ManagedText
                pageKey="home"
                field="discover-intro"
                locale={locale}
              >
                {t(
                  "Explorez l’univers des produits et ressources numériques du studio et d’Academi Digital.",
                )}
              </ManagedText>
            </p>
            <Link
              href={localizedPath("/boutique", locale)}
              className="lux-button"
            >
              <ManagedText
                pageKey="home"
                field="discover-label"
                locale={locale}
              >
                {t("Découvrir la boutique ↗")}
              </ManagedText>
            </Link>
          </div>
          <ManagedImage
            pageKey="home"
            field="image-discovery"
            src="/images/shop-mockup.png"
            alt={t("Illustration de ressources numériques")}
            loading="lazy"
            locale={locale}
          />
        </section>
      )}
      <HomeJournal
        posts={posts.items}
        title={
          <ManagedText pageKey="home" field="discover-journal" locale={locale}>
            {t("Dans le journal du studio.")}
          </ManagedText>
        }
        locale={locale}
      />
      {testimonials.data?.length ? (
        <section>
          <h2>
            <ManagedText
              pageKey="home"
              field="discover-testimonials"
              locale={locale}
            >
              {t("Des regards sur notre travail.")}
            </ManagedText>
          </h2>
          <div className="home-discovery-grid">
            {testimonials.data
              .filter((t) => pickPublicationTranslation(t.translations, locale))
              .map((t) => (
                <figure className="home-quote" key={t.id}>
                  <ContentLanguageNote
                    locale={locale}
                    contentLocale={
                      pickPublicationTranslation(t.translations, locale)?.locale
                    }
                  />
                  <blockquote
                    lang={
                      pickPublicationTranslation(t.translations, locale)?.locale
                    }
                  >
                    {
                      pickPublicationTranslation(t.translations, locale)
                        ?.content
                    }
                  </blockquote>
                  <figcaption>
                    <b>{t.author_name}</b>
                    <span>
                      {[t.author_role, t.organization]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </figcaption>
                </figure>
              ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
