import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlogPost, getReadingTime, toSafeParagraphs } from "../../../../features/content/repository";
import { ArticleReadingProgress } from "../../../../components/article-reading-progress";
import styles from "../../../../features/catalog/catalog.module.css";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const { slug } = await params; const post = await getBlogPost(slug, "en"); return post ? { title: post.seoTitle || `${post.title} — Journal`, description: post.seoDescription || post.excerpt || undefined } : { title: "Article not found" }; }
export default async function EnglishPost({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const post = await getBlogPost(slug, "en"); if (!post) notFound(); return <main className={`${styles.page} articlePage`}><ArticleReadingProgress /><article className={`${styles.detail} article-content`}><p className={styles.eyebrow}>JOURNAL / {getReadingTime(post.body)} MIN READ</p><h1>{post.title}</h1>{post.excerpt && <p className={styles.detailLead}>{post.excerpt}</p>}<div className={`${styles.detailSection} article-body`}>{toSafeParagraphs(post.body).map((block, index) => block.heading ? <h2 key={index}>{block.heading}</h2> : <p key={index}>{block.text}</p>)}</div><Link className={styles.back} href="/en/blog">← All articles</Link></article></main>; }
