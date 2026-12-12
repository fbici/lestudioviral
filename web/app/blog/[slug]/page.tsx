import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlogPost, getReadingTime, toSafeParagraphs } from "../../../features/content/repository";
import { ArticleReadingProgress } from "../../../components/article-reading-progress";
import styles from "../../../features/catalog/catalog.module.css";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug, "fr");
  return post ? { title: post.seoTitle || `${post.title} — Journal`, description: post.seoDescription || post.excerpt || undefined } : { title: "Article introuvable" };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogPost(slug, "fr");
  if (!post) notFound();
  const blocks = toSafeParagraphs(post.body);
  return <main className={`${styles.page} articlePage`}><ArticleReadingProgress />
    <article className={`${styles.detail} article-content`}><p className={styles.eyebrow}>JOURNAL / {getReadingTime(post.body)} MIN DE LECTURE</p><h1>{post.title}</h1>{post.excerpt && <p className={styles.detailLead}>{post.excerpt}</p>}<div className={`${styles.detailSection} article-body`}>{blocks.map((block, index) => block.heading ? <h2 key={index}>{block.heading}</h2> : <p key={index}>{block.text}</p>)}</div><Link className={styles.back} href="/blog">← Tous les articles</Link></article>
  </main>;
}
