import { ManagedText, ManagedImage } from "./managed-page-content";
import Link from "next/link";
import { listProducts } from "../features/offers/repository";
import { listBlogPosts } from "../features/content/repository";
import { queryPublicRest } from "../lib/supabase/public";
export async function HomeDiscoveries() {
  const [products, posts, testimonials] = await Promise.all([
    listProducts("fr"),
    listBlogPosts("fr", undefined, undefined, 3),
    queryPublicRest<
      {
        id: string;
        author_name: string;
        author_role: string;
        organization: string;
        translations: { locale: string; content: string }[];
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
              <ManagedText pageKey="home" field="discover-products">
                Des ressources pour passer à l’action.
              </ManagedText>
            </h2>
            <Link href="/boutique">La boutique ↗</Link>
          </header>
          <div className="home-discovery-grid">
            {products.items.slice(0, 3).map((p) => (
              <Link
                className="home-discovery-card"
                href={`/produits/${p.slug}`}
                key={p.id}
              >
                {p.coverImageUrl && (
                  <img src={p.coverImageUrl} alt={p.title} loading="lazy" />
                )}
                <h3>{p.title}</h3>
                <p>{p.excerpt}</p>
                <span>Découvrir ↗</span>
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <section className="home-shop-invitation">
          <div>
            <h2>
              <ManagedText pageKey="home" field="discover-title">
                Créer. Apprendre.
                <br />
                Aller plus loin.
              </ManagedText>
            </h2>
            <p>
              <ManagedText pageKey="home" field="discover-intro">
                Explorez l’univers des produits et ressources numériques du
                studio et d’Academi Digital.
              </ManagedText>
            </p>
            <Link href="/boutique" className="lux-button">
              <ManagedText pageKey="home" field="discover-label">
                Découvrir la boutique ↗
              </ManagedText>
            </Link>
          </div>
          <ManagedImage
            pageKey="home"
            field="image-discovery"
            src="/images/shop-mockup.png"
            alt="Illustration de ressources numériques"
            loading="lazy"
          />
        </section>
      )}
      {posts.items.length > 0 && (
        <section>
          <header>
            <h2>
              <ManagedText pageKey="home" field="discover-journal">
                Dans le journal du studio.
              </ManagedText>
            </h2>
            <Link href="/blog">Tous les articles ↗</Link>
          </header>
          <div className="home-discovery-grid">
            {posts.items.map((p) => (
              <Link
                className="home-discovery-card"
                key={p.id}
                href={`/blog/${p.slug}`}
              >
                {p.coverUrl && <img src={p.coverUrl} alt="" loading="lazy" />}
                <h3>{p.title}</h3>
                <p>{p.excerpt}</p>
                <span>Lire l’article ↗</span>
              </Link>
            ))}
          </div>
        </section>
      )}
      {testimonials.data?.length ? (
        <section>
          <h2>
            <ManagedText pageKey="home" field="discover-testimonials">
              Des regards sur notre travail.
            </ManagedText>
          </h2>
          <div className="home-discovery-grid">
            {testimonials.data.map((t) => (
              <figure className="home-quote" key={t.id}>
                <blockquote>
                  {t.translations.find((x) => x.locale === "fr")?.content}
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
