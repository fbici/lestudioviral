import Link from "next/link";
import { listCatalog } from "../features/catalog/repository";
import { listExpertises } from "../features/offers/repository";
import { ClockworkLens } from "../components/visuals/clockwork-lens";
import { Icon, type IconName } from "../components/ui/icon";

const capabilities: { title: string; text: string; icon: IconName }[] = [
  {
    title: "Développement sur mesure",
    text: "Des expériences numériques pensées pour vos usages.",
    icon: "code",
  },
  {
    title: "Intelligence artificielle",
    text: "La technologie au service de vos idées.",
    icon: "cpu",
  },
  {
    title: "Applications mobiles",
    text: "Des expériences accessibles, partout.",
    icon: "phone",
  },
  {
    title: "Design & création",
    text: "Une identité qui fait la différence.",
    icon: "camera",
  },
  {
    title: "Expériences immersives",
    text: "Donner une autre dimension au réel.",
    icon: "layers",
  },
];

export default async function Home() {
  const [projects, expertise] = await Promise.all([
    listCatalog({ locale: "fr", type: "project", featured: true, pageSize: 3 }),
    listExpertises("fr"),
  ]);
  return (
    <main className="lux-home" id="contenu">
      <section className="lux-home__craft" aria-label="Création et technologie">
        <div className="lux-home__mechanism">
          <ClockworkLens />
          <span className="lux-caption">
            L’ART DE DONNER VIE AUX IDÉES <i>LSV — 01</i>
          </span>
        </div>
        <div className="lux-capabilities">
          {capabilities.map((item, index) => (
            <Link
              className={`lux-capability lux-capability--${index}`}
              href={
                expertise.items[index]
                  ? `/expertises/${encodeURIComponent(expertise.items[index].slug)}`
                  : "/expertises"
              }
              key={item.title}
            >
              <Icon name={item.icon} width="32" height="32" />
              <h2>{expertise.items[index]?.title ?? item.title}</h2>
              <p>{expertise.items[index]?.description ?? item.text}</p>
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
        <div className="lux-principles">
          <div>
            <b>01</b>
            <span>Une vision singulière</span>
          </div>
          <div>
            <b>02</b>
            <span>Création & technologie</span>
          </div>
          <div>
            <b>03</b>
            <span>Le sens du détail</span>
          </div>
        </div>
      </section>
      <div className="lux-home__story">
        <section className="lux-home__intro" aria-labelledby="home-title">
          <p className="lux-eyebrow">
            <span /> STUDIO DE CRÉATION TECHNOLOGIQUE
          </p>
          <h1 id="home-title">
            L’innovation
            <br />
            prend vie.
          </h1>
          <p>
            Nous fusionnons art et ingénierie pour transformer vos idées en
            expériences numériques singulières.
          </p>
          <div className="lux-actions">
            <Link className="lux-button" href="/projets">
              Explorer nos projets <span>↗</span>
            </Link>
            <Link className="lux-button lux-button--outline" href="/a-propos">
              Découvrir le studio
            </Link>
          </div>
        </section>
        <section
          className="lux-home__projects"
          aria-labelledby="selected-projects"
        >
          <div className="lux-section-line">
            <h2 id="selected-projects">Une sélection du studio</h2>
            <Link href="/projets">Tous les projets ↗</Link>
          </div>
          {projects.items.length ? (
            <div className="lux-project-strip">
              {projects.items.map((item) => {
                const cover = item.media.find(
                  (media) => media.role === "cover" || media.role === "gallery",
                );
                return (
                  <Link
                    href={`/projets/${encodeURIComponent(item.translation.slug)}`}
                    key={item.id}
                    className="lux-project-card"
                  >
                    {cover ? (
                      <img
                        src={cover.url}
                        alt={cover.alt || ""}
                        loading="lazy"
                      />
                    ) : (
                      <div className="lux-project-card__placeholder">
                        <Icon name="layers" width="48" height="48" />
                      </div>
                    )}
                    <div>
                      <span>
                        {item.categories
                          .map((category) => category.name)
                          .join(" · ") || "CRÉATION LSV"}
                      </span>
                      <h3>{item.translation.title}</h3>
                      <p>{item.translation.excerpt}</p>
                      <b>Voir le projet ↗</b>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="lux-project-invitation">
              <div>
                <Icon name="layers" width="38" height="38" />
                <span>DES IDÉES AUX EXPÉRIENCES</span>
                <h3>
                  Le prochain chapitre
                  <br />
                  commence avec vous.
                </h3>
                <p>
                  Nos projets publiés seront présentés ici. En attendant,
                  imaginons le vôtre.
                </p>
                <Link href="/contact">Parlons de votre projet ↗</Link>
              </div>
              <div className="lux-monogram" aria-hidden="true">
                <img src="/brand/lsv-crest.jpg" alt="" />
              </div>
            </div>
          )}
        </section>
        <section className="lux-home__closing">
          <p>UNE IDÉE. UNE AMBITION.</p>
          <h2>
            Et si nous créions
            <br />
            <em>la suite, ensemble ?</em>
          </h2>
          <Link href="/contact" aria-label="Parlons de votre projet">
            ↗
          </Link>
        </section>
      </div>
    </main>
  );
}
