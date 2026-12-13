import {
  ManagedLink,
  ManagedAnchor,
} from "../../components/managed-page-content";
import {
  ManagedText,
  ManagedImage,
} from "../../components/managed-page-content";
import {
  ManagedPageContent,
  PageTitle,
  PageIntro,
} from "../../components/managed-page-content";
import Link from "next/link";
import { getPublicPage } from "../../features/content/repository";

export const metadata = {
  title: "À propos — Le Studio Viral",
  description: "Découvrez la vision et les valeurs du Studio Viral.",
};
const values = [
  {
    title: "Excellence",
    body: "Soigner chaque détail, de la première intention à l’expérience finale.",
  },
  {
    title: "Audace",
    body: "Explorer les possibles et créer des expériences qui sortent du cadre.",
  },
  {
    title: "Engagement",
    body: "Écouter, comprendre et construire une relation de confiance.",
  },
];
export default async function AboutPage() {
  const page = await getPublicPage("a-propos", "fr");
  const sections =
    page?.sections.filter((section) => section.type !== "hero") ?? [];
  return (
    <main className="lux-about">
      <section className="lux-about__hero">
        <ManagedImage
          src="/images/studio-interior.jpg"
          alt=""
          pageKey="about"
          locale="fr"
          field="image-1"
        />
        <div>
          <h1>
            <PageTitle pageKey="about" locale="fr">
              {page?.title ?? "Notre vision."}
            </PageTitle>
          </h1>
          <p>
            <PageIntro pageKey="about" locale="fr">
              {null}
            </PageIntro>
          </p>
        </div>
        <a href="#notre-mission" aria-label="Découvrir notre mission">
          ↓
        </a>
      </section>
      <ManagedPageContent pageKey="about" locale="fr" />
      <section className="lux-about__mission" id="notre-mission">
        <article>
          <h2>
            <ManagedText pageKey="about" locale="fr" field="text-2">
              Notre mission
            </ManagedText>
          </h2>
          <p>
            <ManagedText pageKey="about" locale="fr" field="text-3">
              Donner vie aux idées en réunissant création, design et
              technologie. Nous imaginons des expériences numériques utiles,
              cohérentes et mémorables.
            </ManagedText>
          </p>
        </article>
        <span className="lux-ornament" aria-hidden="true">
          ◇
        </span>
        <article>
          <h2>
            <ManagedText pageKey="about" locale="fr" field="text-4">
              L’aspiration
            </ManagedText>
          </h2>
          <p>
            <ManagedText pageKey="about" locale="fr" field="text-5">
              Un studio indépendant où chaque projet se construit avec
              intention. Comprendre votre vision et lui donner une forme
              singulière, sans compromis sur le détail.
            </ManagedText>
          </p>
        </article>
      </section>
      {sections.length > 0 && (
        <section className="lux-about__editorial">
          {sections.map((section, index) => (
            <article key={index}>
              {typeof section.content.heading === "string" && (
                <h2>{section.content.heading}</h2>
              )}
              {typeof section.content.body === "string" && (
                <p>{section.content.body}</p>
              )}
            </article>
          ))}
        </section>
      )}
      <section className="lux-values">
        <h2>
          <ManagedText pageKey="about" locale="fr" field="text-6">
            Nos valeurs
          </ManagedText>
        </h2>
        <div>
          {values.map((value, index) => (
            <article key={value.title}>
              <b>0{index + 1}</b>
              <h3>
                <ManagedText pageKey="about" field={`value-title-${index}`}>
                  {value.title}
                </ManagedText>
              </h3>
              <span aria-hidden="true">── ◇ ──</span>
              <p>
                <ManagedText pageKey="about" field={`value-body-${index}`}>
                  {value.body}
                </ManagedText>
              </p>
            </article>
          ))}
        </div>
      </section>
      <section className="lux-about__cta">
        <h2>
          <ManagedText pageKey="about" locale="fr" field="text-7">
            Votre prochaine histoire
            <br />
            s’écrit ici.
          </ManagedText>
        </h2>
        <ManagedLink
          className="lux-button"
          href="/contact"
          pageKey="about"
          locale="fr"
          field="link-1"
        >
          <ManagedText pageKey="about" locale="fr" field="text-8">
            Rencontrons-nous ↗
          </ManagedText>
        </ManagedLink>
      </section>
    </main>
  );
}
