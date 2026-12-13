import { ManagedLink, ManagedAnchor } from "../components/managed-page-content";
import { ManagedText, ManagedImage } from "../components/managed-page-content";
import { HomeDiscoveries } from "../components/home-discoveries";
import {
  ManagedPageContent,
  PageTitle,
  PageIntro,
} from "../components/managed-page-content";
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
            <span>
              <ManagedText pageKey="home" field="principle-0">
                Une vision singulière
              </ManagedText>
            </span>
          </div>
          <div>
            <b>02</b>
            <span>
              <ManagedText pageKey="home" field="principle-1">
                Création & technologie
              </ManagedText>
            </span>
          </div>
          <div>
            <b>03</b>
            <span>
              <ManagedText pageKey="home" field="principle-2">
                Le sens du détail
              </ManagedText>
            </span>
          </div>
        </div>
      </section>
      <div className="lux-home__story">
        <section className="lux-home__intro" aria-labelledby="home-title">
          <h1 id="home-title">
            <PageTitle pageKey="home" locale="fr">
              L’innovation
              <br />
              prend vie.
            </PageTitle>
          </h1>
          <p>
            <PageIntro pageKey="home" locale="fr">
              Nous fusionnons art et ingénierie pour transformer vos idées en
              expériences numériques singulières.
            </PageIntro>
          </p>
          <div className="lux-actions">
            <ManagedLink
              className="lux-button"
              href="/projets"
              pageKey="home"
              locale="fr"
              field="link-1"
            >
              <ManagedText pageKey="home" field="explore-label">
                Explorer nos projets
              </ManagedText>{" "}
              <span>↗</span>
            </ManagedLink>
            <ManagedLink
              className="lux-button lux-button--outline"
              href="/a-propos"
              pageKey="home"
              locale="fr"
              field="link-2"
            >
              <ManagedText pageKey="home" locale="fr" field="text-1">
                Découvrir le studio
              </ManagedText>
            </ManagedLink>
          </div>
        </section>
        <section
          className="lux-home__projects"
          aria-labelledby="selected-projects"
        >
          <div className="lux-section-line">
            <h2 id="selected-projects">
              <ManagedText pageKey="home" locale="fr" field="text-2">
                Une sélection du studio
              </ManagedText>
            </h2>
            <ManagedLink
              href="/projets"
              pageKey="home"
              locale="fr"
              field="link-3"
            >
              <ManagedText pageKey="home" locale="fr" field="text-3">
                Tous les projets ↗
              </ManagedText>
            </ManagedLink>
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

                <h3>
                  <ManagedText pageKey="home" locale="fr" field="text-4">
                    Le prochain chapitre
                    <br />
                    commence avec vous.
                  </ManagedText>
                </h3>
                <p>
                  <ManagedText pageKey="home" locale="fr" field="text-5">
                    Nos projets publiés seront présentés ici. En attendant,
                    imaginons le vôtre.
                  </ManagedText>
                </p>
                <ManagedLink
                  href="/contact"
                  pageKey="home"
                  locale="fr"
                  field="link-4"
                >
                  <ManagedText pageKey="home" locale="fr" field="text-6">
                    Parlons de votre projet ↗
                  </ManagedText>
                </ManagedLink>
              </div>
              <div className="lux-monogram" aria-hidden="true">
                <ManagedImage
                  src="/brand/lsv-crest.jpg"
                  alt=""
                  pageKey="home"
                  locale="fr"
                  field="image-7"
                />
              </div>
            </div>
          )}
        </section>
        <section className="lux-home__closing">
          <p>
            <ManagedText pageKey="home" locale="fr" field="text-8">
              UNE IDÉE. UNE AMBITION.
            </ManagedText>
          </p>
          <h2>
            Et si nous créions
            <br />
            <em>la suite, ensemble ?</em>
          </h2>
          <ManagedLink
            href="/contact"
            aria-label="Parlons de votre projet"
            pageKey="home"
            locale="fr"
            field="link-5"
          >
            ↗
          </ManagedLink>
        </section>
      </div>
      <HomeDiscoveries />
      <ManagedPageContent pageKey="home" locale="fr" />
    </main>
  );
}
