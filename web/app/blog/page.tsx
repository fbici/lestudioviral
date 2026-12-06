import Link from "next/link";
import { listBlogPosts } from "../../features/content/repository";
import styles from "../../features/catalog/catalog.module.css";

type SearchParams = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

export const metadata = { title: "Journal — Le Studio Viral", description: "Les notes, idées et actualités du Studio Viral." };

export default async function BlogPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const query = first(params.q)?.trim().slice(0, 80);
  const { configured, items } = await listBlogPosts("fr", query, undefined, 24);
  return <main className={styles.page}>
    <header className={styles.header}><Link className={styles.brand} href="/">LE STUDIO VIRAL</Link><Link className={styles.back} href="/">← Accueil</Link></header>
    <section className={styles.intro}><p className={styles.eyebrow}>JOURNAL / NOTES DU STUDIO</p><h1>Idées en<br />mouvement.</h1><p>Les coulisses, réflexions et nouvelles du studio.</p></section>
    <form className={styles.filter} action="/blog" method="get"><div className={styles.field}><label htmlFor="q">Rechercher un article</label><input id="q" name="q" defaultValue={query} maxLength={80} /></div><button className={styles.button}>Rechercher</button></form>
    {!configured || !items.length ? <section className={styles.empty}><h2>{!configured ? "Journal en préparation" : "Aucun article publié"}</h2><p>{!configured ? "La base de contenus sera connectée avant la publication des notes." : "Les articles apparaîtront ici après leur publication."}</p></section> : <section className={styles.results} aria-label="Articles">
      {items.map((post) => <Link className={styles.card} href={`/blog/${encodeURIComponent(post.slug)}`} key={post.id}><div className={styles.cardMeta}><span>{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString("fr-FR") : "Journal"}</span>{post.featured && <span>À la une</span>}</div><h2>{post.title}</h2><p>{post.excerpt}</p><div className={styles.tags}>{post.categories.map((category) => <span className={styles.tag} key={category.slug}>{category.name}</span>)}</div></Link>)}
    </section>}
  </main>;
}
