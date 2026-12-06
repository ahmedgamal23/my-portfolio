import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Metadata } from "next";
import ReactMarkdown from "react-markdown";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteControls from "@/components/site-controls";

const articles = {
  "tenant-boundaries": { title: "Tenant boundaries in a nursery platform", description: "How authenticated identity, tenant scope, and relationship checks work together in Tamyinni." },
  "installation-boundaries": { title: "A deployment boundary for clinic software", description: "The per-installation data model documented by Rafiq and its operational trade-offs." },
  "operational-invariants": { title: "Make operational invariants visible", description: "Scheduling rules, invoice precision, and concurrency in Rafiq." },
};
type Slug = keyof typeof articles;
export function generateStaticParams() { return Object.keys(articles).map((slug) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = articles[slug as Slug];
  return article ? { title: article.title, description: article.description } : { title: "Engineering note not found" };
}
export default async function EngineeringArticle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(slug in articles)) notFound();
  const content = await readFile(join(process.cwd(), "content", "engineering", `${slug}.md`), "utf8");
  return <main><header className="topbar"><div className="shell nav"><Link className="brand" href="/"><span className="brand-mark">AG</span><span>Ahmed Gamal</span></Link><Link href="/#engineering" className="back-link">← Engineering notes</Link><span className="nav-actions"><a className="nav-cv" href="/media/resume/ahmed-gamal.pdf" download>Download CV ↗</a><SiteControls/></span></div></header><article className="shell article-page"><p className="eyebrow">ENGINEERING NOTE / {slug.replaceAll("-", " ").toUpperCase()}</p><div className="markdown-body"><ReactMarkdown>{content}</ReactMarkdown></div><Link className="button" href="/#engineering">← Back to notes</Link></article><footer className="footer"><div className="shell footer-inner"><span>© {new Date().getFullYear()} Ahmed Gamal</span><Link className="text-link" href="/#contact">Get in touch ↗</Link></div></footer></main>;
}
